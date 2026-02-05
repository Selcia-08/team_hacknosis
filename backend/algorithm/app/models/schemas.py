"""
Pydantic models for the Fair Dispatch System.
All data structures used across the application.
"""

from typing import Optional, List, Dict, Any
from datetime import datetime, time
from enum import Enum
from pydantic import BaseModel, Field, validator


class PropertyType(str, Enum):
    """Type of property for delivery"""
    HOUSE = "house"
    APARTMENT = "apartment"
    BUSINESS = "business"


class ExperienceLevel(int, Enum):
    """Driver experience levels (1-10)"""
    BEGINNER = 1
    INTERMEDIATE = 5
    EXPERT = 10


class AssignmentStatus(str, Enum):
    """Status of an assignment"""
    PENDING = "pending"
    ASSIGNED = "assigned"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CONTESTED = "contested"


class WeatherCondition(str, Enum):
    """Weather conditions"""
    CLEAR = "clear"
    RAIN = "rain"
    SNOW = "snow"
    STORM = "storm"
    FOG = "fog"


# ============================================================================
# Core Models
# ============================================================================

class Location(BaseModel):
    """Geographic location"""
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    address: Optional[str] = None


class DeliveryPerson(BaseModel):
    """Delivery driver model"""
    id: str
    name: str
    experience_level: int = Field(..., ge=1, le=10, description="Experience level 1-10")
    max_capacity: int = Field(..., gt=0, description="Maximum packages capacity")
    current_location: Location
    shift_start: time
    shift_end: time
    burnout_score: float = Field(default=0.0, ge=0, le=1, description="0=fresh, 1=burned out")
    performance_rating: float = Field(default=0.8, ge=0, le=1)
    current_load: int = Field(default=0, ge=0)
    is_available: bool = Field(default=True)

    @validator('shift_end')
    def validate_shift_times(cls, v, values):
        if 'shift_start' in values and v <= values['shift_start']:
            raise ValueError('shift_end must be after shift_start')
        return v


class DeliveryJob(BaseModel):
    """Delivery job/route model"""
    id: str
    packages: int = Field(..., gt=0, description="Number of packages")
    destination: Location
    property_type: PropertyType = PropertyType.HOUSE
    route_distance: float = Field(..., gt=0, description="Distance in km")
    estimated_time: int = Field(..., gt=0, description="Estimated time in minutes")
    route_difficulty: float = Field(default=0.5, ge=0, le=1, description="0=easy, 1=hard")
    priority: int = Field(default=3, ge=1, le=5, description="1=low, 5=urgent")
    time_window_start: Optional[datetime] = None
    time_window_end: Optional[datetime] = None
    special_requirements: Optional[List[str]] = Field(default_factory=list)
    status: AssignmentStatus = AssignmentStatus.PENDING


class WeatherData(BaseModel):
    """Weather conditions data"""
    condition: WeatherCondition
    temperature: float = Field(..., description="Temperature in Celsius")
    wind_speed: float = Field(default=0, ge=0, description="Wind speed in km/h")
    precipitation_chance: float = Field(default=0, ge=0, le=1)
    visibility: float = Field(default=10, ge=0, description="Visibility in km")
    timestamp: datetime = Field(default_factory=datetime.utcnow)


# ============================================================================
# Scoring and Assignment Models
# ============================================================================

class ScoreBreakdown(BaseModel):
    """Detailed score breakdown for an assignment"""
    capacity_score: float = Field(..., ge=0, le=1)
    distance_score: float = Field(..., ge=0, le=1)
    experience_score: float = Field(..., ge=0, le=1)
    fairness_score: float = Field(..., ge=0, le=1)
    burnout_score: float = Field(..., ge=0, le=1)
    efficiency_score: float = Field(..., ge=0, le=1)
    weather_score: float = Field(..., ge=0, le=1)
    property_fit_score: float = Field(..., ge=0, le=1)
    total_score: float = Field(..., ge=0, le=1)
    
    # Weights used
    weights: Dict[str, float] = Field(default_factory=dict)


class AlternativeAssignment(BaseModel):
    """Alternative assignment considered"""
    person_id: str
    person_name: str
    score: float
    reason_not_chosen: str


class AssignmentExplanation(BaseModel):
    """Natural language explanation for an assignment"""
    primary_reason: str
    contributing_factors: List[str]
    fairness_context: str
    alternatives_considered: List[AlternativeAssignment]
    driver_benefit: str
    team_impact: str


class Assignment(BaseModel):
    """Assignment of a job to a person"""
    job_id: str
    person_id: str
    score: float = Field(..., ge=0, le=1)
    score_breakdown: ScoreBreakdown
    explanation: AssignmentExplanation
    status: AssignmentStatus = AssignmentStatus.ASSIGNED
    assigned_at: datetime = Field(default_factory=datetime.utcnow)
    contested: bool = Field(default=False)
    contest_reason: Optional[str] = None


class OptimizationAssignment(BaseModel):
    """Assignment result for optimization model"""
    job_id: str
    person_id: str
    score: float = Field(..., ge=0, le=1)


