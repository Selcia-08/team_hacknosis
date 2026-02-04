# Fair Dispatch System

> AI-Powered Fair Delivery Route Assignment with Explainable AI

## Overview

The Fair Dispatch System is a comprehensive solution for assigning delivery routes to drivers fairly while providing transparent explanations for every decision. It uses multi-factor scoring, fairness tracking, and explainable AI to ensure equitable workload distribution.

### Key Features

✅ **Multi-Factor Scoring**: 8 different factors (capacity, distance, experience, fairness, burnout, efficiency, weather, property type)  
✅ **Fairness Tracking**: Gini coefficient < 0.3 for acceptable workload balance  
✅ **Explainable AI**: Natural language explanations for every assignment  
✅ **Burnout Prevention**: Automatic detection and recovery mode  
✅ **Weather Adaptation**: Matches driver experience with weather conditions  
✅ **Driver Transparency**: Drivers can view their fairness score and contest assignments  
✅ **Team Dashboard**: Real-time fairness metrics and recommendations  
✅ **Interactive Dashboard**: Modern web interface with real-time updates

## Quick Start

### Using Docker (Recommended)

```bash
# Clone repository
git clone https://github.com/hariharan1610T/fair-dispatch.git
cd fair-dispatch

# Set up environment
cp backend/algorithm/.env.example .env

# Start services
docker-compose up -d

# Check health
curl http://localhost:8000/health

# View API docs
open http://localhost:8000/docs
```

### Frontend Dashboard

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Access dashboard
open http://localhost:3000
```

The dashboard provides:
- **Admin Dashboard** (`/admin`) - Team performance metrics and driver list overview
- **Team Dashboard** (`/team`) - Team-wide fairness metrics and distribution
- **Assignment Calculator** (`/assignments/calculate`) - Interactive assignment tool
- **Analytics** (`/analytics`) - Performance trends and insights
- **System Monitoring** (`/monitoring`) - Service health and metrics

### Admin Dashboard Features
- **Team Performance Overview** - Real-time fairness score and Gini coefficient
- **Driver List** - Comprehensive view of all drivers with workload distribution
- **KPI Metrics** - Total drivers, active routes, package statistics, burnout alerts
- **Workload Distribution** - Visual chart showing team balance
- **What-If Simulator** - Test scenarios before implementation
- **Alert Feed** - Real-time notifications and recommendations
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile

### Local Development

```bash
cd backend/algorithm
pip install -r requirements.txt
python -m app.main
```

## API Endpoints

### Core Endpoints

- `POST /api/v1/assignments/calculate` - Calculate optimal assignments
- `POST /api/v1/assignments/batch` - Batch assign all pending jobs
- `GET /api/v1/metrics/fairness` - Get fairness metrics
- `GET /api/v1/person/{id}/workload` - Get driver workload

### Transparency Endpoints

- `GET /api/v1/transparency/driver/{id}/explanation` - Assignment explanation
- `GET /api/v1/transparency/driver/{id}/fairness-score` - Fairness score
- `POST /api/v1/transparency/driver/{id}/contest-assignment` - Contest assignment
- `GET /api/v1/transparency/team/fairness-dashboard` - Team dashboard

## Algorithm

### Scoring Factors (Total: 100%)

| Factor | Weight | Description |
|--------|--------|-------------|
| Capacity | 15% | Available space vs job requirements |
| Distance | 15% | Proximity to delivery location |
| Experience | 10% | Match experience with route difficulty |
| **Fairness** | **20%** | Balance current & historical workload |
| Burnout | 15% | Consider fatigue and rest needs |
| Efficiency | 10% | Performance rating |
| Weather | 8% | Experience for conditions |
| Property Fit | 7% | Apartment complexity |

### Fairness Strategies

1. **Recovery Mode**: Easier routes for overworked drivers
2. **Catch-up Mode**: More work for underworked drivers
3. **Gini Coefficient**: Target < 0.3 for good fairness

## Configuration

Key settings in `.env`:

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/fair_dispatch
REDIS_URL=redis://localhost:6379
OPENWEATHER_API_KEY=your_key_here

# Algorithm weights (must sum to 1.0)
WEIGHT_FAIRNESS=0.20
WEIGHT_BURNOUT=0.15
# ... other weights

FAIRNESS_THRESHOLD=0.3
BURNOUT_THRESHOLD=0.7
```

## Documentation

- [Algorithm Details](docs/ALGORITHM.md) - Deep dive into assignment logic
- [Fairness Methodology](docs/FAIRNESS.md) - How fairness works
- [API Reference](docs/API.md) - Complete API docs
- [Deployment Guide](docs/DEPLOYMENT.md) - Production deployment

## Project Structure

```
fair-dispatch/
├── backend/
│   ├── algorithm/              # FastAPI Service
│   │   ├── app/
│   │   │   ├── core/          # Algorithm & scoring
│   │   │   ├── models/        # Pydantic schemas
│   │   │   ├── api/           # API routes
│   │   │   ├── services/      # Database, weather, cache
│   │   │   └── main.py
│   │   └── requirements.txt
│   └── database/
│       └── schema.sql
├── frontend/                   # Next.js Dashboard
│   ├── app/                   # Pages (driver, team, analytics)
│   ├── components/            # React components
│   ├── services/              # API client
│   ├── types/                 # TypeScript definitions
│   └── utils/                 # Utilities & helpers
├── docker-compose.yml
├── Dockerfile.algorithm
└── docs/
    ├── ALGORITHM.md           # Algorithm details
    ├── FAIRNESS.md            # Fairness methodology
    ├── API.md                 # API reference
    ├── DASHBOARD.md           # Dashboard documentation
    └── UI_DESIGN.md           # UI design system
```

## Performance

- Assignment calculation: < 500ms for 100 jobs × 20 drivers
- API response: < 100ms with caching
- Database: Optimized with indexes

## License

MIT License - see LICENSE file for details

## Support

- GitHub Issues: https://github.com/hariharan1610T/fair-dispatch/issues
- Email: support@fair-dispatch.com
