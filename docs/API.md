# API Reference

## Base URL

```
http://localhost:8000
```

## Authentication

Currently no authentication required for development. Production deployments should implement JWT or API key authentication.

## Assignment Endpoints

### Calculate Assignments

Calculate optimal assignments for given jobs and drivers.

**Endpoint**: `POST /api/v1/assignments/calculate`

**Request Body**:
```json
{
  "jobs": [
    {
      "id": "job_001",
      "packages": 50,
      "destination": {
        "latitude": 40.7589,
        "longitude": -73.9851,
        "address": "100 Central Park West, NY"
      },
      "property_type": "apartment",
      "route_distance": 5.2,
      "estimated_time": 45,
      "route_difficulty": 0.7,
      "priority": 4
    }
  ],
  "persons": [
    {
      "id": "driver_001",
      "name": "Alice Johnson",
      "experience_level": 8,
      "max_capacity": 200,
      "current_location": {
        "latitude": 40.7128,
        "longitude": -74.0060
      },
      "shift_start": "08:00:00",
      "shift_end": "17:00:00",
      "burnout_score": 0.2,
      "performance_rating": 0.9,
      "current_load": 0,
      "is_available": true
    }
  ],
  "use_hungarian": false,
  "fairness_weight_boost": 1.0
}
```

**Response**:
```json
{
  "assignments": [
    {
      "job_id": "job_001",
      "person_id": "driver_001",
      "score": 0.87,
      "score_breakdown": {
        "capacity_score": 0.85,
        "distance_score": 0.92,
        "experience_score": 0.95,
        "fairness_score": 0.80,
        "burnout_score": 0.90,
        "efficiency_score": 0.90,
        "weather_score": 0.85,
        "property_fit_score": 0.90,
        "total_score": 0.87,
        "weights": {...}
      },
      "explanation": {
        "primary_reason": "Alice is closest to the delivery location",
        "contributing_factors": [
          "Located nearby, minimizing travel time",
          "Has appropriate experience for route difficulty"
        ],
        "fairness_context": "Alice's workload is balanced with team averages",
        "alternatives_considered": [...],
        "driver_benefit": "Short travel distance maximizes efficiency",
        "team_impact": "Maintains fair distribution"
      },
      "status": "assigned",
      "assigned_at": "2024-02-04T10:30:00Z"
    }
  ],
  "unassigned_jobs": [],
  "computation_time_ms": 45.2,
  "fairness_summary": {
    "gini_coefficient": 0.25,
    "std_deviation": 3.2,
    "drivers_in_recovery": 1,
    "drivers_in_catchup": 0
  }
}
```

### Batch Assign

Assign all pending jobs from database.

**Endpoint**: `POST /api/v1/assignments/batch`

**Request Body**:
```json
{
  "include_weather": true,
  "use_hungarian": false
}
```

**Response**: Same as Calculate Assignments

### Get Fairness Metrics

Get team-wide fairness metrics.

**Endpoint**: `GET /api/v1/metrics/fairness`

**Response**:
```json
{
  "report": {
    "date": "2024-02-04T10:30:00Z",
    "total_drivers": 10,
    "total_jobs": 85,
    "gini_coefficient": 0.25,
    "std_deviation": 3.2,
    "fairness_metrics": [...],
    "drivers_in_recovery": ["Alice"],
    "drivers_in_catchup": []
  },
  "alerts": [
    "✅ Fair workload distribution maintained"
  ],
  "recommendations": [
    "Current fairness strategy is working well"
  ]
}
```

### Get Driver Workload

Get workload history for a driver.

**Endpoint**: `GET /api/v1/person/{person_id}/workload?days=7`

**Response**:
```json
{
  "person_id": "driver_001",
  "person_name": "Alice Johnson",
  "workload_history": [
    {
      "person_id": "driver_001",
      "date": "2024-02-04",
      "deliveries_count": 12,
      "total_packages": 450,
      "total_distance": 45.5,
      "average_difficulty": 0.6,
      "hours_worked": 8.0
    }
  ],
  "summary": {
    "driver_id": "driver_001",
    "driver_name": "Alice Johnson",
    "deliveries_today": 12,
    "fairness_score": 0.85,
    ...
  }
}
```

## Transparency Endpoints

### Get Driver Explanation

Get detailed explanation for a driver's assignment.

**Endpoint**: `GET /api/v1/transparency/driver/{driver_id}/explanation?assignment_id=job_001`

**Response**:
```json
{
  "driver_id": "driver_001",
  "assignment_id": "job_001",
  "summary": "You were assigned this delivery with a match score of 87%...",
  "why_you": "You were chosen because you are closest to the delivery location...",
  "fairness_standing": {
    "your_deliveries_today": 12,
    "team_average_today": 10,
    "fairness_score": 0.85,
    "status": "Balanced - Fair workload distribution"
  },
  "score_breakdown": [...],
  "alternatives_explanation": [...],
  "can_contest": true,
  "contest_deadline": "2024-02-04T12:30:00Z"
}
```

### Get Fairness Score

Get driver's fairness score.

**Endpoint**: `GET /api/v1/transparency/driver/{driver_id}/fairness-score`

**Response**:
```json
{
  "driver_id": "driver_001",
  "driver_name": "Alice Johnson",
  "fairness_score": 0.85,
  "deliveries_today": 12,
  "team_average_today": 10,
  "deviation_from_average": 0.20,
  "status": "Above Average - May get easier assignments soon",
  "needs_recovery": false,
  "needs_catchup": false,
  "difficulty_comparison": {
    "your_average": 0.65,
    "team_average": 0.50
  }
}
```

### Contest Assignment

Allow driver to contest an assignment.

**Endpoint**: `POST /api/v1/transparency/driver/{driver_id}/contest-assignment`

**Request Body**:
```json
{
  "assignment_id": "job_001",
  "driver_id": "driver_001",
  "reason": "This is my 4th difficult apartment delivery today while others are doing houses"
}
```

**Response**:
```json
{
  "accepted": true,
  "message": "After reviewing your contest, we found that this assignment may not have been optimal...",
  "review_details": {
    "assignment_id": "job_001",
    "review_outcome": "VALID_CONCERN",
    "recommended_action": "REASSIGN"
  }
}
```

### Fairness Dashboard

Get team fairness dashboard.

**Endpoint**: `GET /api/v1/transparency/team/fairness-dashboard`

**Response**:
```json
{
  "report": {...},
  "alerts": [
    "✅ Fair workload distribution maintained"
  ],
  "recommendations": [
    "Current fairness strategy is working well"
  ]
}
```

## Health & Info Endpoints

### Root

**Endpoint**: `GET /`

**Response**: Service information and available endpoints

### Health Check

**Endpoint**: `GET /health`

**Response**:
```json
{
  "status": "healthy",
  "services": {
    "api": "up",
    "database": "up",
    "cache": "up",
    "weather": "up"
  }
}
```

## Error Responses

### 400 Bad Request

```json
{
  "detail": "Invalid request parameters"
}
```

### 404 Not Found

```json
{
  "detail": "Driver not found"
}
```

### 500 Internal Server Error

```json
{
  "detail": "Assignment calculation failed: <error message>"
}
```

## Rate Limiting

No rate limiting currently implemented. Production should implement:
- 100 requests/minute per IP
- 1000 requests/hour per API key

## Webhooks (Future)

Planned webhook support for:
- Assignment created
- Assignment completed
- Fairness alert triggered
- Driver contest filed
