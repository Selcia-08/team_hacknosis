# Mock Data - Database Export JSON Files

This directory contains representative JSON exports from the Fair Dispatch System's PostgreSQL database. These files provide sample data for testing, development, and demonstration purposes without requiring a live database connection.

## Overview

The JSON files mirror the structure of the backend database and can be used to:
- Test the Flutter dashboard with realistic data
- Demonstrate the system functionality without backend setup
- Develop frontend features independently
- Provide examples for API integration

## Files

### 1. `drivers.json`
**Description**: Delivery drivers/personnel with their profiles and current status

**Schema**:
```json
{
  "id": "string (driver_001)",
  "name": "string",
  "experience_level": "integer (1-10)",
  "max_capacity": "integer (packages)",
  "current_location": {
    "latitude": "float",
    "longitude": "float",
    "address": "string"
  },
  "shift_start": "time (HH:MM:SS)",
  "shift_end": "time (HH:MM:SS)",
  "burnout_score": "float (0.0-1.0, 0=fresh, 1=burned out)",
  "performance_rating": "float (0.0-1.0)",
  "current_load": "integer (current packages)",
  "is_available": "boolean"
}
```

**Data Points**: 10 drivers with varying experience levels, capacities, and burnout scores

**Use Cases**:
- Display driver list with status indicators
- Visualize driver locations on map
- Show capacity and availability metrics
- Calculate team statistics

---

### 2. `jobs.json`
**Description**: Delivery jobs/routes waiting to be assigned or in progress

**Schema**:
```json
{
  "id": "string (job_001)",
  "packages": "integer (number of packages)",
  "destination": {
    "latitude": "float",
    "longitude": "float",
    "address": "string"
  },
  "property_type": "enum (house|apartment|business)",
  "route_distance": "float (km)",
  "estimated_time": "integer (minutes)",
  "route_difficulty": "float (0.0-1.0, 0=easy, 1=hard)",
  "priority": "integer (1-5, 1=low, 5=urgent)",
  "time_window_start": "datetime (ISO 8601)",
  "time_window_end": "datetime (ISO 8601)",
  "special_requirements": "array of strings",
  "status": "enum (pending|assigned|in_progress|completed|cancelled)"
}
```

**Data Points**: 12 jobs with varied difficulty, priority, and property types

**Use Cases**:
- Display pending job queue
- Filter jobs by priority, property type, or status
- Show delivery locations on map
- Calculate route optimization

---

### 3. `assignments.json`
**Description**: Job-to-driver assignments with scoring and explainable AI reasoning

**Schema**:
```json
{
  "job_id": "string",
  "person_id": "string",
  "score": "float (0.0-1.0, overall match score)",
  "score_breakdown": {
    "capacity_score": "float (0.0-1.0)",
    "distance_score": "float (0.0-1.0)",
    "experience_score": "float (0.0-1.0)",
    "fairness_score": "float (0.0-1.0)",
    "burnout_score": "float (0.0-1.0)",
    "efficiency_score": "float (0.0-1.0)",
    "weather_score": "float (0.0-1.0)",
    "property_fit_score": "float (0.0-1.0)",
    "total_score": "float (weighted average)",
    "weights": "object (factor weights)"
  },
  "explanation": {
    "primary_reason": "string (main reason for assignment)",
    "contributing_factors": "array of strings",
    "fairness_context": "string (fairness explanation)",
    "alternatives_considered": "array of alternative assignments",
    "driver_benefit": "string",
    "team_impact": "string"
  },
  "status": "enum (assigned|in_progress|completed|contested)",
  "assigned_at": "datetime (ISO 8601)",
  "contested": "boolean",
  "contest_reason": "string or null"
}
```

**Data Points**: 5 assignments with detailed scoring and natural language explanations

**Use Cases**:
- Show assignment reasoning with explainable AI
- Display score breakdowns for transparency
- Compare alternative assignment options
- Visualize factor contributions with charts

---

### 4. `workload_metrics.json`
**Description**: Historical workload data for each driver over the past 7 days

