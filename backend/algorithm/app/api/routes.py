"""
API routes for the Fair Dispatch System.
Assignment calculation and management endpoints.
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any

from app.models.schemas import (
    AssignmentRequest,
    AssignmentResponse,
    BatchAssignmentRequest,
    DriverWorkloadRequest,
    DriverWorkloadResponse,
    FairnessMetrics
)
from app.core.algorithm import FairDispatchAlgorithm
from app.core.explainable_algorithm import ExplainableAI
from app.services.database_service import DatabaseService
from app.services.weather_service import WeatherService
from app.services.cache_service import CacheService


router = APIRouter(prefix="/api/v1", tags=["assignments"])

# Service instances (will be injected)
db_service: DatabaseService = None
weather_service: WeatherService = None
cache_service: CacheService = None


def get_services():
    """Dependency to get services"""
    return db_service, weather_service, cache_service


@router.post("/assignments/calculate", response_model=AssignmentResponse)
async def calculate_assignments(
    request: AssignmentRequest,
    services=Depends(get_services)
) -> AssignmentResponse:
    """
    Calculate optimal assignments for given jobs and persons.
    
    This endpoint performs the core assignment calculation using the
    fair dispatch algorithm with all scoring factors.
    """
    db, weather_svc, cache = services
    
    try:
        # Get weather data if requested
        weather_data = request.weather
        if not weather_data and len(request.jobs) > 0:
            # Use first job location for weather
            weather_data = await weather_svc.get_weather(request.jobs[0].destination)
        
        # Calculate fairness metrics for all persons
        fairness_metrics_map = {}
        if db:
            for person in request.persons:
                metrics = await db.calculate_fairness_metrics(person.id)
                if metrics:
                    fairness_metrics_map[person.id] = metrics
        
        # Create algorithm instance
        algorithm = FairDispatchAlgorithm(
            fairness_boost=request.fairness_weight_boost
        )
        
        # Calculate assignments
        assignments, unassigned_jobs, computation_time = algorithm.assign_jobs(
            jobs=request.jobs,
            persons=request.persons,
            weather=weather_data,
            fairness_metrics_map=fairness_metrics_map,
            use_hungarian=request.use_hungarian
        )
        
        # Save assignments to database
        if db:
            for assignment in assignments:
                await db.save_assignment(assignment)
        
        # Calculate fairness summary
        fairness_summary = None
        if fairness_metrics_map:
            explainer = ExplainableAI()
            report = explainer.generate_fairness_report(
                list(fairness_metrics_map.values()),
                datetime.utcnow()
            )
            fairness_summary = {
                'gini_coefficient': report.gini_coefficient,
                'std_deviation': report.std_deviation,
                'drivers_in_recovery': len(report.drivers_in_recovery),
                'drivers_in_catchup': len(report.drivers_in_catchup)
            }
        
        return AssignmentResponse(
            assignments=assignments,
            unassigned_jobs=unassigned_jobs,
            computation_time_ms=computation_time,
            fairness_summary=fairness_summary
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Assignment calculation failed: {str(e)}")


@router.post("/assignments/batch")
async def batch_assign_pending_jobs(
    request: BatchAssignmentRequest,
    services=Depends(get_services)
) -> AssignmentResponse:
    """
    Batch assign all pending jobs to available drivers.
    
    This endpoint fetches all pending jobs and available drivers from
    the database and calculates optimal assignments.
    """
    db, weather_svc, cache = services
    
    try:
        # Fetch pending jobs
        jobs = await db.get_pending_jobs()
        if not jobs:
            return AssignmentResponse(
                assignments=[],
                unassigned_jobs=[],
                computation_time_ms=0.0
            )
        
        # Fetch available persons
        persons = await db.get_all_delivery_persons()
        if not persons:
            return AssignmentResponse(
                assignments=[],
                unassigned_jobs=[job.id for job in jobs],
                computation_time_ms=0.0
            )
        
        # Get weather if enabled
        weather_data = None
        if request.include_weather and jobs:
            weather_data = await weather_svc.get_weather(jobs[0].destination)
        
        # Calculate fairness metrics
        fairness_metrics_map = {}
        for person in persons:
            metrics = await db.calculate_fairness_metrics(person.id)
            if metrics:
                fairness_metrics_map[person.id] = metrics
        
        # Create assignment request
        assignment_request = AssignmentRequest(
            jobs=jobs,
            persons=persons,
            weather=weather_data,
            use_hungarian=request.use_hungarian
        )
        
        # Reuse calculate_assignments logic
        return await calculate_assignments(assignment_request, services)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch assignment failed: {str(e)}")


@router.get("/metrics/fairness")
async def get_fairness_metrics(services=Depends(get_services)) -> Dict[str, Any]:
    """
    Get current fairness metrics for all drivers.
    
    Returns team-wide fairness statistics and individual driver metrics.
    """
    db, _, _ = services
    
    try:
        # Get all active persons
        persons = await db.get_all_delivery_persons()
        
        # Calculate metrics for each
        all_metrics = []
        for person in persons:
            metrics = await db.calculate_fairness_metrics(person.id)
            if metrics:
                all_metrics.append(metrics)
        
        # Generate fairness report
        explainer = ExplainableAI()
        report = explainer.generate_fairness_report(
            all_metrics,
            datetime.utcnow()
        )
        
        return {
            'report': report.dict(),
            'alerts': explainer.generate_dashboard_alerts(report),
            'recommendations': explainer.generate_recommendations(report)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get fairness metrics: {str(e)}")


@router.get("/person/{person_id}/workload")
async def get_driver_workload(
    person_id: str,
    days: int = 7,
    services=Depends(get_services)
) -> DriverWorkloadResponse:
    """
    Get workload history for a specific driver.
    
    Shows delivery history, package counts, and fairness metrics.
    """
    db, _, _ = services
    
    try:
        # Get person info
        person = await db.get_delivery_person(person_id)
        if not person:
            raise HTTPException(status_code=404, detail="Driver not found")
        
        # Get workload history
        workload_history = await db.get_workload_history(person_id, days)
        
        # Get current fairness metrics
        fairness_metrics = await db.calculate_fairness_metrics(person_id)
        
        return DriverWorkloadResponse(
            person_id=person_id,
            person_name=person.name,
            workload_history=workload_history,
            summary=fairness_metrics
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get workload: {str(e)}")


@router.post("/algorithm/optimize-weights")
async def optimize_algorithm_weights() -> Dict[str, Any]:
    """
    Optimize algorithm weights using machine learning.
    
    This endpoint would analyze historical assignments and outcomes
    to suggest optimal weights. Currently returns a placeholder.
    """
    # This would implement ML-based weight optimization
    # For now, return current recommended weights
    return {
        'status': 'not_implemented',
        'message': 'ML weight optimization coming soon',
        'current_weights': {
            'capacity': 0.15,
            'distance': 0.15,
            'experience': 0.10,
            'fairness': 0.20,
            'burnout': 0.15,
            'efficiency': 0.10,
            'weather': 0.08,
            'property_fit': 0.07
        }
    }


# Import datetime for use in routes
from datetime import datetime
