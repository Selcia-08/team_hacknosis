#!/usr/bin/env python3
"""
Example usage of the Fair Dispatch System.
Demonstrates how to use the algorithm without requiring a database.
"""

from datetime import time
from app.models.schemas import (
    DeliveryPerson,
    DeliveryJob,
    Location,
    PropertyType,
    AssignmentRequest
)
from app.core.algorithm import FairDispatchAlgorithm


def main():
    """Run example assignment calculation"""
    
    print("🚀 Fair Dispatch System - Example Usage\n")
    
    # Create sample delivery persons (drivers)
    persons = [
        DeliveryPerson(
            id="driver_001",
            name="Alice Johnson",
            experience_level=8,
            max_capacity=200,
            current_location=Location(latitude=40.7128, longitude=-74.0060, address="NYC Warehouse"),
            shift_start=time(8, 0),
            shift_end=time(17, 0),
            burnout_score=0.2,
            performance_rating=0.9,
            current_load=0,
            is_available=True
        ),
        DeliveryPerson(
            id="driver_002",
            name="Bob Smith",
            experience_level=5,
            max_capacity=180,
            current_location=Location(latitude=40.7580, longitude=-73.9855, address="Times Square"),
            shift_start=time(8, 0),
            shift_end=time(17, 0),
            burnout_score=0.5,
            performance_rating=0.8,
            current_load=0,
            is_available=True
        ),
        DeliveryPerson(
            id="driver_003",
            name="Carol Davis",
            experience_level=9,
            max_capacity=220,
            current_location=Location(latitude=40.7489, longitude=-73.9680, address="Grand Central"),
            shift_start=time(9, 0),
            shift_end=time(18, 0),
            burnout_score=0.1,
            performance_rating=0.95,
            current_load=0,
            is_available=True
        ),
    ]
    
    # Create sample delivery jobs
    jobs = [
        DeliveryJob(
            id="job_001",
            packages=50,
            destination=Location(latitude=40.7589, longitude=-73.9851, address="Central Park West"),
            property_type=PropertyType.APARTMENT,
            route_distance=5.2,
            estimated_time=45,
            route_difficulty=0.7,
            priority=4
        ),
        DeliveryJob(
            id="job_002",
            packages=30,
            destination=Location(latitude=40.7505, longitude=-73.9934, address="West End Avenue"),
            property_type=PropertyType.HOUSE,
            route_distance=3.1,
            estimated_time=30,
            route_difficulty=0.3,
            priority=3
        ),
        DeliveryJob(
            id="job_003",
            packages=80,
            destination=Location(latitude=40.7282, longitude=-74.0776, address="Hudson Street"),
            property_type=PropertyType.BUSINESS,
            route_distance=8.5,
            estimated_time=60,
            route_difficulty=0.8,
            priority=5
        ),
    ]
    
    print("📦 Sample Jobs:")
    for job in jobs:
        print(f"  - {job.id}: {job.packages} packages, difficulty={job.route_difficulty}, priority={job.priority}")
    
    print("\n🚚 Available Drivers:")
    for person in persons:
        print(f"  - {person.name}: exp={person.experience_level}/10, capacity={person.max_capacity}, burnout={person.burnout_score}")
    
    # Create algorithm instance
    algorithm = FairDispatchAlgorithm()
    
    print("\n⚙️  Calculating optimal assignments...")
    
    # Calculate assignments
    assignments, unassigned, computation_time = algorithm.assign_jobs(
        jobs=jobs,
        persons=persons,
        weather=None,
        fairness_metrics_map=None,
        use_hungarian=False
    )
    
    print(f"\n✅ Assignments calculated in {computation_time:.2f}ms\n")
    
    # Display results
    print("📊 ASSIGNMENT RESULTS:")
    print("=" * 80)
    
    for assignment in assignments:
        # Find job and person details
        job = next(j for j in jobs if j.id == assignment.job_id)
        person = next(p for p in persons if p.id == assignment.person_id)
        
        print(f"\n🎯 {job.id} → {person.name}")
        print(f"   Match Score: {assignment.score:.2%}")
        print(f"   Primary Reason: {assignment.explanation.primary_reason}")
        
        print(f"\n   Score Breakdown:")
        sb = assignment.score_breakdown
        print(f"     • Capacity:    {sb.capacity_score:.2f} (weight: {sb.weights['capacity']:.0%})")
        print(f"     • Distance:    {sb.distance_score:.2f} (weight: {sb.weights['distance']:.0%})")
        print(f"     • Experience:  {sb.experience_score:.2f} (weight: {sb.weights['experience']:.0%})")
        print(f"     • Fairness:    {sb.fairness_score:.2f} (weight: {sb.weights['fairness']:.0%})")
        print(f"     • Burnout:     {sb.burnout_score:.2f} (weight: {sb.weights['burnout']:.0%})")
        
        if assignment.explanation.contributing_factors:
            print(f"\n   Contributing Factors:")
            for factor in assignment.explanation.contributing_factors[:3]:
                print(f"     • {factor}")
        
        print(f"\n   Driver Benefit: {assignment.explanation.driver_benefit}")
        print("-" * 80)
    
    if unassigned:
        print(f"\n⚠️  Unassigned Jobs: {', '.join(unassigned)}")
    
    print(f"\n🎉 Assignment complete! All drivers have been assigned fairly.\n")


if __name__ == "__main__":
    main()