**Schema**:
```json
{
  "person_id": "string",
  "date": "datetime (ISO 8601)",
  "deliveries_count": "integer",
  "total_packages": "integer",
  "total_distance": "float (km)",
  "average_difficulty": "float (0.0-1.0)",
  "hours_worked": "float"
}
```

**Data Points**: 70 entries (10 drivers × 7 days)

**Use Cases**:
- Display driver workload trends over time
- Create line charts for deliveries/packages per day
- Compare daily performance metrics
- Identify overworked or underutilized drivers

---

### 5. `fairness_metrics.json`
**Description**: Team-wide fairness report with per-driver metrics and system alerts

**Schema**:
```json
{
  "date": "datetime (ISO 8601)",
  "total_drivers": "integer",
  "total_jobs": "integer",
  "gini_coefficient": "float (0.0-1.0, <0.3 is good)",
  "std_deviation": "float",
  "drivers_in_recovery": "array of driver IDs",
  "drivers_in_catchup": "array of driver IDs",
  "fairness_metrics": [
    {
      "driver_id": "string",
      "driver_name": "string",
      "deliveries_today": "integer",
      "deliveries_this_week": "integer",
      "avg_weekly_deliveries": "float",
      "total_packages_today": "integer",
      "total_packages_week": "integer",
      "avg_difficulty_today": "float (0.0-1.0)",
      "avg_difficulty_week": "float (0.0-1.0)",
      "team_avg_deliveries": "float",
      "team_avg_difficulty": "float",
      "deviation_from_average": "float (-1.0 to 1.0)",
      "fairness_score": "float (0.0-1.0, 1=perfectly fair)",
      "needs_recovery": "boolean",
      "needs_catchup": "boolean"
    }
  ],
  "alerts": "array of strings (system alerts)",
  "recommendations": "array of strings (system recommendations)"
}
```

**Data Points**: Team summary + 10 driver fairness metrics + 3 alerts + 4 recommendations

**Use Cases**:
- Display team fairness dashboard
- Show Gini coefficient and inequality metrics
- Highlight drivers needing recovery or catch-up
- Display system alerts and recommendations
- Create fairness score distribution charts

---

## Data Relationships

```
drivers.json (10 drivers)
   ↓
   ├── assignments.json (5 assignments)
   │   └── jobs.json (links to job_id)
   │
   ├── workload_metrics.json (70 entries, 7 per driver)
   │
   └── fairness_metrics.json (contains per-driver metrics)
```

## Usage Examples

### Loading Data in Flutter

```dart
import 'dart:convert';
import 'package:flutter/services.dart' show rootBundle;

// Load drivers
Future<List<Driver>> loadDrivers() async {
  final String jsonString = await rootBundle.loadString('assets/mock_data/drivers.json');
  final List<dynamic> jsonList = json.decode(jsonString);
  return jsonList.map((json) => Driver.fromJson(json)).toList();
}

// Load jobs
Future<List<Job>> loadJobs() async {
  final String jsonString = await rootBundle.loadString('assets/mock_data/jobs.json');
  final List<dynamic> jsonList = json.decode(jsonString);
  return jsonList.map((json) => Job.fromJson(json)).toList();
}

// Load fairness metrics
Future<FairnessReport> loadFairnessMetrics() async {
  final String jsonString = await rootBundle.loadString('assets/mock_data/fairness_metrics.json');
  final Map<String, dynamic> json = json.decode(jsonString);
  return FairnessReport.fromJson(json);
}
```

### Loading Data in JavaScript/TypeScript

```javascript
// Using fetch API
async function loadDrivers() {
  const response = await fetch('/mock_data/drivers.json');
  const drivers = await response.json();
  return drivers;
}

// Using import (ES modules)
import drivers from './mock_data/drivers.json';
import jobs from './mock_data/jobs.json';
import fairnessMetrics from './mock_data/fairness_metrics.json';
```

### Loading Data in Python

