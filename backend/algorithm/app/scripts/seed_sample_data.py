"""Seed sample data for Fair Dispatch database."""

from __future__ import annotations

import os
import random
from datetime import datetime, timedelta, time

import psycopg2


def main() -> None:
    database_url = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/fair_dispatch")
    random.seed(42)

    conn = psycopg2.connect(database_url)
    conn.autocommit = True
    cur = conn.cursor()

    drivers = []
    for i in range(1, 31):
        driver_id = f"driver_{i:03d}"
        name = f"Driver {i:02d}"
        exp = random.randint(1, 10)
        max_capacity = random.choice([120, 150, 180, 200, 240])
        lat = 40.70 + random.random() * 0.1
        lon = -74.02 + random.random() * 0.1
        address = f"{100 + i} Main St, New York, NY"
        burnout = round(random.uniform(0.05, 0.85), 2)
        performance = round(random.uniform(0.6, 0.98), 2)
        shift_start = time(8, 0)
        shift_end = time(17, 0)
        current_load = random.randint(0, 25)
        is_available = random.choice([True, True, True, False])
        drivers.append((
            driver_id,
            name,
            exp,
            max_capacity,
            lat,
            lon,
            address,
            shift_start,
            shift_end,
            burnout,
            performance,
            current_load,
            is_available,
        ))

    cur.execute("DELETE FROM delivery_persons")
    cur.executemany(
        """
        INSERT INTO delivery_persons
        (id, name, experience_level, max_capacity, current_lat, current_lon, current_address,
         shift_start, shift_end, burnout_score, performance_rating, current_load, is_available)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """,
        drivers,
    )

    jobs = []
    for i in range(1, 101):
        job_id = f"job_{i:03d}"
        packages = random.randint(5, 80)
        dest_lat = 40.70 + random.random() * 0.1
        dest_lon = -74.02 + random.random() * 0.1
        dest_address = f"{200 + i} Market St, New York, NY"
        property_type = random.choice(["house", "apartment", "business"])
        route_distance = round(random.uniform(1.5, 12.0), 2)
        estimated_time = random.randint(20, 90)
        route_difficulty = round(random.uniform(0.1, 0.9), 2)
        priority = random.randint(1, 5)
        jobs.append((
            job_id,
            packages,
            dest_lat,
            dest_lon,
            dest_address,
            property_type,
            route_distance,
            estimated_time,
            route_difficulty,
            priority,
        ))

    cur.execute("DELETE FROM delivery_jobs")
    cur.executemany(
        """
        INSERT INTO delivery_jobs
        (id, packages, dest_lat, dest_lon, dest_address, property_type, route_distance,
         estimated_time, route_difficulty, priority)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """,
        jobs,
    )

    cur.execute("DELETE FROM workload_history")
    cur.execute("DELETE FROM fairness_metrics")

    today = datetime.utcnow().date()
    workload_rows = []
    fairness_rows = []

    for driver in drivers:
        person_id = driver[0]
        for day_offset in range(7):
            date = today - timedelta(days=day_offset)
            deliveries = random.randint(4, 18)
            total_packages = deliveries * random.randint(10, 35)
            total_distance = round(deliveries * random.uniform(2.0, 6.5), 2)
            avg_difficulty = round(random.uniform(0.2, 0.8), 2)
            hours_worked = round(random.uniform(4.0, 10.0), 2)
            workload_rows.append(
                (person_id, date, deliveries, total_packages, total_distance, avg_difficulty, hours_worked)
            )

            team_avg = 10.0
            deviation = round((deliveries - team_avg) / team_avg, 4)
            fairness_score = max(0.1, min(0.98, 1.0 - abs(deviation)))
            team_avg_difficulty = 0.5
            needs_recovery = deviation > 0.2
            needs_catchup = deviation < -0.2
            fairness_rows.append(
                (
                    person_id,
                    date,
                    deliveries,
                    team_avg,
                    deviation,
                    fairness_score,
                    avg_difficulty,
                    team_avg_difficulty,
                    needs_recovery,
                    needs_catchup,
                )
            )

    cur.executemany(
        """
        INSERT INTO workload_history
        (person_id, date, deliveries_count, total_packages, total_distance, average_difficulty, hours_worked)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        """,
        workload_rows,
    )

    cur.executemany(
        """
        INSERT INTO fairness_metrics
        (person_id, date, deliveries_count, team_avg_deliveries, deviation_from_average, fairness_score,
         avg_difficulty, team_avg_difficulty, needs_recovery, needs_catchup)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """,
        fairness_rows,
    )

    cur.close()
    conn.close()
    print("✅ Sample data seeded successfully.")


if __name__ == "__main__":
    main()
