"""
Delivery Job Assignment Algorithm
Optimizes job distribution considering multiple factors for fairness and efficiency
"""

import numpy as np
from dataclasses import dataclass
from typing import List, Dict, Tuple
from datetime import datetime, timedelta
from enum import Enum

class PropertyType(Enum):
    APARTMENT = "apartment"
    HOUSE = "house"

class WeatherCondition(Enum):
    EXCELLENT = 1.0
    GOOD = 0.9
    MODERATE = 0.8
    POOR = 0.6
    SEVERE = 0.4

@dataclass
class DeliveryPerson:
    id: str
    name: str
    experience_level: int  # 1-10 scale
    current_packages: int
    shift_start: datetime
    shift_end: datetime
    completed_deliveries_today: int
    avg_deliveries_per_shift: float
    burnout_score: float  # 0-1, higher = more burned out
    performance_rating: float  # 1-10
    current_location: Tuple[float, float]  # (lat, lon)
    max_capacity: int
    workload_history: List[Dict]  # Last N days workload
    
@dataclass
class DeliveryJob:
    id: str
    packages: int
    destination: Tuple[float, float]  # (lat, lon)
    property_type: PropertyType
    route_distance: float  # in km
    estimated_time: int  # in minutes
    route_difficulty: float  # 0-1, higher = more difficult
    priority: int  # 1-5, higher = more urgent
    time_window: Tuple[datetime, datetime]

@dataclass
class AssignmentResult:
    job_id: str
    person_id: str
    score: float
    reasoning: Dict

