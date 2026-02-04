# Flutter Frontend Integration Guide

## Overview

This document provides detailed instructions for integrating the new Flutter frontend with the Fair Dispatch backend system, including database setup, API configuration, and deployment considerations.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Flutter Frontend                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  Dashboard   │  │  Package     │  │  Forms &     │       │
│  │  Overview    │  │  Management  │  │  Dialogs     │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│           │                │                  │              │
│           └────────────────┴──────────────────┘              │
│                          │                                   │
│                    ┌─────▼──────┐                           │
│                    │ API Service │                           │
│                    │  (HTTP)     │                           │
│                    └─────┬──────┘                           │
└──────────────────────────┼──────────────────────────────────┘
                           │
                    ┌──────▼──────┐
                    │   FastAPI   │
                    │   Backend   │
                    └──────┬──────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
   ┌────▼────┐      ┌──────▼──────┐   ┌──────▼──────┐
   │PostgreSQL│      │   Redis     │   │  Weather    │
   │   DB    │      │   Cache     │   │    API      │
   └─────────┘      └─────────────┘   └─────────────┘
```

## Backend API Requirements

### Required Endpoints

The Flutter app expects the following REST API endpoints to be available:

#### 1. Package Management

```http
GET /api/v1/packages
Response: [
  {
    "id": "PKG-ABC123",
    "pickupLocation": "Warehouse A",
    "dropLocation": "123 Main St",
    "numberOfPackages": 2,
    "totalWeight": 15.5,
    "packageType": "standard",
    "buildingType": "apartment",
    "floorNumber": 3,
    "elevatorAvailable": "yes",
    "deliveryDate": "2026-02-05T00:00:00Z",
    "deliveryTimeWindow": "morning",
    "routeDifficulty": "medium",
    "status": "Pending"
  }
]
```

```http
POST /api/v1/packages
Content-Type: application/json