class OptimizationResult(BaseModel):
    """Optimization result summary"""
    assignments: List[OptimizationAssignment]
    unassigned_jobs: List[str]
    objective_value: float = Field(..., ge=0)
    algorithm: str
    computation_time_ms: float = Field(..., ge=0)


# ============================================================================
# Fairness and Workload Models
# ============================================================================

class WorkloadEntry(BaseModel):
    """Single workload history entry"""
    person_id: str
    date: datetime
    deliveries_count: int
    total_packages: int
    total_distance: float
    average_difficulty: float
    hours_worked: float


class FairnessMetrics(BaseModel):
    """Fairness metrics for a driver"""
    driver_id: str
    driver_name: str
    deliveries_today: int
    deliveries_this_week: int
    avg_weekly_deliveries: float
    total_packages_today: int
    total_packages_week: int
    avg_difficulty_today: float
    avg_difficulty_week: float
    team_avg_deliveries: float
    team_avg_difficulty: float
    deviation_from_average: float
    fairness_score: float = Field(..., ge=0, le=1, description="1=perfectly fair")
    needs_recovery: bool = Field(default=False)
    needs_catchup: bool = Field(default=False)


class TeamFairnessReport(BaseModel):
    """Team-wide fairness report"""
    date: datetime
    total_drivers: int
    total_jobs: int
    gini_coefficient: float = Field(..., ge=0, le=1, description="Inequality measure, <0.3 is good")
    std_deviation: float
    fairness_metrics: List[FairnessMetrics]
    drivers_in_recovery: List[str]
    drivers_in_catchup: List[str]


# ============================================================================
# API Request/Response Models
# ============================================================================

class AssignmentRequest(BaseModel):
    """Request to calculate assignments"""
    jobs: List[DeliveryJob]
    persons: List[DeliveryPerson]
    weather: Optional[WeatherData] = None
    use_hungarian: bool = Field(default=False, description="Use Hungarian algorithm optimization")
    fairness_weight_boost: float = Field(default=1.0, ge=0.5, le=2.0)


class AssignmentResponse(BaseModel):
    """Response with calculated assignments"""
    assignments: List[Assignment]
    unassigned_jobs: List[str] = Field(default_factory=list)
    computation_time_ms: float
    algorithm_version: str = "1.0"
    fairness_summary: Optional[Dict[str, Any]] = None


class CalculatorAssignmentRequest(BaseModel):
    """Request from assignment calculator with job/driver IDs and weights"""
    job_ids: List[str]
    driver_ids: List[str]
    weights: Optional[Dict[str, float]] = None
    optimization_method: str = Field(default="greedy", description="greedy or hungarian")
    include_weather: bool = Field(default=True)


class BatchAssignmentRequest(BaseModel):
    """Request for batch assignment of all pending jobs"""
    include_weather: bool = Field(default=True)
    use_hungarian: bool = Field(default=False)


class DriverWorkloadRequest(BaseModel):
    """Request for driver workload history"""
    person_id: str
    days: int = Field(default=7, ge=1, le=90)


class DriverWorkloadResponse(BaseModel):
    """Response with driver workload history"""
    person_id: str
    person_name: str
    workload_history: List[WorkloadEntry]
    summary: FairnessMetrics


class ContestAssignmentRequest(BaseModel):
    """Request to contest an assignment"""
    assignment_id: str
    driver_id: str
    reason: str = Field(..., min_length=10, max_length=500)


class ContestAssignmentResponse(BaseModel):
    """Response to contest request"""
    accepted: bool
    message: str
    review_details: Optional[Dict[str, Any]] = None


class FairnessDashboardResponse(BaseModel):
    """Team fairness dashboard"""
    report: TeamFairnessReport
    alerts: List[str]
    recommendations: List[str]


# ============================================================================
# Configuration Models
# ============================================================================

class AlgorithmWeights(BaseModel):
    """Configurable weights for scoring factors"""
    capacity: float = Field(default=0.15, ge=0, le=1)
    distance: float = Field(default=0.15, ge=0, le=1)
    experience: float = Field(default=0.10, ge=0, le=1)
    fairness: float = Field(default=0.20, ge=0, le=1)
    burnout: float = Field(default=0.15, ge=0, le=1)
    efficiency: float = Field(default=0.10, ge=0, le=1)
    weather: float = Field(default=0.08, ge=0, le=1)
    property_fit: float = Field(default=0.07, ge=0, le=1)

    @validator('property_fit')
    def validate_weights_sum(cls, v, values):
        total = sum(values.values()) + v
        if not (0.99 <= total <= 1.01):  # Allow small floating point error
            raise ValueError(f'Weights must sum to 1.0, got {total}')
        return v


class SystemConfig(BaseModel):
    """System configuration"""
    weights: AlgorithmWeights = Field(default_factory=AlgorithmWeights)
    fairness_threshold: float = Field(default=0.3, description="Gini coefficient threshold")
    burnout_threshold: float = Field(default=0.7, description="Burnout score threshold")
    recovery_mode_bonus: float = Field(default=0.2, description="Score boost for recovery")
    catchup_mode_bonus: float = Field(default=0.15, description="Score boost for catchup")
    max_consecutive_hard_routes: int = Field(default=3)
    enable_weather_adaptation: bool = Field(default=True)
    enable_ml_optimization: bool = Field(default=False)
