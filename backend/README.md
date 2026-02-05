# Fair Dispatch Backend

The backend for the Fair Dispatch System, built with FastAPI, PostgreSQL, and Redis, providing AI-powered fair delivery route assignment with explainable reasoning.

## Architecture

```
backend/
├── algorithm/              # FastAPI Service
│   ├── app/
│   │   ├── core/          # Algorithm & Scoring Engine
│   │   │   ├── algorithm.py          # Assignment logic
│   │   │   ├── scoring.py            # 8-factor scoring
│   │   │   └── explainable_algorithm.py  # AI explanations
│   │   ├── models/        # Data Models
│   │   │   └── schemas.py            # Pydantic models
│   │   ├── api/           # API Routes
│   │   │   ├── routes.py             # Assignment endpoints
│   │   │   └── transparency_routes.py # Explainability endpoints
│   │   ├── services/      # External Services
│   │   │   ├── database_service.py   # PostgreSQL operations
│   │   │   ├── weather_service.py    # Weather API integration
│   │   │   └── cache_service.py      # Redis caching
│   │   └── main.py        # FastAPI application
│   ├── requirements.txt   # Python dependencies
│   └── .env.example       # Environment template
└── database/              # Database Schema
    ├── schema.sql         # Table definitions
    └── seed.sql           # Sample data
```

## Components

### 1. Core Algorithm (`app/core/`)

#### Scoring Engine (`scoring.py`)
Calculates match scores based on 8 weighted factors:

| Factor | Weight | Description |
|--------|--------|-------------|
| Capacity | 15% | Available space vs job requirements |
| Distance | 15% | Proximity to delivery location |
| Experience | 10% | Driver experience vs route difficulty |
| **Fairness** | **20%** | Current & historical workload balance |
| Burnout | 15% | Driver fatigue and rest needs |
| Efficiency | 10% | Performance rating |
| Weather | 8% | Weather condition handling ability |
| Property Fit | 7% | Apartment complexity matching |

**Scoring Functions**:
```python
def calculate_capacity_score(driver, job):
    """0-1 score: How well driver capacity matches job"""
    available = driver.max_capacity - driver.current_load
    if available < job.packages:
        return 0.0
    return min(1.0, available / (job.packages * 1.5))

def calculate_fairness_score(driver, workload_history, team_avg):
    """0-1 score: How balanced driver workload is"""
    deviation = (driver.deliveries_week - team_avg) / team_avg
    return max(0.0, 1.0 - abs(deviation))
```

#### Assignment Algorithm (`algorithm.py`)
Two optimization methods:

**1. Greedy Algorithm** (Default)
- Iterates through jobs by priority
- Assigns each job to highest-scoring driver
- Fast: O(n×m) where n=jobs, m=drivers
- Good for real-time assignments

**2. Hungarian Algorithm** (Optimal)
- Uses scipy's linear_sum_assignment
- Finds globally optimal assignments
- Slower: O(n³) but guaranteed optimal
- Best for batch processing

#### Explainable AI (`explainable_algorithm.py`)
Generates natural language explanations:
```python
def explain_assignment(assignment, alternatives):
    """
    Returns:
    - Primary reason (main factor)
    - Contributing factors (all positive aspects)
    - Fairness context (workload implications)
    - Alternatives considered (why others weren't chosen)
    - Driver benefit (how this helps driver)
    - Team impact (effect on team fairness)
    """
```

### 2. Data Models (`app/models/schemas.py`)

**Core Models**:
- `DeliveryPerson`: Driver with profile, location, metrics
- `DeliveryJob`: Route with destination, difficulty, priority
- `Assignment`: Job-driver pairing with score & explanation
- `FairnessMetrics`: Per-driver fairness statistics
- `TeamFairnessReport`: Team-wide fairness summary

**Request/Response Models**:
- `AssignmentRequest`: Calculate assignments for job list
- `AssignmentResponse`: Results with computation time
- `FairnessDashboardResponse`: Dashboard data with alerts

**All models**:
- Pydantic validation
- JSON serialization
- Type safety
- Documentation

### 3. API Routes

#### Assignment Endpoints (`api/routes.py`)

```python
POST /api/v1/assignments/calculate
# Calculate optimal assignments for given jobs/drivers
# Request: jobs[], persons[], weather?, use_hungarian?
# Response: assignments[], unassigned_jobs[], computation_time_ms

POST /api/v1/assignments/calculate-from-ids
# Calculate using database IDs
# Request: job_ids[], driver_ids[], weights?
# Response: Full Assignment objects with explanations

POST /api/v1/assignments/batch
# Batch assign all pending jobs to available drivers
# Request: include_weather?, use_hungarian?
# Response: assignments[], fairness_summary

GET /api/v1/jobs/pending
# Get all pending delivery jobs
# Response: DeliveryJob[]

GET /api/v1/drivers/available
# Get all available drivers
# Response: DeliveryPerson[]
```

