-- Fair Dispatch System Database Schema
-- PostgreSQL 15+

-- Drop existing tables if needed (for clean setup)
DROP TABLE IF EXISTS assignments CASCADE;
DROP TABLE IF EXISTS workload_history CASCADE;
DROP TABLE IF EXISTS fairness_metrics CASCADE;
DROP TABLE IF EXISTS weather_conditions CASCADE;
DROP TABLE IF EXISTS delivery_jobs CASCADE;
DROP TABLE IF EXISTS delivery_persons CASCADE;

-- ============================================================================
-- Delivery Persons (Drivers)
-- ============================================================================
CREATE TABLE delivery_persons (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    experience_level INT NOT NULL CHECK (experience_level BETWEEN 1 AND 10),
    max_capacity INT NOT NULL CHECK (max_capacity > 0),
    
    -- Current location
    current_lat DECIMAL(10, 8) NOT NULL,
    current_lon DECIMAL(11, 8) NOT NULL,
    current_address TEXT,
    
    -- Shift information
    shift_start TIME NOT NULL,
    shift_end TIME NOT NULL,
    
    -- Performance metrics
    burnout_score DECIMAL(3, 2) DEFAULT 0.0 CHECK (burnout_score BETWEEN 0 AND 1),
    performance_rating DECIMAL(3, 2) DEFAULT 0.8 CHECK (performance_rating BETWEEN 0 AND 1),
    current_load INT DEFAULT 0 CHECK (current_load >= 0),
    
    -- Status
    is_available BOOLEAN DEFAULT TRUE,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_delivery_persons_available ON delivery_persons(is_available);
CREATE INDEX idx_delivery_persons_experience ON delivery_persons(experience_level);

-- ============================================================================
-- Delivery Jobs
-- ============================================================================
CREATE TABLE delivery_jobs (
    id VARCHAR(50) PRIMARY KEY,
    packages INT NOT NULL CHECK (packages > 0),
    
    -- Destination
    dest_lat DECIMAL(10, 8) NOT NULL,
    dest_lon DECIMAL(11, 8) NOT NULL,
    dest_address TEXT NOT NULL,
    
    -- Job details
    property_type VARCHAR(20) DEFAULT 'house' CHECK (property_type IN ('house', 'apartment', 'business')),
    route_distance DECIMAL(10, 2) NOT NULL CHECK (route_distance > 0),
    estimated_time INT NOT NULL CHECK (estimated_time > 0),
    route_difficulty DECIMAL(3, 2) DEFAULT 0.5 CHECK (route_difficulty BETWEEN 0 AND 1),
    priority INT DEFAULT 3 CHECK (priority BETWEEN 1 AND 5),
    
    -- Time window
    time_window_start TIMESTAMP,
    time_window_end TIMESTAMP,
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'assigned', 'in_progress', 'completed', 'cancelled')),
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_delivery_jobs_status ON delivery_jobs(status);
CREATE INDEX idx_delivery_jobs_priority ON delivery_jobs(priority DESC);
CREATE INDEX idx_delivery_jobs_time_window ON delivery_jobs(time_window_start);

-- ============================================================================
-- Assignments
-- ============================================================================
CREATE TABLE assignments (
    id SERIAL PRIMARY KEY,
    job_id VARCHAR(50) NOT NULL REFERENCES delivery_jobs(id) ON DELETE CASCADE,
    person_id VARCHAR(50) NOT NULL REFERENCES delivery_persons(id) ON DELETE CASCADE,
    
    -- Scoring
    score DECIMAL(5, 4) NOT NULL CHECK (score BETWEEN 0 AND 1),
    score_breakdown JSONB NOT NULL,
    explanation JSONB NOT NULL,
    
    -- Status
    status VARCHAR(20) DEFAULT 'assigned' CHECK (status IN ('assigned', 'in_progress', 'completed', 'contested')),
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    
    -- Contest information
    contested BOOLEAN DEFAULT FALSE,
    contest_reason TEXT,
    contest_at TIMESTAMP,
    
    UNIQUE(job_id)
);

CREATE INDEX idx_assignments_person ON assignments(person_id);
CREATE INDEX idx_assignments_job ON assignments(job_id);
CREATE INDEX idx_assignments_assigned_at ON assignments(assigned_at);
CREATE INDEX idx_assignments_status ON assignments(status);

