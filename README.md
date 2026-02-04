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

### Frontend Dashboard (Flutter)

```bash
# Navigate to frontend
cd frontend

# Install dependencies
flutter pub get

# Start development server (Web)
flutter run -d chrome

# Or run on mobile
flutter run -d ios      # iOS Simulator
flutter run -d android  # Android Emulator

# Access web dashboard
open http://localhost:*  # Port assigned by Flutter
```

The Flutter dashboard provides:
- **Dashboard Overview** - Fairness score, KPI metrics, workload distribution
- **Package Management** - Add, view, search, filter, and delete packages
- **Real-time Metrics** - Live fairness calculations and driver workloads
- **Responsive Design** - Works on web, iOS, Android, desktop

### Dashboard Features
- **Fairness Score Ring** - Animated circular progress indicator with color-coded status
- **KPI Cards** - Total packages, today's deliveries, heavy packages, apartments
- **Package Table** - Searchable, filterable list with expandable details
- **Add Package Form** - Comprehensive form with validation
- **Workload Chart** - Visual distribution of driver workloads
- **Pull-to-Refresh** - Instant data synchronization
- **Error Handling** - Graceful degradation with retry mechanisms
- **Cross-Platform** - Single codebase for all platforms

> **Note**: The original Next.js frontend is preserved in `frontend_nextjs_backup/` for reference. See `docs/FLUTTER_MIGRATION.md` for migration details.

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
- [Flutter Integration](docs/FLUTTER_INTEGRATION.md) - Backend integration guide
- [Flutter Migration](docs/FLUTTER_MIGRATION.md) - Migration summary and rationale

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
├── frontend/                   # Flutter Dashboard (NEW)
│   ├── lib/                   # Dart source code
│   │   ├── models/            # Data models
│   │   ├── providers/         # State management
│   │   ├── screens/           # App screens
│   │   ├── services/          # API integration
│   │   ├── widgets/           # UI components
│   │   └── main.dart
│   ├── web/                   # Web platform
│   ├── android/               # Android platform
│   ├── ios/                   # iOS platform
│   └── pubspec.yaml           # Flutter dependencies
├── frontend_nextjs_backup/     # Original Next.js (Reference)
│   └── ...                    # Preserved for rollback/reference
├── frontend2/                  # Legacy React app
├── docker-compose.yml
├── Dockerfile.algorithm
└── docs/
    ├── ALGORITHM.md           # Algorithm details
    ├── FAIRNESS.md            # Fairness methodology
    ├── API.md                 # API reference
    ├── DEPLOYMENT.md          # Production deployment
    ├── FLUTTER_INTEGRATION.md # Flutter-backend integration
    └── FLUTTER_MIGRATION.md   # Migration details
```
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