#### Transparency Endpoints (`api/transparency_routes.py`)

```python
GET /api/v1/transparency/driver/{id}/explanation
# Get assignment explanation for driver
# Response: AssignmentExplanation

GET /api/v1/transparency/driver/{id}/fairness-score
# Get driver's current fairness score
# Response: FairnessMetrics

POST /api/v1/transparency/driver/{id}/contest-assignment
# Contest an assignment
# Request: assignment_id, reason
# Response: accepted, message, review_details

GET /api/v1/transparency/team/fairness-dashboard
# Get team fairness dashboard
# Response: TeamFairnessReport + alerts + recommendations

GET /api/v1/metrics/fairness
# Get team fairness metrics
# Response: gini_coefficient, std_deviation, metrics per driver

GET /api/v1/person/{id}/workload
# Get driver workload history
# Query: days (default 7)
# Response: workload_history[], summary
```

### 4. Services

#### Database Service (`services/database_service.py`)
PostgreSQL integration with asyncpg:
```python
class DatabaseService:
    async def get_available_drivers() -> List[DeliveryPerson]
    async def get_pending_jobs() -> List[DeliveryJob]
    async def save_assignment(assignment: Assignment)
    async def get_workload_history(person_id, days=7)
    async def calculate_fairness_metrics() -> TeamFairnessReport
```

#### Weather Service (`services/weather_service.py`)
OpenWeatherMap API integration:
```python
class WeatherService:
    async def get_weather(lat: float, lon: float) -> WeatherData
    # Cached for 15 minutes
    # Returns: condition, temperature, wind_speed, precipitation
```

#### Cache Service (`services/cache_service.py`)
Redis caching for performance:
```python
class CacheService:
    async def get(key: str) -> Optional[Any]
    async def set(key: str, value: Any, ttl: int = 300)
    async def delete(key: str)
    async def clear_pattern(pattern: str)
```

**Cached Data**:
- Weather conditions (15 min)
- Fairness metrics (5 min)
- Driver availability (1 min)

## Database Schema

### Tables

**delivery_persons**
```sql
id VARCHAR(50) PRIMARY KEY
name VARCHAR(100)
experience_level INT (1-10)
max_capacity INT
current_lat, current_lon DECIMAL
shift_start, shift_end TIME
burnout_score DECIMAL(3,2) (0-1)
performance_rating DECIMAL(3,2) (0-1)
current_load INT
is_available BOOLEAN
```

**delivery_jobs**
```sql
id VARCHAR(50) PRIMARY KEY
packages INT
dest_lat, dest_lon DECIMAL
dest_address TEXT
property_type VARCHAR(20) (house|apartment|business)
route_distance DECIMAL(10,2)
estimated_time INT (minutes)
route_difficulty DECIMAL(3,2) (0-1)
priority INT (1-5)
time_window_start, time_window_end TIMESTAMP
status VARCHAR(20) (pending|assigned|in_progress|completed)
```

**assignments**
```sql
id SERIAL PRIMARY KEY
job_id VARCHAR(50) REFERENCES delivery_jobs
person_id VARCHAR(50) REFERENCES delivery_persons
score DECIMAL(5,4) (0-1)
score_breakdown JSONB
explanation JSONB
status VARCHAR(20)
assigned_at TIMESTAMP
contested BOOLEAN
contest_reason TEXT
```

**workload_history**
```sql
id SERIAL PRIMARY KEY
person_id VARCHAR(50) REFERENCES delivery_persons
date DATE
deliveries_count INT
total_packages INT
total_distance DECIMAL(10,2)
average_difficulty DECIMAL(3,2)
hours_worked DECIMAL(5,2)
```

**fairness_metrics**
```sql
id SERIAL PRIMARY KEY
person_id VARCHAR(50) REFERENCES delivery_persons
date DATE
deliveries_count INT
team_avg_deliveries DECIMAL(10,2)
deviation_from_average DECIMAL(5,4)
fairness_score DECIMAL(3,2) (0-1)
needs_recovery BOOLEAN
needs_catchup BOOLEAN
```

**weather_conditions**
```sql
id SERIAL PRIMARY KEY
location_key VARCHAR(100)
condition VARCHAR(20)
temperature DECIMAL(5,2)
wind_speed DECIMAL(5,2)
precipitation_chance DECIMAL(3,2)
visibility DECIMAL(5,2)
cached_at TIMESTAMP
```

### Indexes
- `idx_delivery_persons_available` on `is_available`
- `idx_delivery_jobs_status` on `status`
- `idx_assignments_person` on `person_id`
- `idx_workload_history_person` on `person_id, date`

## Configuration

### Environment Variables (`.env`)

