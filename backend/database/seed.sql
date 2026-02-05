-- Additional sample data (idempotent)

-- Bulk drivers
INSERT INTO delivery_persons (
    id, name, experience_level, max_capacity, current_lat, current_lon,
    current_address, shift_start, shift_end, burnout_score, performance_rating,
    current_load, is_available
)
SELECT
    FORMAT('driver_%s', LPAD(gs::text, 3, '0')),
    FORMAT('Driver %s', LPAD(gs::text, 2, '0')),
    (1 + (random() * 9))::int,
    (120 + (random() * 140))::int,
    40.70 + random() * 0.12,
    -74.02 + random() * 0.12,
    FORMAT('%s Main St, New York, NY', 100 + gs),
    '08:00',
    '17:00',
    ROUND((random() * 0.9)::numeric, 2),
    ROUND((0.6 + random() * 0.35)::numeric, 2),
    (random() * 25)::int,
    CASE WHEN random() < 0.8 THEN TRUE ELSE FALSE END
FROM generate_series(5, 34) AS gs
ON CONFLICT (id) DO NOTHING;

-- Bulk jobs
INSERT INTO delivery_jobs (
    id, packages, dest_lat, dest_lon, dest_address,
    property_type, route_distance, estimated_time, route_difficulty, priority
)
SELECT
    FORMAT('job_%s', LPAD(gs::text, 3, '0')),
    (5 + (random() * 80))::int,
    40.70 + random() * 0.12,
    -74.02 + random() * 0.12,
    FORMAT('%s Market St, New York, NY', 200 + gs),
    (ARRAY['house','apartment','business'])[1 + (random() * 2)::int],
    ROUND((1.5 + random() * 12)::numeric, 2),
    (20 + (random() * 70))::int,
    ROUND((0.1 + random() * 0.8)::numeric, 2),
    (1 + (random() * 4))::int
FROM generate_series(5, 140) AS gs
ON CONFLICT (id) DO NOTHING;

-- Workload history for last 7 days per driver
INSERT INTO workload_history (
    person_id, date, deliveries_count, total_packages, total_distance, average_difficulty, hours_worked
)
SELECT
    dp.id,
    CURRENT_DATE - day_offset,
    (4 + (random() * 16))::int,
    (200 + (random() * 600))::int,
    ROUND((20 + random() * 60)::numeric, 2),
    ROUND((0.2 + random() * 0.6)::numeric, 2),
    ROUND((4 + random() * 6)::numeric, 2)
FROM delivery_persons dp
CROSS JOIN generate_series(0, 6) AS day_offset
ON CONFLICT (person_id, date) DO NOTHING;

-- Fairness metrics snapshots
INSERT INTO fairness_metrics (
    person_id, date, deliveries_count, team_avg_deliveries, deviation_from_average, fairness_score,
    avg_difficulty, team_avg_difficulty, needs_recovery, needs_catchup
)
SELECT
    dp.id,
    CURRENT_DATE - day_offset,
    deliveries_count,
    10.0,
    ROUND(((deliveries_count - 10.0) / 10.0)::numeric, 4),
    ROUND((1.0 - LEAST(0.9, ABS((deliveries_count - 10.0) / 10.0)))::numeric, 2),
    ROUND((0.2 + random() * 0.6)::numeric, 2),
    0.5,
    CASE WHEN deliveries_count > 12 THEN TRUE ELSE FALSE END,
    CASE WHEN deliveries_count < 8 THEN TRUE ELSE FALSE END
FROM (
    SELECT dp.id, day_offset, (4 + (random() * 16))::int AS deliveries_count
    FROM delivery_persons dp
    CROSS JOIN generate_series(0, 6) AS day_offset
) AS metrics
ON CONFLICT (person_id, date) DO NOTHING;
