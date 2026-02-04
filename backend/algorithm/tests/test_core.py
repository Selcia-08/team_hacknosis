"""
Basic tests for the Fair Dispatch System.
Tests core functionality without requiring database or external services.
"""

import pytest
from datetime import time
from app.models.schemas import (
    DeliveryPerson,
    DeliveryJob,
    Location,
    PropertyType,
    AlgorithmWeights
)
from app.core.scoring import ScoringEngine
from app.core.algorithm import FairDispatchAlgorithm


def create_test_person(
    person_id: str = "test_001",
    experience: int = 5,
    capacity: int = 100,
    burnout: float = 0.2
) -> DeliveryPerson:
    """Create a test delivery person"""
    return DeliveryPerson(
        id=person_id,
        name=f"Driver {person_id}",
        experience_level=experience,
        max_capacity=capacity,
        current_location=Location(latitude=40.7128, longitude=-74.0060),
        shift_start=time(8, 0),
        shift_end=time(17, 0),
        burnout_score=burnout,
        performance_rating=0.8,
        current_load=0,
        is_available=True
    )


def create_test_job(
    job_id: str = "job_001",
    packages: int = 50,
    difficulty: float = 0.5
) -> DeliveryJob:
    """Create a test delivery job"""
    return DeliveryJob(
        id=job_id,
        packages=packages,
        destination=Location(latitude=40.7589, longitude=-73.9851),
        property_type=PropertyType.HOUSE,
        route_distance=5.0,
        estimated_time=30,
        route_difficulty=difficulty,
        priority=3
    )


class TestScoringEngine:
    """Test the scoring engine"""

    def test_capacity_score_optimal(self):
        """Test optimal capacity utilization"""
        engine = ScoringEngine()
        person = create_test_person(capacity=100)
        job = create_test_job(packages=70)  # 70% utilization
        
        score = engine.calculate_capacity_score(person, job)
        assert 0.9 <= score <= 1.0  # Should be near optimal

    def test_capacity_score_over_capacity(self):
        """Test over capacity returns 0"""
        engine = ScoringEngine()
        person = create_test_person(capacity=100)
        job = create_test_job(packages=150)  # Over capacity
        
        score = engine.calculate_capacity_score(person, job)
        assert score == 0.0

    def test_experience_score_good_match(self):
        """Test experience matching"""
        engine = ScoringEngine()
        person = create_test_person(experience=8)  # Experienced
        job = create_test_job(difficulty=0.7)  # Moderate difficulty
        
        score = engine.calculate_experience_score(person, job)
        assert score >= 0.7  # Experienced driver can handle it

    def test_total_score_calculation(self):
        """Test total score calculation"""
        engine = ScoringEngine()
        person = create_test_person()
        job = create_test_job()
        
        scores = engine.calculate_total_score(person, job)
        
        # Check all scores present
        assert 'capacity_score' in scores
        assert 'distance_score' in scores
        assert 'total_score' in scores
        assert 'weights' in scores
        
        # Check total score is valid
        assert 0 <= scores['total_score'] <= 1


class TestFairDispatchAlgorithm:
    """Test the main assignment algorithm"""

    def test_assign_single_job_single_driver(self):
        """Test simple assignment"""
        algorithm = FairDispatchAlgorithm()
        
        job = create_test_job()
        person = create_test_person()
        
        assignments, unassigned, time_ms = algorithm.assign_jobs(
            jobs=[job],
            persons=[person]
        )
        
        assert len(assignments) == 1
        assert len(unassigned) == 0
        assert assignments[0].job_id == job.id
        assert assignments[0].person_id == person.id
        assert 0 <= assignments[0].score <= 1

    def test_capacity_constraint_respected(self):
        """Test that capacity constraints are respected"""
        algorithm = FairDispatchAlgorithm()
        
        job = create_test_job(packages=150)  # Large job
        person = create_test_person(capacity=100)  # Small capacity
        
        assignments, unassigned, time_ms = algorithm.assign_jobs(
            jobs=[job],
            persons=[person]
        )
        
        # Job should be unassigned due to capacity
        assert len(unassigned) == 1
        assert job.id in unassigned

    def test_assignment_has_explanation(self):
        """Test that assignments include explanations"""
        algorithm = FairDispatchAlgorithm()
        
        job = create_test_job()
        person = create_test_person()
        
        assignments, unassigned, time_ms = algorithm.assign_jobs(
            jobs=[job],
            persons=[person]
        )
        
        assert len(assignments) == 1
        assignment = assignments[0]
        
        # Check explanation fields
        assert assignment.explanation.primary_reason != ""
        assert isinstance(assignment.explanation.contributing_factors, list)
        assert assignment.explanation.fairness_context != ""
        assert assignment.explanation.driver_benefit != ""


class TestAlgorithmWeights:
    """Test algorithm weight configuration"""

    def test_default_weights_sum_to_one(self):
        """Test that default weights sum to 1.0"""
        weights = AlgorithmWeights()
        
        total = (
            weights.capacity +
            weights.distance +
            weights.experience +
            weights.fairness +
            weights.burnout +
            weights.efficiency +
            weights.weather +
            weights.property_fit
        )
        
        assert 0.99 <= total <= 1.01  # Allow small floating point error


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