```bash
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/fair_dispatch
DB_POOL_SIZE=20
DB_MAX_OVERFLOW=10

# Redis
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=
REDIS_DB=0

# Weather API
OPENWEATHER_API_KEY=your_key_here
WEATHER_CACHE_TTL=900  # 15 minutes

# Algorithm Weights (must sum to 1.0)
WEIGHT_CAPACITY=0.15
WEIGHT_DISTANCE=0.15
WEIGHT_EXPERIENCE=0.10
WEIGHT_FAIRNESS=0.20
WEIGHT_BURNOUT=0.15
WEIGHT_EFFICIENCY=0.10
WEIGHT_WEATHER=0.08
WEIGHT_PROPERTY_FIT=0.07

# Fairness Thresholds
FAIRNESS_THRESHOLD=0.3    # Gini coefficient target
BURNOUT_THRESHOLD=0.7     # Activate recovery mode
RECOVERY_DISCOUNT=0.3     # 30% easier routes in recovery

# API Settings
API_HOST=0.0.0.0
API_PORT=8000
API_WORKERS=4
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

## Setup & Installation

### Prerequisites
- Python 3.10+
- PostgreSQL 15+
- Redis 7+
- (Optional) Docker & Docker Compose

### Local Development

```bash
# Clone repository
git clone https://github.com/hariharan1610T/fair-dispatch.git
cd fair-dispatch/backend/algorithm

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment
cp .env.example .env
# Edit .env with your configuration

# Initialize database
psql -U postgres -c "CREATE DATABASE fair_dispatch;"
psql -U postgres -d fair_dispatch -f ../database/schema.sql
psql -U postgres -d fair_dispatch -f ../database/seed.sql

# Start Redis
redis-server

# Run application
python -m app.main

# API available at http://localhost:8000
# Docs at http://localhost:8000/docs
```

### Docker Deployment

```bash
# Use docker-compose (recommended)
docker-compose up -d

# Check health
curl http://localhost:8000/health

# View logs
docker-compose logs -f algorithm
```

## API Documentation

### Interactive Docs
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Example Requests

**Calculate Assignment**:
```bash
curl -X POST http://localhost:8000/api/v1/assignments/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "jobs": [{
      "id": "job_001",
      "packages": 50,
      "destination": {"latitude": 40.7589, "longitude": -73.9851},
      "property_type": "apartment",
      "route_distance": 5.2,
      "estimated_time": 45,
      "route_difficulty": 0.7,
      "priority": 4,
      "status": "pending"
    }],
    "persons": [{
      "id": "driver_001",
      "name": "Alice Johnson",
      "experience_level": 8,
      "max_capacity": 200,
      "current_location": {"latitude": 40.7128, "longitude": -74.0060},
      "shift_start": "08:00:00",
      "shift_end": "17:00:00",
      "burnout_score": 0.2,
      "performance_rating": 0.9,
      "current_load": 45,
      "is_available": true
    }],
    "use_hungarian": false
  }'
```

**Get Fairness Metrics**:
```bash
curl http://localhost:8000/api/v1/metrics/fairness
```

## Testing

```bash
# Run tests
pytest tests/ -v

# With coverage
pytest tests/ --cov=app --cov-report=html

# Specific test file
pytest tests/test_core.py -v
```

## Performance

### Benchmarks
- Assignment calculation: < 500ms for 100 jobs × 20 drivers
- API response time: < 100ms (with caching)
- Database queries: < 50ms (optimized indexes)

### Optimization Tips
1. **Use Redis caching** for frequently accessed data
2. **Batch operations** instead of individual queries
3. **Database connection pooling** (configured in DATABASE_URL)
4. **API rate limiting** to prevent overload
5. **Async operations** for I/O-bound tasks

## Monitoring

### Health Check
```bash
curl http://localhost:8000/health
# Returns: {"status": "healthy", "database": "connected", "redis": "connected"}
```

### Logs
```bash
# View logs
tail -f logs/fair-dispatch.log

# Docker logs
docker-compose logs -f algorithm
```

### Metrics
- Request count by endpoint
- Response time percentiles
- Error rates
- Cache hit rates

## Troubleshooting

### Database Connection Issues
```bash
# Check PostgreSQL
pg_isready -h localhost -p 5432

# Test connection
psql -U postgres -d fair_dispatch -c "SELECT 1;"
```

### Redis Connection Issues
```bash
# Check Redis
redis-cli ping
# Should return: PONG

# Test connection
redis-cli -h localhost -p 6379
```

### API Not Starting
1. Check port 8000 availability: `lsof -i :8000`
2. Verify .env file exists and is correct
3. Check Python version: `python --version`
4. Install dependencies: `pip install -r requirements.txt`

## License
MIT License - see LICENSE file

## Support
- GitHub Issues: https://github.com/hariharan1610T/fair-dispatch/issues
- Documentation: `/docs` directory
- Email: support@fair-dispatch.com

---

**Backend Version**: 1.0  
**Last Updated**: February 5, 2026  
**API Version**: v1
