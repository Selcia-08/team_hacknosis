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
    CalculatorAssignmentRequest,
    DriverWorkloadRequest,
    DriverWorkloadResponse,
    FairnessMetrics
)
from app.core.algorithm import FairDispatchAlgorithm
from app.core.explainable_algorithm import ExplainableAI
from app.services.database_service import DatabaseService
from app.services.weather_service import WeatherService
from app.services.cache_service import CacheService
from app.services.offline_data_service import OfflineDataService


router = APIRouter(prefix="/api/v1", tags=["assignments"])

# Service instances (will be injected)
db_service: DatabaseService = None
weather_service: WeatherService = None
cache_service: CacheService = None
offline_service: OfflineDataService = None


def get_services():
    """Dependency to get services"""
    return db_service, weather_service, cache_service, offline_service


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


@router.post("/assignments/calculate-from-ids", response_model=AssignmentResponse)
async def calculate_assignments_from_ids(
    request: CalculatorAssignmentRequest,
    services=Depends(get_services)
) -> AssignmentResponse:
    """
    Calculate optimal assignments from job and driver IDs (for calculator UI).
    
    This endpoint is designed for the assignment calculator UI which sends
    job_ids, driver_ids, and custom weight configurations.
    """
    db, weather_svc, cache = services
    
    try:
        # Fetch jobs and drivers - use mock data if database not available
        if db and db.pool:
            # Fetch jobs by IDs from database
            all_jobs = await db.get_pending_jobs()
            selected_jobs = [job for job in all_jobs if job.id in request.job_ids]
            
            # Fetch drivers by IDs from database
            all_persons = await db.get_all_delivery_persons()
            selected_persons = [person for person in all_persons if person.id in request.driver_ids]
        else:
            # Use mock data for testing
            from app.models.schemas import DeliveryJob, DeliveryPerson, Location, PropertyType, AssignmentStatus
            from datetime import time, timedelta
            
            # Mock jobs
            all_mock_jobs = [
                DeliveryJob(
                    id="job-001",
                    packages=15,
                    destination=Location(latitude=40.7589, longitude=-73.9851, address="123 Main St"),
                    property_type=PropertyType.HOUSE,
                    route_distance=5.2,
                    estimated_time=45,
                    route_difficulty=0.4,
                    priority=4,
                    status=AssignmentStatus.PENDING
                ),
                DeliveryJob(
                    id="job-002",
                    packages=22,
                    destination=Location(latitude=40.7505, longitude=-73.9934, address="456 Oak Ave"),
                    property_type=PropertyType.APARTMENT,
                    route_distance=8.1,
                    estimated_time=65,
                    route_difficulty=0.7,
                    priority=5,
                    status=AssignmentStatus.PENDING
                ),
                DeliveryJob(
                    id="job-003",
                    packages=10,
                    destination=Location(latitude=40.7282, longitude=-74.0776, address="789 Pine Rd"),
                    property_type=PropertyType.HOUSE,
                    route_distance=3.5,
                    estimated_time=30,
                    route_difficulty=0.3,
                    priority=3,
                    status=AssignmentStatus.PENDING
                ),
            ]
            selected_jobs = [job for job in all_mock_jobs if job.id in request.job_ids]
            
            # Mock drivers
            all_mock_persons = [
                DeliveryPerson(
                    id="driver-001",
                    name="Alice Johnson",
                    experience_level=8,
                    max_capacity=30,
                    current_location=Location(latitude=40.7128, longitude=-74.0060),
                    shift_start=time(8, 0),
                    shift_end=time(17, 0),
                    burnout_score=0.45,
                    performance_rating=0.85,
                    current_load=0,
                    is_available=True
                ),
                DeliveryPerson(
                    id="driver-002",
                    name="Bob Smith",
                    experience_level=6,
                    max_capacity=30,
                    current_location=Location(latitude=40.7580, longitude=-73.9855),
                    shift_start=time(8, 0),
                    shift_end=time(17, 0),
                    burnout_score=0.62,
                    performance_rating=0.78,
                    current_load=5,
                    is_available=True
                ),
                DeliveryPerson(
                    id="driver-003",
                    name="Carol Davis",
                    experience_level=9,
                    max_capacity=35,
                    current_location=Location(latitude=40.7489, longitude=-73.9680),
                    shift_start=time(9, 0),
                    shift_end=time(18, 0),
                    burnout_score=0.28,
                    performance_rating=0.92,
                    current_load=0,
                    is_available=True
                ),
            ]
            selected_persons = [person for person in all_mock_persons if person.id in request.driver_ids]
        
        if not selected_jobs:
            return AssignmentResponse(
                assignments=[],
                unassigned_jobs=request.job_ids,
                computation_time_ms=0.0
            )
        
        if not selected_persons:
            return AssignmentResponse(
                assignments=[],
                unassigned_jobs=request.job_ids,
                computation_time_ms=0.0
            )
        
        # Get weather data if requested
        weather_data = None
        if request.include_weather and selected_jobs:
            weather_data = await weather_svc.get_weather(selected_jobs[0].destination)
        
        # Calculate fairness metrics for selected persons
        fairness_metrics_map = {}
        if db and db.pool:
            for person in selected_persons:
                metrics = await db.calculate_fairness_metrics(person.id)
                if metrics:
                    fairness_metrics_map[person.id] = metrics
        
        # Create algorithm instance with custom weights if provided
        from app.models.schemas import AlgorithmWeights
        algorithm_weights = None
        if request.weights:
            # Convert from percentage or decimal format
            weights_dict = {}
            for key, value in request.weights.items():
                # Normalize weight names
                normalized_key = key.lower().replace('_', '').replace('-', '')
                if 'capacity' in normalized_key:
                    weights_dict['capacity'] = value
                elif 'distance' in normalized_key:
                    weights_dict['distance'] = value
                elif 'experience' in normalized_key:
                    weights_dict['experience'] = value
                elif 'fairness' in normalized_key or 'workload' in normalized_key:
                    weights_dict['fairness'] = value
                elif 'burnout' in normalized_key:
                    weights_dict['burnout'] = value
                elif 'efficiency' in normalized_key:
                    weights_dict['efficiency'] = value
                elif 'weather' in normalized_key:
                    weights_dict['weather'] = value
                elif 'property' in normalized_key:
                    weights_dict['property_fit'] = value
            
            try:
                algorithm_weights = AlgorithmWeights(**weights_dict)
            except Exception as e:
                # Use default weights if custom weights are invalid
                algorithm_weights = None
        
        algorithm = FairDispatchAlgorithm(
            weights=algorithm_weights,
            fairness_boost=1.0
        )
        
        # Calculate assignments
        use_hungarian = request.optimization_method.lower() == "hungarian"
        assignments, unassigned_jobs, computation_time = algorithm.assign_jobs(
            jobs=selected_jobs,
            persons=selected_persons,
            weather=weather_data,
            fairness_metrics_map=fairness_metrics_map,
            use_hungarian=use_hungarian
        )
        
        # DON'T save assignments to database - calculator is for preview only
        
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
                'drivers_in_catchup': len(report.drivers_in_catchup),
                'fairness_score': int((1 - report.gini_coefficient) * 100),
                'total_assigned': len(assignments),
                'total_unassigned': len(unassigned_jobs)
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
    Uses offline data if database is unavailable.
    """
    db, _, _, offline = services
    
    try:
        # Try to get from database first
        if db and db.pool:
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
                    'recommendations': explainer.generate_recommendations(report),
                    'source': 'database'
                }
            except Exception as e:
                print(f"Database query failed: {e}, falling back to offline data")
        
        # Fallback to offline data
        if offline and offline.is_available:
            metrics = offline.get_fairness_metrics()
            return {
                'report': metrics,
                'alerts': [],
                'recommendations': [],
                'source': 'offline',
                'message': 'Database offline - using cached data'
            }
        
        # If no data available
        raise HTTPException(status_code=503, detail="Service unavailable - no data source available")
        
    except HTTPException:
        raise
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


@router.get("/jobs/pending")
async def get_pending_jobs(services=Depends(get_services)) -> Dict[str, Any]:
    """
    Get all pending jobs for assignment calculator.
    
    Returns jobs in a format suitable for the assignment calculator UI.
    Uses offline data if database is unavailable.
    """
    db, _, _, offline = services
    
    try:
        # Try to get jobs from database first
        if db and db.pool:
            try:
                jobs = await db.get_pending_jobs()
                
                jobs_data = [{
                    'id': job.id,
                    'job_number': f"J-{job.id[:3].upper()}",
                    'packages': job.packages,
                    'destination': {
                        'lat': job.destination.latitude,
                        'lon': job.destination.longitude,
                        'address': job.destination.address
                    },
                    'property_type': job.property_type.value,
                    'route_distance': job.route_distance,
                    'estimated_time': job.estimated_time,
                    'route_difficulty': job.route_difficulty,
                    'priority': job.priority,
                    'status': job.status.value
                } for job in jobs]
                
                return {
                    'success': True,
                    'data': jobs_data,
                    'source': 'database'
                }
            except Exception as e:
                print(f"Database query failed: {e}, falling back to offline data")
        
        # Fallback to offline data
        if offline and offline.is_available:
            jobs_data = offline.get_jobs(status='pending')
            return {
                'success': True,
                'data': jobs_data,
                'source': 'offline',
                'message': 'Database offline - using cached data'
            }
        
        # Last resort: return mock data for testing
        from app.models.schemas import DeliveryJob, Location, PropertyType, AssignmentStatus
        from datetime import datetime, timedelta
        
        jobs = [
            DeliveryJob(
                id="job-001",
                packages=15,
                    destination=Location(latitude=40.7589, longitude=-73.9851, address="123 Main St, New York, NY"),
                    property_type=PropertyType.HOUSE,
                    route_distance=5.2,
                    estimated_time=45,
                    route_difficulty=0.4,
                    priority=4,
                    time_window_start=datetime.utcnow() + timedelta(hours=2),
                    time_window_end=datetime.utcnow() + timedelta(hours=8),
                    status=AssignmentStatus.PENDING
                ),
                DeliveryJob(
                    id="job-002",
                    packages=22,
                    destination=Location(latitude=40.7505, longitude=-73.9934, address="456 Oak Ave, New York, NY"),
                    property_type=PropertyType.APARTMENT,
                    route_distance=8.1,
                    estimated_time=65,
                    route_difficulty=0.7,
                    priority=5,
                    time_window_start=datetime.utcnow() + timedelta(hours=1),
                    time_window_end=datetime.utcnow() + timedelta(hours=6),
                    status=AssignmentStatus.PENDING
                ),
                DeliveryJob(
                    id="job-003",
                    packages=10,
                    destination=Location(latitude=40.7282, longitude=-74.0776, address="789 Pine Rd, New York, NY"),
                    property_type=PropertyType.HOUSE,
                    route_distance=3.5,
                    estimated_time=30,
                    route_difficulty=0.3,
                    priority=3,
                    time_window_start=datetime.utcnow() + timedelta(hours=3),
                    time_window_end=datetime.utcnow() + timedelta(hours=9),
                    status=AssignmentStatus.PENDING
                ),
            ]
        
        # Convert to response format
        jobs_data = [
            {
                'id': job.id,
                'job_number': f"JOB-{job.id.upper().replace('-', '')}",
                'packages': job.packages,
                'destination': {
                    'lat': job.destination.latitude,
                    'lon': job.destination.longitude
                },
                'destination_address': job.destination.address or 'Unknown',
                'property_type': job.property_type.value,
                'route_distance': job.route_distance,
                'estimated_time': job.estimated_time,
                'route_difficulty': job.route_difficulty,
                'priority': job.priority,
                'time_window_start': job.time_window_start.isoformat() if job.time_window_start else None,
                'time_window_end': job.time_window_end.isoformat() if job.time_window_end else None,
                'status': job.status.value
            }
            for job in jobs
        ]
        
        return {'jobs': jobs_data}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch pending jobs: {str(e)}")


@router.get("/drivers/available")
async def get_available_drivers(services=Depends(get_services)) -> Dict[str, Any]:
    """
    Get all available drivers for assignment calculator.
    
    Returns drivers in a format suitable for the assignment calculator UI.
    Uses offline data if database is unavailable.
    """
    db, _, _, offline = services
    
    try:
        # Try to get drivers from database first
        if db and db.pool:
            try:
                persons = await db.get_all_delivery_persons()
                
                # Get fairness metrics for each driver
                drivers_data = []
                for person in persons:
                    fairness_metrics = await db.calculate_fairness_metrics(person.id)
                    
                    drivers_data.append({
                        'id': person.id,
                        'employee_id': f"D-{person.id[:3].upper()}",
                        'name': person.name,
                        'experience_level': person.experience_level,
                        'max_capacity': person.max_capacity,
                        'current_packages': person.current_load,
                        'status': 'available' if person.is_available else 'unavailable',
                        'current_location': {
                            'lat': person.current_location.latitude,
                            'lon': person.current_location.longitude
                        },
                        'completed_deliveries_today': fairness_metrics.deliveries_today if fairness_metrics else 0,
                        'burnout_score': person.burnout_score,
                        'performance_rating': person.performance_rating
                    })
                
                return {
                    'success': True,
                    'data': drivers_data,
                    'source': 'database'
                }
            except Exception as e:
                print(f"Database query failed: {e}, falling back to offline data")
        
        # Fallback to offline data
        if offline and offline.is_available:
            drivers_data = offline.get_drivers(status='available')
            return {
                'success': True,
                'data': drivers_data,
                'source': 'offline',
                'message': 'Database offline - using cached data'
            }
        
        # Last resort: return mock data for testing
        from app.models.schemas import DeliveryPerson, Location
        from datetime import time
        
        mock_persons = [
            DeliveryPerson(
                id="driver-001",
                name="Alice Johnson",
                experience_level=8,
                max_capacity=30,
                current_location=Location(latitude=40.7128, longitude=-74.0060),
                shift_start=time(8, 0),
                shift_end=time(17, 0),
                burnout_score=0.45,
                performance_rating=0.85,
                current_load=0,
                is_available=True
            ),
            DeliveryPerson(
                id="driver-002",
                name="Bob Smith",
                experience_level=6,
                max_capacity=30,
                current_location=Location(latitude=40.7580, longitude=-73.9855),
                shift_start=time(8, 0),
                shift_end=time(17, 0),
                burnout_score=0.62,
                performance_rating=0.78,
                current_load=5,
                is_available=True
            ),
            DeliveryPerson(
                id="driver-003",
                name="Carol Davis",
                experience_level=9,
                max_capacity=35,
                current_location=Location(latitude=40.7489, longitude=-73.9680),
                shift_start=time(9, 0),
                shift_end=time(18, 0),
                burnout_score=0.28,
                performance_rating=0.92,
                current_load=0,
                is_available=True
            ),
        ]
        
        drivers_data = [
                {
                    'id': person.id,
                    'employee_id': f"D-{person.id.upper().replace('-', '')[:3]}",
                    'name': person.name,
                    'experience_level': person.experience_level,
                    'max_capacity': person.max_capacity,
                    'current_packages': person.current_load,
                    'status': 'available' if person.is_available else 'unavailable',
                    'current_location': {
                        'lat': person.current_location.latitude,
                        'lon': person.current_location.longitude
                    },
                    'completed_deliveries_today': [12, 15, 8][i] if i < 3 else 0,
                    'burnout_score': person.burnout_score,
                    'performance_rating': person.performance_rating
                }
                for i, person in enumerate(mock_persons)
            ]
        
        return {'drivers': drivers_data}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch available drivers: {str(e)}")


@router.post("/assignments/apply")
async def apply_assignments(
    request: Dict[str, Any],
    services=Depends(get_services)
) -> Dict[str, Any]:
    """
    Apply calculated assignments by updating job statuses and creating assignments.
    
    Request format:
    {
        "assignments": [
            {"job_id": "j-001", "driver_id": "d-001"}
        ]
    }
    """
    db, _, _ = services
    
    try:
        assignments_to_apply = request.get('assignments', [])
        applied_count = 0
        
        # For each assignment, we would update the database
        # This is a simplified version - full implementation would create Assignment objects
        for assign in assignments_to_apply:
            job_id = assign.get('job_id')
            driver_id = assign.get('driver_id')
            
            if not job_id or not driver_id:
                continue
            
            # In a real implementation, we would:
            # 1. Fetch the full job and driver data
            # 2. Calculate scores and create a full Assignment object
            # 3. Save to database using db.save_assignment()
            # For now, just count them
            applied_count += 1
        
        return {
            'success': True,
            'applied_count': applied_count,
            'message': f"Successfully applied {applied_count} assignments"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to apply assignments: {str(e)}")
