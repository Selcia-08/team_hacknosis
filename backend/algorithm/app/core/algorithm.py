"""
Main delivery assignment algorithm for the Fair Dispatch System.
Implements the core logic for assigning jobs to drivers fairly.
"""

from typing import List, Dict, Optional, Tuple
import time
from datetime import datetime

from app.models.schemas import (
    DeliveryPerson,
    DeliveryJob,
    Assignment,
    WeatherData,
    FairnessMetrics,
    AlgorithmWeights,
    ScoreBreakdown,
    AssignmentExplanation,
    AlternativeAssignment,
    AssignmentStatus
)
from app.core.scoring import ScoringEngine


class FairDispatchAlgorithm:
    """
    Core algorithm for fair delivery assignment.
    Uses multi-factor scoring with fairness considerations.
    """

    def __init__(
        self,
        weights: Optional[AlgorithmWeights] = None,
        fairness_boost: float = 1.0
    ):
        """Initialize algorithm with scoring engine"""
        self.scoring_engine = ScoringEngine(weights)
        self.fairness_boost = fairness_boost

    def assign_jobs(
        self,
        jobs: List[DeliveryJob],
        persons: List[DeliveryPerson],
        weather: Optional[WeatherData] = None,
        fairness_metrics_map: Optional[Dict[str, FairnessMetrics]] = None,
        use_hungarian: bool = False
    ) -> Tuple[List[Assignment], List[str], float]:
        """
        Assign jobs to delivery persons optimally and fairly.
        
        Args:
            jobs: List of delivery jobs to assign
            persons: List of available delivery persons
            weather: Current weather conditions
            fairness_metrics_map: Map of person_id to their fairness metrics
            use_hungarian: Whether to use Hungarian algorithm for optimization
            
        Returns:
            Tuple of (assignments, unassigned_job_ids, computation_time_ms)
        """
        start_time = time.time()
        
        # Filter available persons
        available_persons = [p for p in persons if p.is_available]
        
        if not available_persons:
            return [], [job.id for job in jobs], 0.0
        
        if not jobs:
            return [], [], 0.0
        
        # Calculate score matrix
        score_matrix, score_details = self._calculate_score_matrix(
            jobs, available_persons, weather, fairness_metrics_map
        )
        
        # Perform assignment
        if use_hungarian:
            assignments = self._hungarian_assignment(
                jobs, available_persons, score_matrix, score_details
            )
        else:
            assignments = self._greedy_assignment(
                jobs, available_persons, score_matrix, score_details
            )
        
        # Identify unassigned jobs
        assigned_job_ids = {a.job_id for a in assignments}
        unassigned_job_ids = [job.id for job in jobs if job.id not in assigned_job_ids]
        
        computation_time = (time.time() - start_time) * 1000  # Convert to ms
        
        return assignments, unassigned_job_ids, computation_time

    def _calculate_score_matrix(
        self,
        jobs: List[DeliveryJob],
        persons: List[DeliveryPerson],
        weather: Optional[WeatherData],
        fairness_metrics_map: Optional[Dict[str, FairnessMetrics]]
    ) -> Tuple[List[List[float]], Dict[str, Dict[str, Dict[str, float]]]]:
        """
        Calculate score matrix for all job-person combinations.
        
        Returns:
            Tuple of (score_matrix, score_details)
            score_details: {job_id: {person_id: {individual_scores}}}
        """
        score_matrix = []
        score_details = {}
        
        for job in jobs:
            job_scores = []
            score_details[job.id] = {}
            
            for person in persons:
                # Get fairness metrics for this person
                fairness_metrics = None
                if fairness_metrics_map:
                    fairness_metrics = fairness_metrics_map.get(person.id)
                
                # Calculate scores
                scores = self.scoring_engine.calculate_total_score(
                    person, job, weather, fairness_metrics
                )
                
                # Apply fairness boost if needed
                total_score = scores['total_score']
                if fairness_metrics:
                    if fairness_metrics.needs_catchup:
                        total_score = min(1.0, total_score * 1.15)
                    elif fairness_metrics.needs_recovery and job.route_difficulty < 0.4:
                        total_score = min(1.0, total_score * 1.20)
                
                job_scores.append(total_score)
                score_details[job.id][person.id] = scores
            
            score_matrix.append(job_scores)
        
        return score_matrix, score_details

    def _greedy_assignment(
        self,
        jobs: List[DeliveryJob],
        persons: List[DeliveryPerson],
        score_matrix: List[List[float]],
        score_details: Dict[str, Dict[str, Dict[str, float]]]
    ) -> List[Assignment]:
        """
        Greedy assignment algorithm.
        Iteratively assigns highest-scoring job-person pairs.
        
        This is simple but effective for most scenarios.
        """
        assignments = []
        assigned_jobs = set()
        assigned_persons = set()
        person_load = {p.id: p.current_load for p in persons}
        
        # Create list of (score, job_idx, person_idx) tuples
        candidates = []
        for job_idx, job in enumerate(jobs):
            for person_idx, person in enumerate(persons):
                score = score_matrix[job_idx][person_idx]
                candidates.append((score, job_idx, person_idx))
        
        # Sort by score descending
        candidates.sort(reverse=True, key=lambda x: x[0])
        
        # Assign greedily
        for score, job_idx, person_idx in candidates:
            job = jobs[job_idx]
            person = persons[person_idx]
            
            # Skip if already assigned
            if job.id in assigned_jobs or person.id in assigned_persons:
                continue
            
            # Check capacity constraint
            if person_load[person.id] + job.packages > person.max_capacity:
                continue
            
            # Create assignment with explanation
            assignment = self._create_assignment(
                job, person, score_details[job.id][person.id],
                jobs, persons, score_matrix, job_idx, person_idx
            )
            
            assignments.append(assignment)
            assigned_jobs.add(job.id)
            assigned_persons.add(person.id)
            person_load[person.id] += job.packages
            
            # Stop if all assigned
            if len(assigned_jobs) == len(jobs) or len(assigned_persons) == len(persons):
                break
        
        return assignments

    def _hungarian_assignment(
        self,
        jobs: List[DeliveryJob],
        persons: List[DeliveryPerson],
        score_matrix: List[List[float]],
        score_details: Dict[str, Dict[str, Dict[str, float]]]
    ) -> List[Assignment]:
        """
        Hungarian algorithm for optimal assignment.
        Maximizes total score across all assignments.
        
        Uses scipy's implementation of the Hungarian algorithm.
        """
        try:
            from scipy.optimize import linear_sum_assignment
        except ImportError:
            # Fallback to greedy if scipy not available
            return self._greedy_assignment(jobs, persons, score_matrix, score_details)
        
        import numpy as np
        
        # Convert to numpy array and negate (Hungarian minimizes, we want to maximize)
        cost_matrix = np.array(score_matrix) * -1
        
        # Solve assignment problem
        job_indices, person_indices = linear_sum_assignment(cost_matrix)
        
        assignments = []
        for job_idx, person_idx in zip(job_indices, person_indices):
            job = jobs[job_idx]
            person = persons[person_idx]
            
            # Check capacity constraint
            if person.current_load + job.packages > person.max_capacity:
                continue
            
            # Create assignment
            assignment = self._create_assignment(
                job, person, score_details[job.id][person.id],
                jobs, persons, score_matrix, job_idx, person_idx
            )
            
            assignments.append(assignment)
        
        return assignments

    def _create_assignment(
        self,
        job: DeliveryJob,
        person: DeliveryPerson,
        scores: Dict[str, float],
        all_jobs: List[DeliveryJob],
        all_persons: List[DeliveryPerson],
        score_matrix: List[List[float]],
        job_idx: int,
        person_idx: int
    ) -> Assignment:
        """Create an Assignment with full explanation"""
        
        # Create score breakdown
        score_breakdown = ScoreBreakdown(
            capacity_score=scores['capacity_score'],
            distance_score=scores['distance_score'],
            experience_score=scores['experience_score'],
            fairness_score=scores['fairness_score'],
            burnout_score=scores['burnout_score'],
            efficiency_score=scores['efficiency_score'],
            weather_score=scores['weather_score'],
            property_fit_score=scores['property_fit_score'],
            total_score=scores['total_score'],
            weights=scores['weights']
        )
        
        # Generate explanation
        explanation = self._generate_explanation(
            job, person, scores, all_persons, score_matrix, job_idx
        )
        
        return Assignment(
            job_id=job.id,
            person_id=person.id,
            score=scores['total_score'],
            score_breakdown=score_breakdown,
            explanation=explanation,
            status=AssignmentStatus.ASSIGNED,
            assigned_at=datetime.utcnow()
        )

    def _generate_explanation(
        self,
        job: DeliveryJob,
        person: DeliveryPerson,
        scores: Dict[str, float],
        all_persons: List[DeliveryPerson],
        score_matrix: List[List[float]],
        job_idx: int
    ) -> AssignmentExplanation:
        """Generate natural language explanation for assignment"""
        
        # Determine primary reason (highest contributing factor)
        factor_contributions = {
            'fairness': scores['fairness_score'] * scores['weights']['fairness'],
            'distance': scores['distance_score'] * scores['weights']['distance'],
            'experience': scores['experience_score'] * scores['weights']['experience'],
            'capacity': scores['capacity_score'] * scores['weights']['capacity'],
            'burnout': scores['burnout_score'] * scores['weights']['burnout'],
        }
        
        primary_factor = max(factor_contributions.items(), key=lambda x: x[1])[0]
        
        # Generate primary reason text
        primary_reasons = {
            'fairness': f"{person.name} is due for work to balance team workload fairly",
            'distance': f"{person.name} is closest to the delivery location",
            'experience': f"{person.name}'s experience level matches the route difficulty well",
            'capacity': f"{person.name} has optimal capacity available for this delivery",
            'burnout': f"{person.name} is fresh and ready for this assignment"
        }
        
        primary_reason = primary_reasons.get(primary_factor, f"{person.name} is the best fit overall")
        
        # Identify contributing factors (score > 0.7)
        contributing_factors = []
        if scores['distance_score'] > 0.7:
            contributing_factors.append("Located nearby, minimizing travel time")
        if scores['experience_score'] > 0.7:
            contributing_factors.append("Has appropriate experience for route difficulty")
        if scores['capacity_score'] > 0.7:
            contributing_factors.append("Has sufficient capacity available")
        if scores['fairness_score'] > 0.7:
            contributing_factors.append("Helps balance team workload")
        if scores['burnout_score'] > 0.7:
            contributing_factors.append("Well-rested and ready to deliver")
        if scores['efficiency_score'] > 0.7:
            contributing_factors.append("Strong performance record")
        
        # Generate fairness context
        fairness_context = self._generate_fairness_context(person, scores['fairness_score'])
        
        # Find alternatives considered
        alternatives = self._find_alternatives(
            person, all_persons, score_matrix, job_idx, scores['total_score']
        )
        
        # Driver benefit
        driver_benefit = self._generate_driver_benefit(person, job, scores)
        
        # Team impact
        team_impact = "This assignment helps maintain fair workload distribution across the team."
        
        return AssignmentExplanation(
            primary_reason=primary_reason,
            contributing_factors=contributing_factors,
            fairness_context=fairness_context,
            alternatives_considered=alternatives,
            driver_benefit=driver_benefit,
            team_impact=team_impact
        )

    def _generate_fairness_context(self, person: DeliveryPerson, fairness_score: float) -> str:
        """Generate fairness context explanation"""
        if fairness_score > 0.8:
            return f"{person.name} has had fewer deliveries recently and deserves this assignment for fairness."
        elif fairness_score > 0.5:
            return f"{person.name}'s workload is balanced with team averages."
        else:
            return f"{person.name} has had an appropriate workload recently."

    def _generate_driver_benefit(
        self,
        person: DeliveryPerson,
        job: DeliveryJob,
        scores: Dict[str, float]
    ) -> str:
        """Generate driver benefit explanation"""
        if person.burnout_score > 0.6 and job.route_difficulty < 0.4:
            return "This easier route allows for recovery after recent difficult deliveries."
        elif scores['distance_score'] > 0.8:
            return "Short travel distance maximizes your delivery efficiency."
        elif job.packages <= person.max_capacity * 0.5:
            return "Manageable package count for a comfortable delivery."
        else:
            return "This assignment leverages your skills effectively."

    def _find_alternatives(
        self,
        assigned_person: DeliveryPerson,
        all_persons: List[DeliveryPerson],
        score_matrix: List[List[float]],
        job_idx: int,
        assigned_score: float
    ) -> List[AlternativeAssignment]:
        """Find top alternative drivers considered"""
        alternatives = []
        
        # Get scores for this job across all persons
        job_scores = [(p, score_matrix[job_idx][idx]) 
                      for idx, p in enumerate(all_persons) 
                      if p.id != assigned_person.id]
        
        # Sort by score descending
        job_scores.sort(key=lambda x: x[1], reverse=True)
        
        # Take top 3 alternatives
        for person, score in job_scores[:3]:
            if score < assigned_score * 0.9:  # Only show competitive alternatives
                reason = self._generate_alternative_reason(assigned_score, score, person)
                alternatives.append(AlternativeAssignment(
                    person_id=person.id,
                    person_name=person.name,
                    score=score,
                    reason_not_chosen=reason
                ))
        
        return alternatives

    def _generate_alternative_reason(
        self,
        assigned_score: float,
        alternative_score: float,
        alternative_person: DeliveryPerson
    ) -> str:
        """Generate reason why alternative was not chosen"""
        score_diff = assigned_score - alternative_score
        
        if score_diff > 0.15:
            return f"Significantly lower overall match score (difference: {score_diff:.2f})"
        elif alternative_person.burnout_score > 0.7:
            return "Higher burnout score - needs recovery time"
        elif not alternative_person.is_available:
            return "Not currently available"
        else:
            return "Slightly lower overall match score for fairness balance"
