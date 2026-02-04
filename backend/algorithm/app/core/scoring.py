"""
Scoring engine for the Fair Dispatch System.
Calculates scores for all factors that determine assignment quality.
"""

import math
from typing import Dict, List, Optional
from datetime import datetime

from app.models.schemas import (
    DeliveryPerson,
    DeliveryJob,
    WeatherData,
    AlgorithmWeights,
    PropertyType,
    WeatherCondition,
    FairnessMetrics
)


class ScoringEngine:
    """
    Multi-factor scoring engine for delivery assignments.
    Higher scores = better fit between driver and job.
    """

    def __init__(self, weights: Optional[AlgorithmWeights] = None):
        """Initialize scoring engine with weights"""
        self.weights = weights or AlgorithmWeights()

    def calculate_capacity_score(
        self, 
        person: DeliveryPerson, 
        job: DeliveryJob
    ) -> float:
        """
        Calculate capacity utilization score.
        
        Returns:
            1.0 = perfect capacity match
            0.5 = 50% capacity used
            0.0 = over capacity or too small load
        """
        if job.packages > person.max_capacity - person.current_load:
            return 0.0  # Over capacity
        
        available_capacity = person.max_capacity - person.current_load
        utilization = job.packages / available_capacity
        
        # Optimal utilization is 60-80%
        if 0.6 <= utilization <= 0.8:
            return 1.0
        elif utilization < 0.6:
            # Penalize under-utilization slightly
            return 0.5 + (utilization / 0.6) * 0.5
        else:
            # Penalize over-utilization (but still possible)
            return 1.0 - ((utilization - 0.8) / 0.2) * 0.3
    
    def calculate_distance_score(
        self,
        person: DeliveryPerson,
        job: DeliveryJob
    ) -> float:
        """
        Calculate proximity score based on current location to job destination.
        
        Returns:
            1.0 = very close (< 2km)
            0.5 = moderate distance (10km)
            0.0 = very far (> 50km)
        """
        distance_km = self._calculate_distance(
            person.current_location.latitude,
            person.current_location.longitude,
            job.destination.latitude,
            job.destination.longitude
        )
        
        # Exponential decay for distance
        if distance_km <= 2:
            return 1.0
        elif distance_km >= 50:
            return 0.1
        else:
            # Logarithmic scale for smooth decrease
            return max(0.1, 1.0 - (math.log(distance_km / 2) / math.log(25)))
    
    def calculate_experience_score(
        self,
        person: DeliveryPerson,
        job: DeliveryJob
    ) -> float:
        """
        Calculate experience match score.
        Match driver experience with route difficulty.
        
        Returns:
            1.0 = perfect match
            0.0 = severe mismatch
        """
        # Normalize experience (1-10 to 0-1)
        normalized_experience = person.experience_level / 10.0
        
        # Calculate match
        experience_diff = abs(normalized_experience - job.route_difficulty)
        
        # Perfect match when experience >= difficulty
        if normalized_experience >= job.route_difficulty:
            # Reward good match, but don't over-assign hard routes to experts
            if experience_diff <= 0.2:
                return 1.0
            else:
                return max(0.7, 1.0 - experience_diff * 0.5)
        else:
            # Penalize when driver lacks experience
            return max(0.0, 1.0 - experience_diff * 2.0)
    
    def calculate_fairness_score(
        self,
        person: DeliveryPerson,
        job: DeliveryJob,
        fairness_metrics: Optional[FairnessMetrics] = None
    ) -> float:
        """
        Calculate fairness score based on workload balance.
        
        Returns:
            1.0 = driver needs work (below average)
            0.5 = at average workload
            0.0 = overworked (significantly above average)
        """
        if not fairness_metrics:
            return 0.5  # Neutral if no metrics
        
        # Check if driver needs recovery
        if fairness_metrics.needs_recovery:
            # Lower score for hard jobs during recovery
            if job.route_difficulty > 0.6:
                return 0.2
            else:
                return 0.9  # High score for easy jobs
        
        # Check if driver needs catch-up
        if fairness_metrics.needs_catchup:
            return 1.0  # High score to assign work
        
        # Calculate based on deviation from team average
        deviation = fairness_metrics.deviation_from_average
        
        # Invert the score: more below average = higher score
        if deviation < -0.2:  # Significantly below average
            return 1.0
        elif deviation < 0:  # Below average
            return 0.7 + (abs(deviation) / 0.2) * 0.3
        elif deviation < 0.2:  # Around average
            return 0.5 + (0.2 - deviation) * 1.0
        else:  # Above average
            return max(0.0, 0.5 - (deviation - 0.2) * 1.5)
    
    def calculate_burnout_score(
        self,
        person: DeliveryPerson,
        job: DeliveryJob
    ) -> float:
        """
        Calculate burnout prevention score.
        
        Returns:
            1.0 = fresh driver, can handle hard job
            0.0 = burned out, should not get hard jobs
        """
        # Invert burnout score (0=good, 1=bad -> 1=good, 0=bad)
        freshness = 1.0 - person.burnout_score
        
        # Adjust based on job difficulty
        if job.route_difficulty > 0.7 and person.burnout_score > 0.5:
            # Hard job + tired driver = bad match
            return freshness * 0.3
        elif job.route_difficulty < 0.3 and person.burnout_score > 0.7:
            # Easy job + tired driver = good for recovery
            return 1.0
        else:
            return freshness
    
    def calculate_efficiency_score(
        self,
        person: DeliveryPerson,
        job: DeliveryJob
    ) -> float:
        """
        Calculate efficiency score based on performance rating.
        
        Returns:
            Based on driver's performance rating and job requirements
        """
        base_score = person.performance_rating
        
        # Adjust based on job priority
        if job.priority >= 4:  # High priority
            # Prefer high performers for urgent jobs
            return base_score
        else:
            # Less critical for low priority
            return 0.5 + (base_score * 0.5)
    
    def calculate_weather_score(
        self,
        person: DeliveryPerson,
        job: DeliveryJob,
        weather: Optional[WeatherData] = None
    ) -> float:
        """
        Calculate weather adaptation score.
        Match experienced drivers with difficult weather conditions.
        
        Returns:
            1.0 = appropriate experience for conditions
            0.0 = insufficient experience for conditions
        """
        if not weather:
            return 0.8  # Neutral if no weather data
        
        # Determine weather difficulty
        weather_difficulty = {
            WeatherCondition.CLEAR: 0.0,
            WeatherCondition.FOG: 0.3,
            WeatherCondition.RAIN: 0.5,
            WeatherCondition.SNOW: 0.7,
            WeatherCondition.STORM: 0.9
        }.get(weather.condition, 0.0)
        
        # Add visibility and wind factors
        if weather.visibility < 5:
            weather_difficulty += 0.1
        if weather.wind_speed > 40:
            weather_difficulty += 0.1
        
        weather_difficulty = min(1.0, weather_difficulty)
        
        # Match experience with weather difficulty
        normalized_experience = person.experience_level / 10.0
        
        if normalized_experience >= weather_difficulty:
            return 1.0
        else:
            # Penalize mismatch
            return max(0.3, normalized_experience / weather_difficulty)
    
    def calculate_property_fit_score(
        self,
        person: DeliveryPerson,
        job: DeliveryJob
    ) -> float:
        """
        Calculate property type fit score.
        Apartments are more complex (stairs, parking, access codes).
        
        Returns:
            1.0 = good fit
            0.5 = acceptable
            0.3 = challenging
        """
        if job.property_type == PropertyType.HOUSE:
            # Houses are easier, anyone can do them
            return 0.9
        elif job.property_type == PropertyType.APARTMENT:
            # Apartments need more experience
            normalized_experience = person.experience_level / 10.0
            if normalized_experience >= 0.5:
                return 1.0
            else:
                return 0.5 + normalized_experience
        else:  # Business
            # Business deliveries need good communication
            return 0.7 + (person.performance_rating * 0.3)
    
    def calculate_total_score(
        self,
        person: DeliveryPerson,
        job: DeliveryJob,
        weather: Optional[WeatherData] = None,
        fairness_metrics: Optional[FairnessMetrics] = None
    ) -> Dict[str, float]:
        """
        Calculate total weighted score for assignment.
        
        Returns:
            Dictionary with individual scores and total weighted score
        """
        scores = {
            'capacity_score': self.calculate_capacity_score(person, job),
            'distance_score': self.calculate_distance_score(person, job),
            'experience_score': self.calculate_experience_score(person, job),
            'fairness_score': self.calculate_fairness_score(person, job, fairness_metrics),
            'burnout_score': self.calculate_burnout_score(person, job),
            'efficiency_score': self.calculate_efficiency_score(person, job),
            'weather_score': self.calculate_weather_score(person, job, weather),
            'property_fit_score': self.calculate_property_fit_score(person, job)
        }
        
        # Calculate weighted total
        total = (
            scores['capacity_score'] * self.weights.capacity +
            scores['distance_score'] * self.weights.distance +
            scores['experience_score'] * self.weights.experience +
            scores['fairness_score'] * self.weights.fairness +
            scores['burnout_score'] * self.weights.burnout +
            scores['efficiency_score'] * self.weights.efficiency +
            scores['weather_score'] * self.weights.weather +
            scores['property_fit_score'] * self.weights.property_fit
        )
        
        scores['total_score'] = total
        scores['weights'] = {
            'capacity': self.weights.capacity,
            'distance': self.weights.distance,
            'experience': self.weights.experience,
            'fairness': self.weights.fairness,
            'burnout': self.weights.burnout,
            'efficiency': self.weights.efficiency,
            'weather': self.weights.weather,
            'property_fit': self.weights.property_fit
        }
        
        return scores
    
    @staticmethod
    def _calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculate distance between two points using Haversine formula.
        
        Returns:
            Distance in kilometers
        """
        R = 6371  # Earth's radius in km
        
        lat1_rad = math.radians(lat1)
        lat2_rad = math.radians(lat2)
        delta_lat = math.radians(lat2 - lat1)
        delta_lon = math.radians(lon2 - lon1)
        
        a = (math.sin(delta_lat / 2) ** 2 +
             math.cos(lat1_rad) * math.cos(lat2_rad) *
             math.sin(delta_lon / 2) ** 2)
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        
        return R * c