class DeliveryAssignmentAlgorithm:
    """
    Multi-factor job assignment algorithm with fairness consideration
    """
    
    def __init__(self):
        # Weight configuration (can be tuned)
        self.weights = {
            'capacity': 0.15,
            'distance': 0.15,
            'experience': 0.10,
            'workload_fairness': 0.20,
            'burnout': 0.15,
            'efficiency': 0.10,
            'weather_adaptation': 0.08,
            'property_type_fit': 0.07
        }
        
        # Thresholds
        self.BURNOUT_THRESHOLD = 0.7
        self.FAIRNESS_DEVIATION_THRESHOLD = 0.2
        self.MAX_SHIFT_HOURS = 10
        
    def calculate_capacity_score(self, person: DeliveryPerson, job: DeliveryJob) -> float:
        """Score based on available capacity"""
        available_capacity = person.max_capacity - person.current_packages
        if available_capacity < job.packages:
            return 0.0
        
        # Prefer balanced loading (not too empty, not too full)
        utilization_after = (person.current_packages + job.packages) / person.max_capacity
        optimal_utilization = 0.75
        score = 1.0 - abs(utilization_after - optimal_utilization)
        return max(0, score)
    
    def calculate_distance_score(self, person: DeliveryPerson, job: DeliveryJob) -> float:
        """Score based on distance from current location"""
        distance = self._haversine_distance(person.current_location, job.destination)
        
        # Normalize distance (assume max practical distance is 50km)
        normalized_distance = min(distance / 50.0, 1.0)
        return 1.0 - normalized_distance
    
    def calculate_experience_score(self, person: DeliveryPerson, job: DeliveryJob) -> float:
        """Match experience level with job difficulty"""
        # Difficult routes need experienced drivers
        required_experience = job.route_difficulty * 10
        
        if person.experience_level >= required_experience:
            # Experienced enough, score based on fit
            return 1.0 - abs(person.experience_level - required_experience) / 10.0
        else:
            # Not experienced enough, penalize heavily
            return (person.experience_level / required_experience) * 0.5
    
    def calculate_workload_fairness_score(self, person: DeliveryPerson, 
                                         all_persons: List[DeliveryPerson]) -> float:
        """Score based on fairness - prefer underloaded drivers"""
        # Calculate current workload deviation from average
        avg_deliveries = np.mean([p.completed_deliveries_today for p in all_persons])
        person_deliveries = person.completed_deliveries_today
        
        # Also consider historical workload
        historical_avg = np.mean([p.avg_deliveries_per_shift for p in all_persons])
        person_historical = person.avg_deliveries_per_shift
        
        # Combined fairness score (current + historical)
        current_fairness = 1.0 - (person_deliveries / (avg_deliveries + 1))
        historical_fairness = 1.0 - (person_historical / (historical_avg + 1))
        
        fairness_score = 0.7 * current_fairness + 0.3 * historical_fairness
        return max(0, min(1, fairness_score + 0.5))  # Normalize to 0-1
    
    def calculate_burnout_score(self, person: DeliveryPerson, job: DeliveryJob) -> float:
        """Prevent burnout by considering rest and workload"""
        if person.burnout_score > self.BURNOUT_THRESHOLD:
            # High burnout - only assign light jobs
            if job.route_difficulty < 0.3 and job.packages <= 5:
                return 0.5
            return 0.1
        
        # Calculate remaining shift time
        now = datetime.now()
        remaining_hours = (person.shift_end - now).total_seconds() / 3600
        job_hours = job.estimated_time / 60
        
        if remaining_hours < job_hours:
            return 0.0  # Cannot complete within shift
        
        # Prefer balanced workload throughout shift
        utilization = job_hours / remaining_hours
        optimal_utilization = 0.6
        
        burnout_prevention = 1.0 - person.burnout_score
        time_fit = 1.0 - abs(utilization - optimal_utilization)
        
        return (burnout_prevention * 0.6 + time_fit * 0.4)
    
    def calculate_efficiency_score(self, person: DeliveryPerson, job: DeliveryJob) -> float:
        """Score based on delivery efficiency"""
        # Consider packages per km ratio
        efficiency_ratio = job.packages / (job.route_distance + 1)
        
        # Consider person's performance rating
        performance_factor = person.performance_rating / 10.0
        
        # Time efficiency
        packages_per_minute = job.packages / (job.estimated_time + 1)
        
        return (efficiency_ratio * 0.4 + performance_factor * 0.4 + 
                min(packages_per_minute, 1.0) * 0.2)
    
    def calculate_weather_adaptation_score(self, person: DeliveryPerson, 
                                          job: DeliveryJob, 
                                          weather: WeatherCondition) -> float:
        """Adjust for weather conditions"""
        weather_factor = weather.value
        
        # Experienced drivers handle bad weather better
        experience_weather_bonus = person.experience_level / 10.0
        
        # Difficult routes in bad weather need experienced drivers
        if weather_factor < 0.7 and job.route_difficulty > 0.6:
            if person.experience_level < 7:
                return 0.3  # Not ideal
            return 0.9 * experience_weather_bonus
        
        return weather_factor * (0.5 + 0.5 * experience_weather_bonus)
    
    def calculate_property_type_score(self, person: DeliveryPerson, 
                                     job: DeliveryJob) -> float:
        """Score based on property type handling"""
        # Apartments are typically more time-consuming (parking, navigation, access)
        if job.property_type == PropertyType.APARTMENT:
            # Prefer experienced drivers for apartments
            return 0.5 + (person.experience_level / 10.0) * 0.5
        else:
            # Houses are generally easier
            return 0.8 + (person.experience_level / 10.0) * 0.2
    
    def calculate_total_score(self, person: DeliveryPerson, job: DeliveryJob,
                            all_persons: List[DeliveryPerson],
                            weather: WeatherCondition) -> Tuple[float, Dict]:
        """Calculate weighted total score"""
        
        scores = {
            'capacity': self.calculate_capacity_score(person, job),
            'distance': self.calculate_distance_score(person, job),
            'experience': self.calculate_experience_score(person, job),
            'workload_fairness': self.calculate_workload_fairness_score(person, all_persons),
            'burnout': self.calculate_burnout_score(person, job),
            'efficiency': self.calculate_efficiency_score(person, job),
            'weather_adaptation': self.calculate_weather_adaptation_score(person, job, weather),
            'property_type_fit': self.calculate_property_type_score(person, job)
        }
        
        # Calculate weighted sum
        total_score = sum(scores[key] * self.weights[key] for key in scores.keys())
        
        # Apply priority multiplier
        priority_multiplier = 1.0 + (job.priority - 3) * 0.1
        total_score *= priority_multiplier
        
        return total_score, scores
    
    def assign_jobs(self, jobs: List[DeliveryJob], 
                   persons: List[DeliveryPerson],
                   weather: WeatherCondition) -> List[AssignmentResult]:
        """
        Main assignment algorithm using Hungarian Algorithm approach
        with custom scoring
        """
        assignments = []
        
        # Sort jobs by priority and time window
        sorted_jobs = sorted(jobs, key=lambda j: (j.priority, j.time_window[0]), reverse=True)
        
        # Create scoring matrix
        score_matrix = []
        details_matrix = []
        
        for job in sorted_jobs:
            job_scores = []
            job_details = []
            
            for person in persons:
                score, score_breakdown = self.calculate_total_score(
                    person, job, persons, weather
                )
                job_scores.append(score)
                job_details.append(score_breakdown)
            
            score_matrix.append(job_scores)
            details_matrix.append(job_details)
        
        # Greedy assignment with constraints
        assigned_jobs = set()
        assigned_persons = set()
        
        for iteration in range(len(sorted_jobs)):
            best_score = -1
            best_assignment = None
            
            for job_idx, job in enumerate(sorted_jobs):
                if job_idx in assigned_jobs:
                    continue
                    
                for person_idx, person in enumerate(persons):
                    if person_idx in assigned_persons:
                        continue
                    
                    score = score_matrix[job_idx][person_idx]
                    
                    if score > best_score and score > 0.3:  # Minimum threshold
                        best_score = score
                        best_assignment = (job_idx, person_idx)
            
            if best_assignment:
                job_idx, person_idx = best_assignment
                job = sorted_jobs[job_idx]
                person = persons[person_idx]
                
                assignments.append(AssignmentResult(
                    job_id=job.id,
                    person_id=person.id,
                    score=best_score,
                    reasoning=details_matrix[job_idx][person_idx]
                ))
                
                assigned_jobs.add(job_idx)
                assigned_persons.add(person_idx)
        
        return assignments
    
    def _haversine_distance(self, loc1: Tuple[float, float], 
                           loc2: Tuple[float, float]) -> float:
        """Calculate distance between two coordinates in km"""
        from math import radians, sin, cos, sqrt, asin
        
        lat1, lon1 = radians(loc1[0]), radians(loc1[1])
        lat2, lon2 = radians(loc2[0]), radians(loc2[1])
        
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        
        a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
        c = 2 * asin(sqrt(a))
        
        return 6371 * c  # Earth's radius in km
    
    def generate_report(self, assignments: List[AssignmentResult], 
                       persons: List[DeliveryPerson]) -> Dict:
        """Generate fairness and efficiency report"""
        person_assignments = {}
        for assignment in assignments:
            if assignment.person_id not in person_assignments:
                person_assignments[assignment.person_id] = []
            person_assignments[assignment.person_id].append(assignment)
        
        # Calculate fairness metrics
        assignments_per_person = [len(person_assignments.get(p.id, [])) 
                                 for p in persons]
        
        fairness_deviation = np.std(assignments_per_person) / (np.mean(assignments_per_person) + 1)
        
        return {
            'total_assignments': len(assignments),
            'assigned_persons': len(person_assignments),
            'fairness_deviation': fairness_deviation,
            'avg_score': np.mean([a.score for a in assignments]),
            'assignments_distribution': person_assignments
        }


