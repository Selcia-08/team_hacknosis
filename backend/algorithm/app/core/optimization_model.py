"""
Delivery optimization model.
Builds a formal assignment model to maximize total score under constraints.
"""

from __future__ import annotations

from typing import Dict, List, Optional, Tuple
import time

from app.core.scoring import ScoringEngine
from app.models.schemas import (
    DeliveryJob,
    DeliveryPerson,
    FairnessMetrics,
    WeatherData,
    AlgorithmWeights,
    OptimizationAssignment,
    OptimizationResult,
)


class DeliveryOptimizationModel:
    """
    Optimization model for delivery assignments.

    Maximizes total assignment score under capacity and availability constraints.
    Uses Hungarian algorithm when available and falls back to greedy matching.
    """

    def __init__(
        self,
        weights: Optional[AlgorithmWeights] = None,
        fairness_boost: float = 1.0,
    ) -> None:
        self.scoring_engine = ScoringEngine(weights)
        self.fairness_boost = fairness_boost

    def optimize(
        self,
        jobs: List[DeliveryJob],
        persons: List[DeliveryPerson],
        weather: Optional[WeatherData] = None,
        fairness_metrics_map: Optional[Dict[str, FairnessMetrics]] = None,
        use_hungarian: bool = True,
    ) -> OptimizationResult:
        """
        Optimize assignments using a formal assignment model.

        Returns:
            OptimizationResult with assignments, objective value, and timing.
        """
        start_time = time.time()

        available_persons = [p for p in persons if p.is_available]
        if not available_persons:
            return OptimizationResult(
                assignments=[],
                unassigned_jobs=[job.id for job in jobs],
                objective_value=0.0,
                algorithm="hungarian" if use_hungarian else "greedy",
                computation_time_ms=0.0,
            )

        if not jobs:
            return OptimizationResult(
                assignments=[],
                unassigned_jobs=[],
                objective_value=0.0,
                algorithm="hungarian" if use_hungarian else "greedy",
                computation_time_ms=0.0,
            )

        score_matrix, feasibility = self._build_score_matrix(
            jobs, available_persons, weather, fairness_metrics_map
        )

        if use_hungarian:
            assignments = self._hungarian_optimize(
                jobs, available_persons, score_matrix, feasibility
            )
            algorithm = "hungarian"
        else:
            assignments = self._greedy_optimize(
                jobs, available_persons, score_matrix, feasibility
            )
            algorithm = "greedy"

        assigned_job_ids = {a.job_id for a in assignments}
        unassigned_jobs = [job.id for job in jobs if job.id not in assigned_job_ids]
        objective_value = sum(a.score for a in assignments)

        computation_time = (time.time() - start_time) * 1000

        return OptimizationResult(
            assignments=assignments,
            unassigned_jobs=unassigned_jobs,
            objective_value=objective_value,
            algorithm=algorithm,
            computation_time_ms=computation_time,
        )

    def _build_score_matrix(
        self,
        jobs: List[DeliveryJob],
        persons: List[DeliveryPerson],
        weather: Optional[WeatherData],
        fairness_metrics_map: Optional[Dict[str, FairnessMetrics]],
    ) -> Tuple[List[List[float]], List[List[bool]]]:
        score_matrix: List[List[float]] = []
        feasibility: List[List[bool]] = []

        for job in jobs:
            job_scores: List[float] = []
            job_feasible: List[bool] = []

            for person in persons:
                fairness_metrics = None
                if fairness_metrics_map:
                    fairness_metrics = fairness_metrics_map.get(person.id)

                scores = self.scoring_engine.calculate_total_score(
                    person, job, weather, fairness_metrics
                )

                total_score = scores["total_score"]
                if fairness_metrics:
                    if fairness_metrics.needs_catchup:
                        total_score = min(1.0, total_score * 1.15)
                    elif fairness_metrics.needs_recovery and job.route_difficulty < 0.4:
                        total_score = min(1.0, total_score * 1.20)

                capacity_ok = person.current_load + job.packages <= person.max_capacity
                job_scores.append(total_score if capacity_ok else 0.0)
                job_feasible.append(capacity_ok)

            score_matrix.append(job_scores)
            feasibility.append(job_feasible)

        return score_matrix, feasibility

    def _hungarian_optimize(
        self,
        jobs: List[DeliveryJob],
        persons: List[DeliveryPerson],
        score_matrix: List[List[float]],
        feasibility: List[List[bool]],
    ) -> List[OptimizationAssignment]:
        try:
            from scipy.optimize import linear_sum_assignment
        except ImportError:
            return self._greedy_optimize(jobs, persons, score_matrix, feasibility)

        import numpy as np

        big_m = 10.0
        cost_matrix = []
        for job_idx in range(len(jobs)):
            cost_row = []
            for person_idx in range(len(persons)):
                if feasibility[job_idx][person_idx]:
                    cost_row.append(1.0 - score_matrix[job_idx][person_idx])
                else:
                    cost_row.append(big_m)
            cost_matrix.append(cost_row)

        cost_np = np.array(cost_matrix)
        job_indices, person_indices = linear_sum_assignment(cost_np)

        assignments: List[OptimizationAssignment] = []
        for job_idx, person_idx in zip(job_indices, person_indices):
            if not feasibility[job_idx][person_idx]:
                continue
            score = score_matrix[job_idx][person_idx]
            if score <= 0.0:
                continue
            assignments.append(
                OptimizationAssignment(
                    job_id=jobs[job_idx].id,
                    person_id=persons[person_idx].id,
                    score=score,
                )
            )

        return assignments

    def _greedy_optimize(
        self,
        jobs: List[DeliveryJob],
        persons: List[DeliveryPerson],
        score_matrix: List[List[float]],
        feasibility: List[List[bool]],
    ) -> List[OptimizationAssignment]:
        candidates: List[Tuple[float, int, int]] = []
        for job_idx in range(len(jobs)):
            for person_idx in range(len(persons)):
                if feasibility[job_idx][person_idx]:
                    candidates.append((score_matrix[job_idx][person_idx], job_idx, person_idx))

        candidates.sort(reverse=True, key=lambda x: x[0])

        assigned_jobs = set()
        assigned_persons = set()
        assignments: List[OptimizationAssignment] = []

        for score, job_idx, person_idx in candidates:
            if score <= 0.0:
                continue
            job_id = jobs[job_idx].id
            person_id = persons[person_idx].id
            if job_id in assigned_jobs or person_id in assigned_persons:
                continue

            assignments.append(
                OptimizationAssignment(
                    job_id=job_id,
                    person_id=person_id,
                    score=score,
                )
            )
            assigned_jobs.add(job_id)
            assigned_persons.add(person_id)

            if len(assigned_jobs) == len(jobs) or len(assigned_persons) == len(persons):
                break

        return assignments
