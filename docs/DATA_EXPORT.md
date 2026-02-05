# Database Data Export to JSON

This document explains how database data was exported to JSON format for the Fair Dispatch System, enabling offline development, testing, and demonstration.

## Overview

The JSON export process transforms PostgreSQL database tables into structured JSON files that maintain all relationships and data integrity while being easily consumable by the Flutter frontend and other applications.

## Export Process

### Method 1: Direct Database Export (PostgreSQL)

Connect to the database and export data using JSON aggregation:

```bash
# Connect to database
psql -d fair_dispatch -U postgres

# Export drivers
COPY (
  SELECT json_agg(row_to_json(t))
  FROM (
    SELECT 
      id,
      name,
      experience_level,
      max_capacity,
      json_build_object(
        'latitude', current_lat,
        'longitude', current_lon,
        'address', current_address
      ) as current_location,
      shift_start::text as shift_start,
      shift_end::text as shift_end,
      burnout_score,
      performance_rating,
      current_load,
      is_available
    FROM delivery_persons
    WHERE is_available = TRUE
    ORDER BY id
  ) t
) TO '/path/to/drivers.json';

# Export jobs
COPY (
  SELECT json_agg(row_to_json(t))
  FROM (
    SELECT 
      id,
      packages,
      json_build_object(
        'latitude', dest_lat,
        'longitude', dest_lon,
        'address', dest_address
      ) as destination,
      property_type,
      route_distance,
      estimated_time,
      route_difficulty,
      priority,
      time_window_start,
      time_window_end,
      COALESCE(
        ARRAY[]::text[], 
        ARRAY[]::text[]
      ) as special_requirements,
      status
    FROM delivery_jobs
    WHERE status IN ('pending', 'assigned')
    ORDER BY priority DESC, id
  ) t
) TO '/path/to/jobs.json';

# Export workload history
COPY (
  SELECT json_agg(row_to_json(t))
  FROM (
    SELECT 
      person_id,
      date,
      deliveries_count,
      total_packages,
      total_distance,
      average_difficulty,
      hours_worked
    FROM workload_history
    WHERE date >= CURRENT_DATE - INTERVAL '7 days'
    ORDER BY person_id, date DESC
  ) t
) TO '/path/to/workload_metrics.json';
```

### Method 2: Backend API Export

Use the FastAPI backend to export data via HTTP requests:

```bash
# Start backend
cd backend/algorithm
python -m app.main

# Export using curl
curl http://localhost:8000/api/v1/drivers/available > mock_data/drivers.json
curl http://localhost:8000/api/v1/jobs/pending > mock_data/jobs.json
curl http://localhost:8000/api/v1/metrics/fairness > mock_data/fairness_metrics.json

# Export workload for all drivers
for driver_id in driver_001 driver_002 driver_003; do
  curl "http://localhost:8000/api/v1/person/$driver_id/workload?days=7" >> temp_workload.json
done
# Combine into single array in workload_metrics.json
```

### Method 3: Python Script Export

Create a Python script using Pydantic models for type-safe export:

```python
import json
import asyncpg
from datetime import datetime, timedelta
from app.models.schemas import DeliveryPerson, DeliveryJob, WorkloadEntry

async def export_database_to_json():
    # Connect to database
    conn = await asyncpg.connect(
        'postgresql://postgres:postgres@localhost:5432/fair_dispatch'
    )
    
    # Export drivers
    drivers_query = """
        SELECT id, name, experience_level, max_capacity,
               current_lat, current_lon, current_address,
               shift_start, shift_end, burnout_score,
               performance_rating, current_load, is_available
        FROM delivery_persons
        WHERE is_available = TRUE
    """
    drivers_raw = await conn.fetch(drivers_query)
    drivers = [
        {
            'id': row['id'],
            'name': row['name'],
            'experience_level': row['experience_level'],
            'max_capacity': row['max_capacity'],
            'current_location': {
                'latitude': float(row['current_lat']),
                'longitude': float(row['current_lon']),
                'address': row['current_address']
            },
            'shift_start': row['shift_start'].isoformat(),
            'shift_end': row['shift_end'].isoformat(),
            'burnout_score': float(row['burnout_score']),
            'performance_rating': float(row['performance_rating']),
            'current_load': row['current_load'],
            'is_available': row['is_available']
        }
        for row in drivers_raw
    ]
    
    with open('mock_data/drivers.json', 'w') as f:
        json.dump(drivers, f, indent=2)
    
    # Export jobs
    jobs_query = """
        SELECT id, packages, dest_lat, dest_lon, dest_address,
               property_type, route_distance, estimated_time,
               route_difficulty, priority, time_window_start,
               time_window_end, status
        FROM delivery_jobs
        WHERE status IN ('pending', 'assigned')
        ORDER BY priority DESC
    """
    jobs_raw = await conn.fetch(jobs_query)
    jobs = [
        {
            'id': row['id'],
            'packages': row['packages'],
            'destination': {
                'latitude': float(row['dest_lat']),
                'longitude': float(row['dest_lon']),
                'address': row['dest_address']
            },
            'property_type': row['property_type'],
            'route_distance': float(row['route_distance']),
            'estimated_time': row['estimated_time'],
            'route_difficulty': float(row['route_difficulty']),
            'priority': row['priority'],
            'time_window_start': row['time_window_start'].isoformat() if row['time_window_start'] else None,
            'time_window_end': row['time_window_end'].isoformat() if row['time_window_end'] else None,
            'special_requirements': [],
            'status': row['status']
        }
        for row in jobs_raw
    ]
    
    with open('mock_data/jobs.json', 'w') as f:
        json.dump(jobs, f, indent=2)
    
    await conn.close()
    print("Export completed successfully!")

# Run the export
import asyncio
asyncio.run(export_database_to_json())
```