-- ============================================================================
-- Workload History
-- ============================================================================
CREATE TABLE workload_history (
    id SERIAL PRIMARY KEY,
    person_id VARCHAR(50) NOT NULL REFERENCES delivery_persons(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    
    -- Daily statistics
    deliveries_count INT NOT NULL DEFAULT 0,
    total_packages INT NOT NULL DEFAULT 0,
    total_distance DECIMAL(10, 2) NOT NULL DEFAULT 0,
    average_difficulty DECIMAL(3, 2) NOT NULL DEFAULT 0,
    hours_worked DECIMAL(5, 2) NOT NULL DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(person_id, date)
);

CREATE INDEX idx_workload_history_person ON workload_history(person_id);
CREATE INDEX idx_workload_history_date ON workload_history(date DESC);

-- ============================================================================
-- Fairness Metrics (Daily snapshots)
-- ============================================================================
CREATE TABLE fairness_metrics (
    id SERIAL PRIMARY KEY,
    person_id VARCHAR(50) NOT NULL REFERENCES delivery_persons(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    
    -- Metrics
    deliveries_count INT NOT NULL,
    team_avg_deliveries DECIMAL(10, 2) NOT NULL,
    deviation_from_average DECIMAL(5, 4) NOT NULL,
    fairness_score DECIMAL(3, 2) NOT NULL CHECK (fairness_score BETWEEN 0 AND 1),
    
    -- Difficulty metrics
    avg_difficulty DECIMAL(3, 2) NOT NULL,
    team_avg_difficulty DECIMAL(3, 2) NOT NULL,
    
    -- Modes
    needs_recovery BOOLEAN DEFAULT FALSE,
    needs_catchup BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(person_id, date)
);

CREATE INDEX idx_fairness_metrics_person ON fairness_metrics(person_id);
CREATE INDEX idx_fairness_metrics_date ON fairness_metrics(date DESC);

-- ============================================================================
-- Weather Conditions (Cache)
-- ============================================================================
CREATE TABLE weather_conditions (
    id SERIAL PRIMARY KEY,
    location_key VARCHAR(100) NOT NULL,
    
    -- Weather data
    condition VARCHAR(20) NOT NULL,
    temperature DECIMAL(5, 2) NOT NULL,
    wind_speed DECIMAL(5, 2) NOT NULL DEFAULT 0,
    precipitation_chance DECIMAL(3, 2) NOT NULL DEFAULT 0,
    visibility DECIMAL(5, 2) NOT NULL DEFAULT 10,
    
    -- Timestamps
    weather_timestamp TIMESTAMP NOT NULL,
    cached_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(location_key)
);

CREATE INDEX idx_weather_conditions_location ON weather_conditions(location_key);
CREATE INDEX idx_weather_conditions_timestamp ON weather_conditions(weather_timestamp DESC);

-- ============================================================================
-- Triggers for updated_at timestamps
-- ============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_delivery_persons_updated_at 
    BEFORE UPDATE ON delivery_persons
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_delivery_jobs_updated_at 
    BEFORE UPDATE ON delivery_jobs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- Sample seed data for testing
-- ============================================================================

-- Insert sample delivery persons
INSERT INTO delivery_persons (id, name, experience_level, max_capacity, current_lat, current_lon, current_address, shift_start, shift_end, burnout_score, performance_rating)
VALUES
    ('driver_001', 'Alice Johnson', 8, 200, 40.7128, -74.0060, '123 Main St, New York, NY', '08:00', '17:00', 0.2, 0.9),
    ('driver_002', 'Bob Smith', 5, 180, 40.7580, -73.9855, '456 Park Ave, New York, NY', '08:00', '17:00', 0.5, 0.8),
    ('driver_003', 'Carol Davis', 9, 220, 40.7489, -73.9680, '789 Broadway, New York, NY', '09:00', '18:00', 0.1, 0.95),
    ('driver_004', 'David Wilson', 3, 150, 40.7614, -73.9776, '321 5th Ave, New York, NY', '08:00', '17:00', 0.7, 0.7);

-- Insert sample delivery jobs
INSERT INTO delivery_jobs (id, packages, dest_lat, dest_lon, dest_address, property_type, route_distance, estimated_time, route_difficulty, priority)
VALUES
    ('job_001', 50, 40.7589, -73.9851, '100 Central Park West, NY', 'apartment', 5.2, 45, 0.7, 4),
    ('job_002', 30, 40.7505, -73.9934, '200 West End Ave, NY', 'house', 3.1, 30, 0.3, 3),
    ('job_003', 80, 40.7282, -74.0776, '300 Hudson St, NY', 'business', 8.5, 60, 0.8, 5),
    ('job_004', 25, 40.7614, -73.9776, '400 Madison Ave, NY', 'house', 2.0, 25, 0.2, 2);

-- Insert sample workload history
INSERT INTO workload_history (person_id, date, deliveries_count, total_packages, total_distance, average_difficulty, hours_worked)
VALUES
    ('driver_001', CURRENT_DATE - INTERVAL '1 day', 12, 450, 45.5, 0.6, 8.0),
    ('driver_002', CURRENT_DATE - INTERVAL '1 day', 10, 380, 38.2, 0.5, 7.5),
    ('driver_003', CURRENT_DATE - INTERVAL '1 day', 15, 600, 55.0, 0.7, 9.0),
    ('driver_004', CURRENT_DATE - INTERVAL '1 day', 8, 280, 32.0, 0.4, 7.0);

COMMENT ON TABLE delivery_persons IS 'Delivery drivers with their profiles and current status';
COMMENT ON TABLE delivery_jobs IS 'Delivery jobs/routes to be assigned';
COMMENT ON TABLE assignments IS 'Assignment of jobs to drivers with scoring and explanations';
COMMENT ON TABLE workload_history IS 'Historical workload tracking for fairness calculations';
COMMENT ON TABLE fairness_metrics IS 'Daily fairness metrics snapshots for each driver';
COMMENT ON TABLE weather_conditions IS 'Cached weather data for delivery locations';