# Example Usage
def example_usage():
    """Example of how to use the algorithm"""
    
    # Initialize algorithm
    algorithm = DeliveryAssignmentAlgorithm()
    
    # Create sample delivery persons
    persons = [
        DeliveryPerson(
            id="DP001", name="John Doe", experience_level=8,
            current_packages=5, shift_start=datetime.now(),
            shift_end=datetime.now() + timedelta(hours=8),
            completed_deliveries_today=12, avg_deliveries_per_shift=25.0,
            burnout_score=0.3, performance_rating=8.5,
            current_location=(37.7749, -122.4194),
            max_capacity=30, workload_history=[]
        ),
        DeliveryPerson(
            id="DP002", name="Jane Smith", experience_level=6,
            current_packages=8, shift_start=datetime.now(),
            shift_end=datetime.now() + timedelta(hours=8),
            completed_deliveries_today=15, avg_deliveries_per_shift=22.0,
            burnout_score=0.5, performance_rating=7.8,
            current_location=(37.7849, -122.4094),
            max_capacity=30, workload_history=[]
        ),
        DeliveryPerson(
            id="DP003", name="Mike Johnson", experience_level=9,
            current_packages=3, shift_start=datetime.now(),
            shift_end=datetime.now() + timedelta(hours=6),
            completed_deliveries_today=8, avg_deliveries_per_shift=28.0,
            burnout_score=0.2, performance_rating=9.2,
            current_location=(37.7649, -122.4294),
            max_capacity=35, workload_history=[]
        )
    ]
    
    # Create sample jobs
    jobs = [
        DeliveryJob(
            id="JOB001", packages=10, destination=(37.7849, -122.4294),
            property_type=PropertyType.APARTMENT, route_distance=5.2,
            estimated_time=45, route_difficulty=0.7, priority=4,
            time_window=(datetime.now(), datetime.now() + timedelta(hours=2))
        ),
        DeliveryJob(
            id="JOB002", packages=5, destination=(37.7949, -122.3994),
            property_type=PropertyType.HOUSE, route_distance=8.5,
            estimated_time=30, route_difficulty=0.3, priority=3,
            time_window=(datetime.now(), datetime.now() + timedelta(hours=3))
        ),
        DeliveryJob(
            id="JOB003", packages=15, destination=(37.7549, -122.4394),
            property_type=PropertyType.APARTMENT, route_distance=3.8,
            estimated_time=60, route_difficulty=0.8, priority=5,
            time_window=(datetime.now(), datetime.now() + timedelta(hours=1))
        )
    ]
    
    # Assign jobs
    weather = WeatherCondition.GOOD
    assignments = algorithm.assign_jobs(jobs, persons, weather)
    
    # Generate report
    report = algorithm.generate_report(assignments, persons)
    
    # Print results
    print("=" * 60)
    print("DELIVERY JOB ASSIGNMENT RESULTS")
    print("=" * 60)
    
    for assignment in assignments:
        person = next(p for p in persons if p.id == assignment.person_id)
        job = next(j for j in jobs if j.id == assignment.job_id)
        
        print(f"\nJob: {assignment.job_id}")
        print(f"Assigned to: {person.name} ({assignment.person_id})")
        print(f"Overall Score: {assignment.score:.3f}")
        print(f"Packages: {job.packages}, Distance: {job.route_distance}km")
        print(f"\nScore Breakdown:")
        for factor, score in assignment.reasoning.items():
            print(f"  {factor}: {score:.3f}")
    
    print("\n" + "=" * 60)
    print("FAIRNESS REPORT")
    print("=" * 60)
    print(f"Total Assignments: {report['total_assignments']}")
    print(f"Fairness Deviation: {report['fairness_deviation']:.3f}")
    print(f"Average Assignment Score: {report['avg_score']:.3f}")
    

if __name__ == "__main__":
    example_usage()