```python
import json

# Load drivers
with open('mock_data/drivers.json', 'r') as f:
    drivers = json.load(f)

# Load jobs
with open('mock_data/jobs.json', 'r') as f:
    jobs = json.load(f)

# Load fairness metrics
with open('mock_data/fairness_metrics.json', 'r') as f:
    fairness_metrics = json.load(f)
```

## Data Generation

These JSON files were generated based on:
1. **Database Schema**: `/backend/database/schema.sql`
2. **Seed Data**: `/backend/database/seed.sql`
3. **Pydantic Models**: `/backend/algorithm/app/models/schemas.py`

The data represents realistic scenarios including:
- Diverse driver experience levels (1-10)
- Varied job difficulties and priorities
- Historical workload distribution
- Fair and unfair workload scenarios for testing

## Updating Data

To update or regenerate these files:

1. **Option 1: Manual Export from Database**
   ```bash
   # Connect to PostgreSQL
   psql -d fair_dispatch -U postgres
   
   # Export drivers
   COPY (SELECT row_to_json(t) FROM delivery_persons t) TO '/path/to/drivers.json';
   
   # Export jobs
   COPY (SELECT row_to_json(t) FROM delivery_jobs t WHERE status='pending') TO '/path/to/jobs.json';
   ```

2. **Option 2: Use Backend API**
   ```bash
   # Fetch from running backend
   curl http://localhost:8000/api/v1/drivers/available > drivers.json
   curl http://localhost:8000/api/v1/jobs/pending > jobs.json
   curl http://localhost:8000/api/v1/metrics/fairness > fairness_metrics.json
   ```

3. **Option 3: Generate Programmatically**
   Create a Python script using Pydantic models from `backend/algorithm/app/models/schemas.py`

## Validation

All JSON files conform to:
- **Pydantic Models**: Type-safe validation via backend models
- **JSON Schema**: Standard JSON format
- **API Compatibility**: Match backend API response structure

To validate:
```bash
# Using Python
python -m backend.algorithm.app.models.schemas validate_json mock_data/drivers.json

# Using jsonschema (if you have schemas)
jsonschema -i mock_data/drivers.json drivers.schema.json
```

## Key Metrics in Data

### Driver Distribution
- **Experience**: 2 beginners (≤3), 4 intermediate (4-7), 4 experts (8-10)
- **Capacity**: Range 130-250 packages
- **Burnout**: 40% low (≤0.3), 40% moderate (0.4-0.6), 20% high (≥0.7)
- **Availability**: 90% available (9/10)

### Job Distribution
- **Priority**: 2 low (1-2), 5 medium (3), 5 high (4-5)
- **Property Type**: 4 house, 4 apartment, 4 business
- **Difficulty**: Range 0.15-0.85

### Fairness Metrics
- **Gini Coefficient**: 0.24 (excellent, target <0.3)
- **Recovery Needed**: 1 driver (10%)
- **Catch-up Needed**: 5 drivers (50%)
- **Perfectly Fair**: 1 driver (10%)

## Integration with Backend

While these JSON files can be used independently, they're designed to complement the live backend:

**JSON Mode** (Offline/Demo):
```dart
// Use JSON files for demo or offline mode
final drivers = await loadFromJson('mock_data/drivers.json');
```

**API Mode** (Production):
```dart
// Use live backend API
final drivers = await apiService.getDrivers();
```

**Hybrid Mode** (Recommended):
```dart
// Try API first, fallback to JSON if unavailable
try {
  final drivers = await apiService.getDrivers();
} catch (e) {
  print('Backend unavailable, using mock data');
  final drivers = await loadFromJson('mock_data/drivers.json');
}
```

## License

This data is part of the Fair Dispatch System and follows the same MIT License as the project.

## Support

For questions about data structure or usage:
- See [API Documentation](../docs/API.md)
- See [Backend Models](../backend/algorithm/app/models/schemas.py)
- Open an issue on GitHub

---

**Last Updated**: February 5, 2026  
**Data Version**: 1.0  
**Compatible with**: Fair Dispatch System v1.0+