## Data Structure Mapping

### Database to JSON Field Mapping

| Database Table | JSON File | Key Transformations |
|----------------|-----------|---------------------|
| `delivery_persons` | `drivers.json` | `current_lat/lon` → `current_location{latitude,longitude}` |
| `delivery_jobs` | `jobs.json` | `dest_lat/lon` → `destination{latitude,longitude}` |
| `assignments` | `assignments.json` | `score_breakdown` (JSONB) → JSON object |
| `workload_history` | `workload_metrics.json` | Date format: ISO 8601 |
| `fairness_metrics` + aggregations | `fairness_metrics.json` | Team-level calculations |

### Type Conversions

- **DECIMAL → float**: All numeric decimals (burnout_score, performance_rating, etc.)
- **TIME → string**: Shift times formatted as "HH:MM:SS"
- **TIMESTAMP → string**: ISO 8601 format "YYYY-MM-DDTHH:MM:SS"
- **JSONB → object**: Direct mapping to JSON objects
- **ARRAY → list**: PostgreSQL arrays to JSON arrays

## Validation

After export, validate the JSON files:

```bash
# Check JSON syntax
python -m json.tool < mock_data/drivers.json > /dev/null && echo "✓ Valid JSON"

# Validate against Pydantic models
python << EOF
import json
from app.models.schemas import DeliveryPerson

with open('mock_data/drivers.json') as f:
    drivers_data = json.load(f)
    
for driver_data in drivers_data:
    driver = DeliveryPerson(**driver_data)
    print(f"✓ {driver.name} validated")
EOF

# Count records
echo "Drivers: $(jq 'length' mock_data/drivers.json)"
echo "Jobs: $(jq 'length' mock_data/jobs.json)"
echo "Assignments: $(jq 'length' mock_data/assignments.json)"
```

## Data Integrity Checks

1. **Foreign Key Relationships**: Ensure all `person_id` in assignments exist in drivers
2. **Date Consistency**: Workload dates should be within reasonable range
3. **Value Ranges**: Scores between 0-1, priorities 1-5, etc.
4. **Required Fields**: No null values for mandatory fields

```python
# Integrity check script
import json

with open('mock_data/drivers.json') as f:
    drivers = json.load(f)
    driver_ids = {d['id'] for d in drivers}

with open('mock_data/assignments.json') as f:
    assignments = json.load(f)

# Check all assigned drivers exist
for assignment in assignments:
    assert assignment['person_id'] in driver_ids, \
        f"Driver {assignment['person_id']} not found!"

print("✓ All integrity checks passed")
```

## Updating Exported Data

### Regular Updates

For production/demo purposes, update JSON files periodically:

```bash
# Create update script
cat > update_json_data.sh << 'EOF'
#!/bin/bash
set -e

echo "Updating JSON data from database..."
cd /path/to/fair-dispatch

# Backup existing data
cp mock_data/drivers.json mock_data/drivers.json.bak
cp mock_data/jobs.json mock_data/jobs.json.bak

# Export new data
python scripts/export_db_to_json.py

# Validate
python scripts/validate_json.py

echo "✓ JSON data updated successfully"
EOF

chmod +x update_json_data.sh
```

### Incremental Updates

For specific records:

```python
import json

# Update a single driver's burnout score
with open('mock_data/drivers.json') as f:
    drivers = json.load(f)

for driver in drivers:
    if driver['id'] == 'driver_001':
        driver['burnout_score'] = 0.3
        driver['current_load'] = 50

with open('mock_data/drivers.json', 'w') as f:
    json.dump(drivers, f, indent=2)
```

## Common Issues & Solutions

### Issue 1: Time Zone Inconsistencies

**Problem**: Timestamps exported in different time zones

**Solution**: Always use UTC for exports

```python
from datetime import datetime, timezone

# Ensure UTC timestamps
timestamp = datetime.now(timezone.utc).isoformat()
```

### Issue 2: Floating Point Precision

**Problem**: Scores like 0.8999999999 instead of 0.9

**Solution**: Round to appropriate decimal places

```python
import json

# Custom JSON encoder
class RoundingEncoder(json.JSONEncoder):
    def encode(self, obj):
        if isinstance(obj, float):
            return format(obj, '.2f')
        return super().encode(obj)

json.dump(data, f, cls=RoundingEncoder)
```

### Issue 3: Large File Sizes

**Problem**: JSON files become too large

**Solution**: Implement pagination or filtering

```sql
-- Export only last 7 days
WHERE date >= CURRENT_DATE - INTERVAL '7 days'

-- Export only active items
WHERE is_available = TRUE AND status != 'completed'
```

## Automated Export Pipeline

Create a cron job for regular exports:

```bash
# /etc/cron.d/fair-dispatch-export
0 2 * * * /path/to/fair-dispatch/update_json_data.sh >> /var/log/json-export.log 2>&1
```

## Best Practices

1. **Version Control**: Keep JSON files in Git with clear commit messages
2. **Backup**: Always backup before overwriting
3. **Validation**: Run validation scripts after every export
4. **Documentation**: Update schema docs when adding new fields
5. **Sensitive Data**: Redact PII (addresses, phone numbers) in demo JSON
6. **File Size**: Keep JSON files under 5MB for optimal loading
7. **Formatting**: Use 2-space indentation for readability

## References

- [PostgreSQL JSON Functions](https://www.postgresql.org/docs/current/functions-json.html)
- [Pydantic Models](../backend/algorithm/app/models/schemas.py)
- [Mock Data README](../mock_data/README.md)
- [Database Schema](../backend/database/schema.sql)

---

**Last Updated**: February 5, 2026  
**Version**: 1.0
