"""
Transparency API routes for the Fair Dispatch System.
Explainability and fairness dashboard endpoints.
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any

from app.models.schemas import (
    ContestAssignmentRequest,
    ContestAssignmentResponse,
    FairnessDashboardResponse
)
from app.core.explainable_algorithm import ExplainableAI
from app.services.database_service import DatabaseService
from app.services.cache_service import CacheService
from app.services.offline_data_service import OfflineDataService


router = APIRouter(prefix="/api/v1/transparency", tags=["transparency"])

# Service instances
db_service: DatabaseService = None
cache_service: CacheService = None
offline_service: OfflineDataService = None


def get_services():
    """Dependency to get services"""
    return db_service, cache_service, offline_service


@router.get("/driver/{driver_id}/explanation")
async def get_driver_explanation(
    driver_id: str,
    assignment_id: str = None,
    services=Depends(get_services)
) -> Dict[str, Any]:
    """
    Get detailed explanation for a driver's assignment.
    
    Provides natural language explanation of why the driver received
    this assignment, including all scoring factors and alternatives.
    
    Args:
        driver_id: Driver ID
        assignment_id: Optional specific assignment ID. If not provided,
                      returns explanation for most recent assignment.
    """
    db, cache = services
    
    try:
        # Get driver info
        person = await db.get_delivery_person(driver_id)
        if not person:
            raise HTTPException(status_code=404, detail="Driver not found")
        
        # Get assignments for driver
        assignments = await db.get_assignments_by_person(driver_id, days=1)
        
        if not assignments:
            raise HTTPException(status_code=404, detail="No recent assignments found")
        
        # Find specific assignment or use most recent
        assignment = None
        if assignment_id:
            assignment = next((a for a in assignments if a.job_id == assignment_id), None)
            if not assignment:
                raise HTTPException(status_code=404, detail="Assignment not found")
        else:
            assignment = assignments[0]  # Most recent
        
        # Get fairness metrics
        fairness_metrics = await db.calculate_fairness_metrics(driver_id)
        
        # Generate explanation
        explainer = ExplainableAI()
        explanation = explainer.generate_driver_explanation(
            driver_id=driver_id,
            assignment=assignment,
            all_assignments=assignments,
            fairness_metrics=fairness_metrics
        )
        
        return explanation
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate explanation: {str(e)}")


@router.get("/driver/{driver_id}/fairness-score")
async def get_driver_fairness_score(
    driver_id: str,
    services=Depends(get_services)
) -> Dict[str, Any]:
    """
    Get fairness score and workload balance for a driver.
    
    Shows how the driver's workload compares to team averages
    and whether they're in recovery or catch-up mode.
    """
    db, cache = services
    
    try:
        # Get driver info
        person = await db.get_delivery_person(driver_id)
        if not person:
            raise HTTPException(status_code=404, detail="Driver not found")
        
        # Check cache first
        cache_key = f"fairness:{driver_id}"
        cached = await cache.get(cache_key) if cache else None
        
        if cached:
            return cached
        
        # Calculate fairness metrics
        fairness_metrics = await db.calculate_fairness_metrics(driver_id)
        
        if not fairness_metrics:
            raise HTTPException(status_code=404, detail="No fairness data available")
        
        # Generate explanation
        explainer = ExplainableAI()
        status = explainer._get_fairness_status(fairness_metrics)
        
        result = {
            'driver_id': driver_id,
            'driver_name': person.name,
            'fairness_score': round(fairness_metrics.fairness_score, 2),
            'deliveries_today': fairness_metrics.deliveries_today,
            'deliveries_this_week': fairness_metrics.deliveries_this_week,
            'team_average_today': fairness_metrics.team_avg_deliveries,
            'deviation_from_average': round(fairness_metrics.deviation_from_average, 2),
            'status': status,
            'needs_recovery': fairness_metrics.needs_recovery,
            'needs_catchup': fairness_metrics.needs_catchup,
            'difficulty_comparison': {
                'your_average': round(fairness_metrics.avg_difficulty_today, 2),
                'team_average': round(fairness_metrics.team_avg_difficulty, 2)
            }
        }
        
        # Cache for 5 minutes
        if cache:
            await cache.set(cache_key, result, expire=300)
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get fairness score: {str(e)}")


@router.post("/driver/{driver_id}/contest-assignment")
async def contest_assignment(
    driver_id: str,
    request: ContestAssignmentRequest,
    services=Depends(get_services)
) -> ContestAssignmentResponse:
    """
    Allow driver to contest an assignment.
    
    Drivers can challenge assignments they believe are unfair.
    The system reviews the assignment and provides detailed reasoning.
    """
    db, _ = services
    
    try:
        # Verify driver exists
        person = await db.get_delivery_person(driver_id)
        if not person:
            raise HTTPException(status_code=404, detail="Driver not found")
        
        # Verify assignment belongs to driver
        if request.driver_id != driver_id:
            raise HTTPException(status_code=403, detail="Cannot contest another driver's assignment")
        
        # Get assignments
        assignments = await db.get_assignments_by_person(driver_id, days=1)
        assignment = next((a for a in assignments if a.job_id == request.assignment_id), None)
        
        if not assignment:
            raise HTTPException(status_code=404, detail="Assignment not found")
        
        # Get fairness metrics
        fairness_metrics = await db.calculate_fairness_metrics(driver_id)
        
        # Generate review
        explainer = ExplainableAI()
        review = explainer.generate_contest_review(
            assignment=assignment,
            contest_reason=request.reason,
            fairness_metrics=fairness_metrics
        )
        
        # Update assignment with contest flag
        # (Database update would happen here in full implementation)
        
        accepted = review['review_outcome'] == 'VALID_CONCERN'
        
        return ContestAssignmentResponse(
            accepted=accepted,
            message=review['explanation'],
            review_details=review
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process contest: {str(e)}")


@router.get("/team/fairness-dashboard")
async def get_fairness_dashboard(
    services=Depends(get_services)
) -> FairnessDashboardResponse:
    """
    Get team-wide fairness dashboard.
    
    Provides overview of workload distribution, inequality metrics,
    and recommendations for improving fairness.
    """
    db, cache = services
    
    try:
        # Check cache
        cache_key = "dashboard:fairness"
        cached = await cache.get(cache_key) if cache else None
        
        if cached:
            return FairnessDashboardResponse(**cached)
        
        # Get all active persons
        persons = await db.get_all_delivery_persons()
        
        if not persons:
            raise HTTPException(status_code=404, detail="No active drivers found")
        
        # Calculate metrics for each
        all_metrics = []
        for person in persons:
            metrics = await db.calculate_fairness_metrics(person.id)
            if metrics:
                all_metrics.append(metrics)
        
        if not all_metrics:
            raise HTTPException(status_code=404, detail="No fairness data available")
        
        # Generate comprehensive report
        explainer = ExplainableAI()
        report = explainer.generate_fairness_report(
            all_metrics,
            datetime.utcnow()
        )
        
        alerts = explainer.generate_dashboard_alerts(report)
        recommendations = explainer.generate_recommendations(report)
        
        result = FairnessDashboardResponse(
            report=report,
            alerts=alerts,
            recommendations=recommendations
        )
        
        # Cache for 5 minutes
        if cache:
            await cache.set(cache_key, result.dict(), expire=300)
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate dashboard: {str(e)}")


@router.get("/team/inequality-metrics")
async def get_inequality_metrics(
    services=Depends(get_services)
) -> Dict[str, Any]:
    """
    Get detailed inequality metrics for the team.
    
    Returns Gini coefficient, standard deviation, and distribution analysis.
    """
    db, _ = services
    
    try:
        # Get all persons
        persons = await db.get_all_delivery_persons()
        
        # Calculate metrics
        all_metrics = []
        for person in persons:
            metrics = await db.calculate_fairness_metrics(person.id)
            if metrics:
                all_metrics.append(metrics)
        
        if not all_metrics:
            raise HTTPException(status_code=404, detail="No data available")
        
        # Calculate statistics
        explainer = ExplainableAI()
        deliveries = [m.deliveries_today for m in all_metrics]
        gini = explainer._calculate_gini_coefficient(deliveries)
        
        import statistics
        mean_deliveries = statistics.mean(deliveries)
        std_dev = statistics.stdev(deliveries) if len(deliveries) > 1 else 0
        min_deliveries = min(deliveries)
        max_deliveries = max(deliveries)
        
        return {
            'gini_coefficient': round(gini, 3),
            'interpretation': 'Good' if gini < 0.3 else 'Concerning' if gini < 0.5 else 'Poor',
            'std_deviation': round(std_dev, 2),
            'mean_deliveries': round(mean_deliveries, 2),
            'min_deliveries': min_deliveries,
            'max_deliveries': max_deliveries,
            'range': max_deliveries - min_deliveries,
            'coefficient_of_variation': round(std_dev / mean_deliveries, 2) if mean_deliveries > 0 else 0
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to calculate metrics: {str(e)}")


# Import datetime for use in routes
from datetime import datetime
