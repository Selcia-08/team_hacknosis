"""
Database service for the Fair Dispatch System.
Handles all database operations for PostgreSQL.
"""

from typing import List, Optional, Dict
from datetime import datetime, timedelta
import asyncpg
import os

from app.models.schemas import (
    DeliveryPerson,
    DeliveryJob,
    Assignment,
    WorkloadEntry,
    FairnessMetrics,
    Location,
    PropertyType,
    AssignmentStatus
)


class DatabaseService:
    """
    Service for database operations.
    Uses asyncpg for PostgreSQL async operations.
    """

    def __init__(self):
        """Initialize database service"""
        self.pool: Optional[asyncpg.Pool] = None
        self.database_url = os.getenv(
            'DATABASE_URL',
            'postgresql://postgres:postgres@localhost:5432/fair_dispatch'
        )

    async def connect(self):
        """Establish database connection pool"""
        try:
            self.pool = await asyncpg.create_pool(
                self.database_url,
                min_size=2,
                max_size=10,
                command_timeout=60
            )
            print("✅ Database connection established")
        except Exception as e:
            print(f"❌ Database connection failed: {e}")
            raise

    async def disconnect(self):
        """Close database connection pool"""
        if self.pool:
            await self.pool.close()
            print("Database connection closed")

    # ========================================================================
    # Delivery Persons
    # ========================================================================

    async def get_all_delivery_persons(self) -> List[DeliveryPerson]:
        """Get all delivery persons"""
        query = """
            SELECT id, name, experience_level, max_capacity, 
                   current_lat, current_lon, current_address,
                   shift_start, shift_end, burnout_score, 
                   performance_rating, current_load, is_available
            FROM delivery_persons
            WHERE is_available = true
        """
        
        async with self.pool.acquire() as conn:
            rows = await conn.fetch(query)
            
            return [
                DeliveryPerson(
                    id=str(row['id']),
                    name=row['name'],
                    experience_level=row['experience_level'],
                    max_capacity=row['max_capacity'],
                    current_location=Location(
                        latitude=row['current_lat'],
                        longitude=row['current_lon'],
                        address=row['current_address']
                    ),
                    shift_start=row['shift_start'],
                    shift_end=row['shift_end'],
                    burnout_score=float(row['burnout_score']),
                    performance_rating=float(row['performance_rating']),
                    current_load=row['current_load'],
                    is_available=row['is_available']
                )
                for row in rows
            ]

    async def get_delivery_person(self, person_id: str) -> Optional[DeliveryPerson]:
        """Get a specific delivery person"""
        query = """
            SELECT id, name, experience_level, max_capacity, 
                   current_lat, current_lon, current_address,
                   shift_start, shift_end, burnout_score, 
                   performance_rating, current_load, is_available
            FROM delivery_persons
            WHERE id = $1
        """
        
        async with self.pool.acquire() as conn:
            row = await conn.fetchrow(query, person_id)
            
            if not row:
                return None
            
            return DeliveryPerson(
                id=str(row['id']),
                name=row['name'],
                experience_level=row['experience_level'],
                max_capacity=row['max_capacity'],
                current_location=Location(
                    latitude=row['current_lat'],
                    longitude=row['current_lon'],
                    address=row['current_address']
                ),
                shift_start=row['shift_start'],
                shift_end=row['shift_end'],
                burnout_score=float(row['burnout_score']),
                performance_rating=float(row['performance_rating']),
                current_load=row['current_load'],
                is_available=row['is_available']
            )

    # ========================================================================
    # Delivery Jobs
    # ========================================================================

    async def get_pending_jobs(self) -> List[DeliveryJob]:
        """Get all pending delivery jobs"""
        query = """
            SELECT id, packages, dest_lat, dest_lon, dest_address,
                   property_type, route_distance, estimated_time,
                   route_difficulty, priority, time_window_start,
                   time_window_end, status
            FROM delivery_jobs
            WHERE status = 'pending'
            ORDER BY priority DESC, time_window_start ASC
        """
        
        async with self.pool.acquire() as conn:
            rows = await conn.fetch(query)
            
            return [
                DeliveryJob(
                    id=str(row['id']),
                    packages=row['packages'],
                    destination=Location(
                        latitude=row['dest_lat'],
                        longitude=row['dest_lon'],
                        address=row['dest_address']
                    ),
                    property_type=PropertyType(row['property_type']),
                    route_distance=float(row['route_distance']),
                    estimated_time=row['estimated_time'],
                    route_difficulty=float(row['route_difficulty']),
                    priority=row['priority'],
                    time_window_start=row['time_window_start'],
                    time_window_end=row['time_window_end'],
                    status=AssignmentStatus(row['status'])
                )
                for row in rows
            ]

    # ========================================================================
    # Assignments
    # ========================================================================

    async def save_assignment(self, assignment: Assignment) -> bool:
        """Save an assignment to database"""
        query = """
            INSERT INTO assignments 
            (job_id, person_id, score, score_breakdown, explanation, status, assigned_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            ON CONFLICT (job_id) 
            DO UPDATE SET 
                person_id = $2, 
                score = $3, 
                score_breakdown = $4,
                explanation = $5,
                status = $6,
                assigned_at = $7
        """
        
        async with self.pool.acquire() as conn:
            await conn.execute(
                query,
                assignment.job_id,
                assignment.person_id,
                assignment.score,
                assignment.score_breakdown.dict(),
                assignment.explanation.dict(),
                assignment.status.value,
                assignment.assigned_at
            )
            
            # Update job status
            await conn.execute(
                "UPDATE delivery_jobs SET status = $1 WHERE id = $2",
                'assigned',
                assignment.job_id
            )
            
            return True

    async def get_assignments_by_person(
        self, 
        person_id: str, 
        days: int = 1
    ) -> List[Assignment]:
        """Get assignments for a person"""
        query = """
            SELECT job_id, person_id, score, score_breakdown, 
                   explanation, status, assigned_at, contested, contest_reason
            FROM assignments
            WHERE person_id = $1 
            AND assigned_at >= $2
            ORDER BY assigned_at DESC
        """
        
        since_date = datetime.utcnow() - timedelta(days=days)
        
        async with self.pool.acquire() as conn:
            rows = await conn.fetch(query, person_id, since_date)
            
            # Note: This is simplified - full implementation would reconstruct objects
            return []  # Placeholder

    # ========================================================================
    # Workload History
    # ========================================================================

    async def get_workload_history(
        self, 
        person_id: str, 
        days: int = 7
    ) -> List[WorkloadEntry]:
        """Get workload history for a person"""
        query = """
            SELECT person_id, date, deliveries_count, total_packages,
                   total_distance, average_difficulty, hours_worked
            FROM workload_history
            WHERE person_id = $1 
            AND date >= $2
            ORDER BY date DESC
        """
        
        since_date = datetime.utcnow() - timedelta(days=days)
        
        async with self.pool.acquire() as conn:
            rows = await conn.fetch(query, person_id, since_date)
            
            return [
                WorkloadEntry(
                    person_id=str(row['person_id']),
                    date=row['date'],
                    deliveries_count=row['deliveries_count'],
                    total_packages=row['total_packages'],
                    total_distance=float(row['total_distance']),
                    average_difficulty=float(row['average_difficulty']),
                    hours_worked=float(row['hours_worked'])
                )
                for row in rows
            ]

    async def save_workload_entry(self, entry: WorkloadEntry) -> bool:
        """Save workload entry"""
        query = """
            INSERT INTO workload_history
            (person_id, date, deliveries_count, total_packages, 
             total_distance, average_difficulty, hours_worked)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            ON CONFLICT (person_id, date) 
            DO UPDATE SET 
                deliveries_count = $3,
                total_packages = $4,
                total_distance = $5,
                average_difficulty = $6,
                hours_worked = $7
        """
        
        async with self.pool.acquire() as conn:
            await conn.execute(
                query,
                entry.person_id,
                entry.date,
                entry.deliveries_count,
                entry.total_packages,
                entry.total_distance,
                entry.average_difficulty,
                entry.hours_worked
            )
            return True

    # ========================================================================
    # Fairness Metrics
    # ========================================================================

    async def calculate_fairness_metrics(
        self, 
        person_id: str
    ) -> Optional[FairnessMetrics]:
        """Calculate fairness metrics for a person"""
        query = """
            WITH today_stats AS (
                SELECT 
                    COUNT(*) as deliveries_today,
                    COALESCE(SUM(packages), 0) as packages_today,
                    COALESCE(AVG(route_difficulty), 0) as difficulty_today
                FROM assignments a
                JOIN delivery_jobs j ON a.job_id = j.id
                WHERE a.person_id = $1
                AND DATE(a.assigned_at) = CURRENT_DATE
            ),
            week_stats AS (
                SELECT 
                    COUNT(*) as deliveries_week,
                    COALESCE(SUM(packages), 0) as packages_week,
                    COALESCE(AVG(route_difficulty), 0) as difficulty_week
                FROM assignments a
                JOIN delivery_jobs j ON a.job_id = j.id
                WHERE a.person_id = $1
                AND a.assigned_at >= CURRENT_DATE - INTERVAL '7 days'
            ),
            team_stats AS (
                SELECT 
                    AVG(daily_count) as team_avg_deliveries,
                    AVG(daily_difficulty) as team_avg_difficulty
                FROM (
                    SELECT 
                        person_id,
                        COUNT(*) as daily_count,
                        AVG(route_difficulty) as daily_difficulty
                    FROM assignments a
                    JOIN delivery_jobs j ON a.job_id = j.id
                    WHERE DATE(a.assigned_at) = CURRENT_DATE
                    GROUP BY person_id
                ) daily
            )
            SELECT 
                t.deliveries_today,
                w.deliveries_week,
                t.packages_today,
                w.packages_week,
                t.difficulty_today,
                w.difficulty_week,
                tm.team_avg_deliveries,
                tm.team_avg_difficulty
            FROM today_stats t, week_stats w, team_stats tm
        """
        
        async with self.pool.acquire() as conn:
            row = await conn.fetchrow(query, person_id)
            person = await self.get_delivery_person(person_id)
            
            if not row or not person:
                return None
            
            # Calculate deviation from average
            deliveries_today = row['deliveries_today'] or 0
            team_avg = float(row['team_avg_deliveries'] or 0)
            deviation = (deliveries_today - team_avg) / max(team_avg, 1)
            
            # Calculate fairness score (inverse of absolute deviation)
            fairness_score = max(0, 1 - abs(deviation))
            
            # Determine modes
            needs_recovery = (
                deliveries_today > team_avg * 1.3 or
                float(row['difficulty_today'] or 0) > float(row['team_avg_difficulty'] or 0) * 1.5
            )
            needs_catchup = deliveries_today < team_avg * 0.7
            
            return FairnessMetrics(
                driver_id=person_id,
                driver_name=person.name,
                deliveries_today=deliveries_today,
                deliveries_this_week=row['deliveries_week'] or 0,
                avg_weekly_deliveries=float(row['deliveries_week'] or 0) / 7.0,
                total_packages_today=row['packages_today'] or 0,
                total_packages_week=row['packages_week'] or 0,
                avg_difficulty_today=float(row['difficulty_today'] or 0),
                avg_difficulty_week=float(row['difficulty_week'] or 0),
                team_avg_deliveries=team_avg,
                team_avg_difficulty=float(row['team_avg_difficulty'] or 0),
                deviation_from_average=deviation,
                fairness_score=fairness_score,
                needs_recovery=needs_recovery,
                needs_catchup=needs_catchup
            )