Request Body: (same structure as above)
Response: (created package object)
```

```http
DELETE /api/v1/packages/{packageId}
Response: 204 No Content
```

#### 2. Fairness Metrics

```http
GET /api/v1/metrics/fairness
Response: {
  "fairness_score": 94,
  "gini_coefficient": 0.25,
  "standard_deviation": 12.5,
  "team_balance": "Good"
}
```

#### 3. Workload Distribution

```http
GET /api/v1/metrics/workload-distribution
Response: [
  {
    "driver": "Driver A",
    "workload": 85,
    "level": "balanced"
  },
  {
    "driver": "Driver B",
    "workload": 72,
    "level": "underworked"
  }
]
```

### Optional Endpoints (for Future Features)

```http
GET /api/v1/drivers
GET /api/v1/drivers/{id}
POST /api/v1/assignments/calculate
GET /api/v1/analytics/trends
```

## Database Schema

### Required Tables

The backend should have these PostgreSQL tables:

```sql
-- Packages/Jobs Table
CREATE TABLE delivery_jobs (
    id VARCHAR(50) PRIMARY KEY,
    pickup_location VARCHAR(255) NOT NULL,
    drop_location VARCHAR(255) NOT NULL,
    number_of_packages INTEGER NOT NULL DEFAULT 1,
    total_weight DECIMAL(10,2) NOT NULL,
    package_type VARCHAR(50) DEFAULT 'standard',
    building_type VARCHAR(50) DEFAULT 'house',
    floor_number INTEGER DEFAULT 1,
    elevator_available VARCHAR(3) DEFAULT 'yes',
    delivery_date TIMESTAMP NOT NULL,
    delivery_time_window VARCHAR(50) DEFAULT 'morning',
    route_difficulty VARCHAR(50) DEFAULT 'easy',
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Drivers Table
CREATE TABLE delivery_persons (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    vehicle_capacity DECIMAL(10,2),
    experience_level INTEGER,
    current_workload DECIMAL(10,2) DEFAULT 0,
    fairness_score DECIMAL(5,2) DEFAULT 100,
    status VARCHAR(50) DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Assignments Table
CREATE TABLE assignments (
    id SERIAL PRIMARY KEY,
    job_id VARCHAR(50) REFERENCES delivery_jobs(id),
    person_id INTEGER REFERENCES delivery_persons(id),
    assignment_score DECIMAL(5,2),
    assignment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Fairness Metrics Table
CREATE TABLE fairness_metrics (
    id SERIAL PRIMARY KEY,
    metric_date DATE NOT NULL,
    gini_coefficient DECIMAL(5,3),
    standard_deviation DECIMAL(10,2),
    max_min_ratio DECIMAL(5,2),
    fairness_score INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Indexes

```sql
CREATE INDEX idx_jobs_status ON delivery_jobs(status);
CREATE INDEX idx_jobs_delivery_date ON delivery_jobs(delivery_date);
CREATE INDEX idx_persons_status ON delivery_persons(status);
CREATE INDEX idx_assignments_job_id ON assignments(job_id);
CREATE INDEX idx_assignments_person_id ON assignments(person_id);
CREATE INDEX idx_metrics_date ON fairness_metrics(metric_date);
```

## Redis Integration

### Cache Keys

The backend should cache the following data in Redis:

```
fairness_metrics:latest     # Latest fairness calculations
workload_distribution:all   # Current workload for all drivers
packages:list               # Recently fetched packages list
```

### Cache Strategy

```python
# Example Python/FastAPI caching
from fastapi import Depends
import redis
import json

redis_client = redis.Redis(host='localhost', port=6379, db=0)

@app.get("/api/v1/packages")
async def get_packages():
    # Try cache first
    cached = redis_client.get("packages:list")
    if cached:
        return json.loads(cached)
    
    # Fetch from database
    packages = await db.fetch_packages()
    
    # Cache for 5 minutes
    redis_client.setex("packages:list", 300, json.dumps(packages))
    
    return packages
```

## API Error Handling

### Expected Error Responses

The Flutter app expects standardized error responses:

```json
{
  "detail": "Error message here",
  "status_code": 400,
  "timestamp": "2026-02-04T19:54:37Z"
}
```

### HTTP Status Codes

- **200 OK**: Successful GET request
- **201 Created**: Successful POST request
- **204 No Content**: Successful DELETE request
- **400 Bad Request**: Invalid input data
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

### Flutter Error Handling

The Flutter app handles these scenarios:

1. **Network Timeout**: Shows retry button after 30 seconds
2. **Backend Unavailable**: Shows empty state with message
3. **Invalid Data**: Validates on client side before sending
4. **Partial Success**: Shows partial data with warning

## CORS Configuration

### FastAPI CORS Setup

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Allow Flutter web app to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:*",  # Local development
        "https://yourdomain.com",  # Production
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Environment Configuration

### Backend (.env)

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/fair_dispatch
DATABASE_POOL_SIZE=10
DATABASE_MAX_OVERFLOW=20

# Redis
REDIS_URL=redis://localhost:6379/0
REDIS_CACHE_TTL=300

# API
API_HOST=0.0.0.0
API_PORT=8000
API_DEBUG=true

# CORS
CORS_ORIGINS=http://localhost:*,https://yourdomain.com

# External APIs
OPENWEATHER_API_KEY=your_key_here

# Algorithm
WEIGHT_FAIRNESS=0.20
WEIGHT_BURNOUT=0.15
FAIRNESS_THRESHOLD=0.3
```

### Flutter (No env needed for client)

Flutter app reads API URL from `lib/services/api_service.dart`:

```dart
class ApiService {
  // Change this to your production URL
  static const String baseUrl = 'http://localhost:8000';
}
```

## Deployment Guide

### Development Environment

1. **Start PostgreSQL**:
   ```bash
   docker run -d -p 5432:5432 \
     -e POSTGRES_DB=fair_dispatch \
     -e POSTGRES_PASSWORD=postgres \
     postgres:15
   ```

2. **Start Redis**:
   ```bash
   docker run -d -p 6379:6379 redis:7
   ```

3. **Start Backend**:
   ```bash
   cd backend/algorithm
   python -m app.main
   ```

4. **Start Flutter App**:
   ```bash
   cd frontend
   flutter pub get
   flutter run -d chrome
   ```

### Production Deployment

#### Option 1: Docker Compose

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: fair_dispatch
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.algorithm
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql://postgres:${DB_PASSWORD}@postgres:5432/fair_dispatch
      REDIS_URL: redis://redis:6379
    depends_on:
      - postgres
      - redis

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
  redis_data:
```

#### Option 2: Kubernetes

```yaml
# backend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: fair-dispatch-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: fair-dispatch-backend:latest
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url
```

#### Option 3: Serverless (Flutter Web + Cloud Functions)

- **Frontend**: Deploy to Netlify/Vercel/Firebase Hosting
- **Backend**: Deploy to AWS Lambda/Google Cloud Functions
- **Database**: Use managed PostgreSQL (RDS/Cloud SQL)
- **Cache**: Use managed Redis (ElastiCache/Memorystore)

## Testing Integration

### Manual API Testing

```bash
# Test packages endpoint
curl http://localhost:8000/api/v1/packages

# Test fairness metrics
curl http://localhost:8000/api/v1/metrics/fairness

# Create package
curl -X POST http://localhost:8000/api/v1/packages \
  -H "Content-Type: application/json" \
  -d '{
    "id": "PKG-TEST123",
    "pickupLocation": "Test Pickup",
    "dropLocation": "Test Drop",
    "numberOfPackages": 1,
    "totalWeight": 10.0,
    "deliveryDate": "2026-02-05T00:00:00Z"
  }'
```

### Automated Testing

```python
# test_api.py
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_get_packages():
    response = client.get("/api/v1/packages")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_create_package():
    package_data = {
        "id": "PKG-TEST",
        "pickupLocation": "A",
        "dropLocation": "B",
        "numberOfPackages": 1,
        "totalWeight": 10.0,
        "deliveryDate": "2026-02-05T00:00:00Z"
    }
    response = client.post("/api/v1/packages", json=package_data)
    assert response.status_code in [200, 201]
```

## Monitoring & Logging

### Backend Logging

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

logger = logging.getLogger(__name__)

@app.get("/api/v1/packages")
async def get_packages():
    logger.info("Fetching packages list")
    try:
        packages = await fetch_packages()
        logger.info(f"Returned {len(packages)} packages")
        return packages
    except Exception as e:
        logger.error(f"Error fetching packages: {e}")
        raise
```

### Flutter Logging

```dart
// Enable logging in Flutter
import 'dart:developer' as developer;

void logApiRequest(String method, String url) {
  developer.log(
    '$method $url',
    name: 'API',
    time: DateTime.now(),
  );
}
```

## Performance Optimization

### Backend Optimizations

1. **Database Connection Pooling**:
   ```python
   from databases import Database
   
   database = Database(
       DATABASE_URL,
       min_size=5,
       max_size=20
   )
   ```

2. **Query Optimization**:
   ```sql
   -- Use proper indexes
   CREATE INDEX idx_jobs_date_status 
   ON delivery_jobs(delivery_date, status);
   
   -- Limit results
   SELECT * FROM delivery_jobs 
   WHERE status = 'Pending'
   ORDER BY delivery_date 
   LIMIT 100;
   ```

3. **Response Compression**:
   ```python
   from fastapi.middleware.gzip import GZipMiddleware
   
   app.add_middleware(GZipMiddleware, minimum_size=1000)
   ```

### Flutter Optimizations

1. **Lazy Loading**: Load data on demand
2. **Pagination**: Limit results per page
3. **Caching**: Use shared_preferences for offline data
4. **Image Optimization**: Compress images before upload

## Security Considerations

### Backend Security

1. **Authentication** (Future):
   ```python
   from fastapi import Security, HTTPException
   from fastapi.security import HTTPBearer
   
   security = HTTPBearer()
   
   @app.get("/api/v1/packages")
   async def get_packages(token: str = Security(security)):
       # Verify token
       if not verify_token(token):
           raise HTTPException(status_code=401)
       return await fetch_packages()
   ```

2. **Input Validation**:
   ```python
   from pydantic import BaseModel, validator
   
   class Package(BaseModel):
       id: str
       totalWeight: float
       
       @validator('totalWeight')
       def validate_weight(cls, v):
           if v <= 0 or v > 1000:
               raise ValueError('Invalid weight')
           return v
   ```

3. **Rate Limiting**:
   ```python
   from slowapi import Limiter
   
   limiter = Limiter(key_func=get_remote_address)
   app.state.limiter = limiter
   
   @app.get("/api/v1/packages")
   @limiter.limit("100/minute")
   async def get_packages(request: Request):
       return await fetch_packages()
   ```

## Troubleshooting

### Common Issues

1. **CORS Error**:
   - **Symptom**: "Access-Control-Allow-Origin" error in browser
   - **Solution**: Add Flutter web origin to CORS middleware

2. **Connection Refused**:
   - **Symptom**: "Failed to load packages: Connection refused"
   - **Solution**: Ensure backend is running on correct port

3. **Data Format Mismatch**:
   - **Symptom**: "type 'String' is not a subtype of type 'int'"
   - **Solution**: Check API response matches model expectations

4. **Database Connection**:
   - **Symptom**: "Could not connect to database"
   - **Solution**: Verify DATABASE_URL and PostgreSQL is running

## Support & Resources

- **Documentation**: `/docs` folder
- **API Docs**: http://localhost:8000/docs (FastAPI auto-generated)
- **Flutter Docs**: https://flutter.dev/docs
- **GitHub Issues**: https://github.com/hariharan1610T/fair-dispatch/issues

---

**Last Updated**: February 2026  
**Version**: 1.0.0
