# 🚚 Fair Dispatch System

> **AI-Powered Fair Delivery Route Assignment with Explainable AI & Beautiful UI**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/downloads/)
[![Flutter 3.16+](https://img.shields.io/badge/flutter-3.16+-blue.svg)](https://flutter.dev/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16+-black.svg)](https://nextjs.org/)
[![FastAPI 0.104+](https://img.shields.io/badge/FastAPI-0.104+-green.svg)](https://fastapi.tiangolo.com/)
[![PostgreSQL 15+](https://img.shields.io/badge/PostgreSQL-15+-blue.svg)](https://www.postgresql.org/)

---

## 📋 Table of Contents

- [Quick Start](#-quick-start)
- [Features](#-features)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Setup Instructions](#-setup-instructions)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Configuration](#-configuration)
- [Deployment](#-deployment)
- [Documentation](#-documentation)
- [Contributing](#-contributing)
- [License](#-license)

---

## ⚡ Quick Start

### 🎯 Fastest Demo (Flutter Web - No Backend)

```bash
cd frontend_flutter
flutter pub get
flutter run -d chrome
```

Works instantly with pre-loaded JSON data! See fairness metrics, driver dashboards, and AI explanations.

### 🐳 Full Stack with Docker

```bash
docker-compose up -d
# Backend: http://localhost:8000
# Next.js: http://localhost:3000
# PostgreSQL: localhost:5432
```

### 🌐 Next.js Web Dashboard Only

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:3000
```

### 🔧 Backend API Only

```bash
cd backend/algorithm
pip install -r requirements.txt
python -m app.main
# API Docs: http://localhost:8000/docs
```

---

## ✨ Features

### 🎨 **Three Complete User Interfaces**

#### 1. **Flutter Mobile/Web Dashboard** (Cross-Platform)
- ✅ Works 100% offline with JSON data
- ✅ Material Design 3 with dark mode
- ✅ 4 interactive tabs: Overview, Drivers, Jobs, Assignments
- ✅ Real-time charts using fl_chart library
- ✅ Automatic API fallback when database is unavailable
- ✅ Complete driver dashboard with fairness metrics
- ✅ Individual delivery person profiles with performance data

#### 2. **Next.js Web Dashboard** (Admin Interface)
- ✅ Professional admin panel
- ✅ Team fairness metrics and Gini coefficient
- ✅ Real-time driver status and workload
- ✅ Interactive assignment calculator
- ✅ Performance analytics and trends
- ✅ System health monitoring
- ✅ TypeScript for type safety
- ✅ Responsive design with Tailwind CSS

#### 3. **FastAPI Backend** (AI Engine)
- ✅ 10+ REST endpoints
- ✅ 8-factor scoring algorithm
- ✅ Explainable AI with natural language reasoning
- ✅ PostgreSQL + Redis for production data
- ✅ Interactive Swagger documentation
- ✅ Comprehensive API logging

### 🤖 **Advanced Algorithm**

- **8-Factor Scoring**: Capacity, Distance, Experience, Fairness, Burnout, Efficiency, Weather, Property Fit
- **Fairness Optimization**: Gini coefficient targeting < 0.3
- **Recovery Mode**: Automatic detection of overworked drivers
- **Catch-up Mode**: Equalizes workload for underutilized drivers
- **Weather Adaptation**: Matches driver experience with conditions
- **Multi-algorithm Support**: Hungarian (optimal) or Greedy (fast)

### 📊 **Data Visualization**

- Fairness rings and KPI cards
- Workload distribution bar charts
- Driver burnout indicators
- Historical trend analysis
- Team performance dashboards

### 🔐 **Security & Transparency**

- Driver transparency views
- Assignment explanations in natural language
- Performance metrics per driver
- Historical fairness tracking
- Contest/appeal system for drivers

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────┐
│              USER INTERFACES                         │
├─────────────────────┬─────────────────────────────┤
│ Flutter Dashboard   │ Next.js Dashboard           │
│ (Mobile/Web/Offline)│ (Web Only)                  │
└─────────┬───────────┴──────────────┬──────────────┘
          │                          │
          └──────────────┬───────────┘
                         │
                         ▼
          ┌──────────────────────────┐
          │   FastAPI Backend (8000) │
          │ - Assignment Engine      │
          │ - Fairness Calculation   │
          │ - Explainable AI         │
          └─────┬─────────────┬──────┘
                │             │
       ┌────────▼──┐   ┌─────▼─────────┐
       │PostgreSQL │   │ Redis Cache   │
       │ Database  │   │ (Performance) │
       └───────────┘   └───────────────┘
                │
                ▼
          ┌──────────────┐
          │ JSON Exports │
          │ (mock_data/) │
          └──────────────┘
```

### 📡 Data Flow

- **Online**: User Interface → API → Database → Response
- **Offline**: User Interface → Local JSON → Instant Display
- **Hybrid**: Try API → Fallback to JSON on failure

---

## 🛠️ Technology Stack

### Frontend
- **Flutter** 3.16+ - Cross-platform mobile & web
- **Next.js** 16 - Modern React framework
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **fl_chart** - Data visualization
- **Material Design 3** - Design system

### Backend
- **FastAPI** 0.104+ - Modern Python web framework
- **PostgreSQL** 15+ - Relational database
- **Redis** - In-memory caching
- **Pydantic** - Data validation
- **SQLAlchemy** - ORM
- **Scipy** - Scientific computing (Hungarian algorithm)

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration

---

## 📦 Setup Instructions

### Prerequisites

- **Python** 3.10+
- **Node.js** 18+
- **Flutter** 3.16+
- **Docker** 20+ (optional, for containerized deployment)
- **PostgreSQL** 15+ (optional, if not using Docker)

### 1. Clone Repository

```bash
git clone https://github.com/hariharan1610T/fair-dispatch.git
cd fair-dispatch
```

### 2. Backend Setup

```bash
cd backend/algorithm

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
python -m app.scripts.seed_sample_data

# Start backend
python -m app.main
# API available at http://localhost:8000
# Docs at http://localhost:8000/docs
```

### 3. Frontend (Next.js) Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
# Dashboard available at http://localhost:3000
```

### 4. Frontend (Flutter) Setup

```bash
cd frontend_flutter

# Get dependencies
flutter pub get

# Run on web
flutter run -d chrome

# Or run on mobile
flutter run -d ios      # iOS simulator
flutter run -d android  # Android emulator
```

### 5. Docker Setup (All-in-One)

```bash
docker-compose up -d

# Services will be available at:
# - Backend API: http://localhost:8000
# - Next.js Dashboard: http://localhost:3000
# - PostgreSQL: localhost:5432
```

---

## 📚 API Documentation

### Interactive Documentation

Visit `http://localhost:8000/docs` (Swagger UI) or `http://localhost:8000/redoc` (ReDoc)

### Key Endpoints

#### Assignments
- `POST /api/v1/assignments/calculate` - Calculate optimal assignments
- `POST /api/v1/assignments/batch` - Batch assign all pending jobs
- `GET /api/v1/assignments/{id}` - Get specific assignment

#### Metrics
- `GET /api/v1/metrics/fairness` - Get fairness metrics
- `GET /api/v1/metrics/team-dashboard` - Team overview

#### Drivers
- `GET /api/v1/drivers/available` - List available drivers
- `GET /api/v1/drivers/{id}` - Get driver details
- `GET /api/v1/drivers/{id}/workload` - Get driver workload

#### Jobs
- `GET /api/v1/jobs/pending` - List pending jobs
- `GET /api/v1/jobs/{id}` - Get job details

#### Transparency
- `GET /api/v1/transparency/driver/{id}/fairness-score` - Fairness score
- `GET /api/v1/transparency/driver/{id}/explanation` - Assignment explanation
- `POST /api/v1/transparency/driver/{id}/contest` - Contest assignment

#### Health
- `GET /health` - Service health check

### Example Requests

```bash
# Get available drivers
curl http://localhost:8000/api/v1/drivers/available

# Calculate assignments
curl -X POST http://localhost:8000/api/v1/assignments/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "job_ids": ["job_001", "job_002"],
    "driver_ids": ["driver_001", "driver_002"],
    "weights": {
      "capacity": 0.15,
      "distance": 0.15,
      "experience": 0.15,
      "fairness": 0.20,
      "burnout": 0.15,
      "efficiency": 0.10,
      "weather": 0.05,
      "property_fit": 0.05
    }
  }'

# Get fairness metrics
curl http://localhost:8000/api/v1/metrics/fairness
```

---

## 📁 Project Structure

```
fair-dispatch/
├── backend/
│   ├── algorithm/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── algorithm.py          # Main assignment algorithm
│   │   │   │   ├── scoring.py            # 8-factor scoring engine
│   │   │   │   ├── explainable_algorithm.py # AI explanations
│   │   │   │   └── fairness_mechanism.py # Fairness logic
│   │   │   ├── api/
│   │   │   │   ├── routes.py             # Main API endpoints
│   │   │   │   └── transparency_routes.py # Transparency endpoints
│   │   │   ├── models/
│   │   │   │   └── schemas.py            # Pydantic models
│   │   │   ├── services/
│   │   │   │   ├── database_service.py   # Database operations
│   │   │   │   ├── cache_service.py      # Redis caching
│   │   │   │   └── weather_service.py    # Weather integration
│   │   │   ├── main.py                   # FastAPI app
│   │   │   └── scripts/
│   │   │       └── seed_sample_data.py   # Sample data generation
│   │   ├── requirements.txt
│   │   └── .env.example
│   └── database/
│       └── schema.sql                    # PostgreSQL schema
│
├── frontend/
│   ├── app/
│   │   ├── admin/                        # Admin dashboard
│   │   ├── team/                         # Team metrics
│   │   ├── driver/                       # Driver views
│   │   ├── assignments/                  # Assignment calculator
│   │   ├── analytics/                    # Analytics dashboard
│   │   ├── monitoring/                   # System monitoring
│   │   └── page.tsx                      # Home page
│   ├── components/
│   │   ├── ui/                           # UI components
│   │   ├── admin/                        # Admin components
│   │   ├── driver/                       # Driver components
│   │   ├── team/                         # Team components
│   │   └── calculator/                   # Calculator components
│   ├── services/
│   │   ├── api.ts                        # API client
│   │   ├── assignments.ts                # Assignment service
│   │   └── fairness.ts                   # Fairness service
│   ├── hooks/
│   │   ├── useJobs.ts                    # Jobs hook (with offline)
│   │   ├── useDrivers.ts                 # Drivers hook (with offline)
│   │   └── useCalculateAssignments.ts    # Calc hook (with offline)
│   ├── data/
│   │   └── offlineData.ts                # Offline fallback JSON
│   ├── types/                            # TypeScript definitions
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.ts
│   └── tailwind.config.ts
│
├── frontend_flutter/
│   ├── lib/
│   │   ├── models/                       # Data models
│   │   ├── core/
│   │   │   ├── services/                 # API clients
│   │   │   ├── constants/                # Configuration
│   │   │   └── widgets/                  # Shared widgets
│   │   ├── features/
│   │   │   ├── home/                     # Home screen
│   │   │   ├── delivery_partners/        # Drivers list & dashboard
│   │   │   ├── dashboard/                # Dashboard screen
│   │   │   ├── profile/                  # Profile screen
│   │   │   └── *.dart
│   │   ├── app.dart                      # App configuration
│   │   ├── main.dart                     # Entry point
│   │   └── routes/                       # Navigation
│   ├── pubspec.yaml
│   └── pubspec.lock
│
├── docs/
│   ├── ALGORITHM.md                      # Algorithm details
│   ├── FAIRNESS.md                       # Fairness methodology
│   ├── API.md                            # API reference
│   ├── DEPLOYMENT.md                     # Deployment guide
│   ├── DASHBOARD.md                      # Dashboard guide
│   └── UI_DESIGN.md                      # UI design system
│
├── docker-compose.yml                    # Docker configuration
├── Dockerfile.algorithm                  # Backend Docker image
├── .env.example                          # Environment template
├── README.md                             # This file
├── LICENSE                               # MIT License
└── .gitignore
```

---

## ⚙️ Configuration

### Environment Variables

Create `.env` file in project root:

```bash
# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/fair_dispatch
SQLALCHEMY_ECHO=False

# Redis
REDIS_URL=redis://localhost:6379

# API
API_HOST=0.0.0.0
API_PORT=8000
API_RELOAD=True

# Algorithm Weights (must sum to 1.0)
WEIGHT_CAPACITY=0.15
WEIGHT_DISTANCE=0.15
WEIGHT_EXPERIENCE=0.15
WEIGHT_FAIRNESS=0.20
WEIGHT_BURNOUT=0.15
WEIGHT_EFFICIENCY=0.10
WEIGHT_WEATHER=0.05
WEIGHT_PROPERTY_FIT=0.05

# Thresholds
FAIRNESS_THRESHOLD=0.3
BURNOUT_THRESHOLD=0.7
RECOVERY_MODE_BURNOUT=0.75

# External APIs
OPENWEATHER_API_KEY=your_api_key
```

### Scoring Configuration

Modify algorithm weights in `.env`:

```bash
# Example: Emphasize fairness over burnout
WEIGHT_FAIRNESS=0.30
WEIGHT_BURNOUT=0.10
# Ensure total = 1.0
```

---

## 🚀 Deployment

### Development Deployment

```bash
docker-compose up -d
```

### Production Deployment

See [DEPLOYMENT.md](docs/DEPLOYMENT.md) for:
- Cloud deployment (AWS, GCP, Azure)
- Kubernetes configuration
- CI/CD pipeline setup
- Security hardening
- Monitoring and logging
- Backup strategies

### Database Backup

```bash
# Backup
pg_dump fair_dispatch > backup.sql

# Restore
psql fair_dispatch < backup.sql
```

---

## 🧪 Testing

### Backend Tests

```bash
cd backend/algorithm
pytest tests/
pytest tests/ -v  # Verbose
pytest tests/test_core.py  # Specific test file
```

### Sample Data

Pre-loaded sample data includes:
- 30 drivers with varied experience and capacity
- 100 delivery jobs with different priorities
- 7 days of historical workload data
- Complete fairness metrics

Load sample data:

```bash
cd backend/algorithm
python -m app.scripts.seed_sample_data
```

---

## 📖 Documentation

### Core Documentation

- **[ALGORITHM.md](docs/ALGORITHM.md)** - Deep dive into assignment algorithm and scoring logic
- **[FAIRNESS.md](docs/FAIRNESS.md)** - Fairness methodology and Gini coefficient explanation
- **[API.md](docs/API.md)** - Complete API reference with examples
- **[DEPLOYMENT.md](docs/DEPLOYMENT.md)** - Production deployment guide
- **[DASHBOARD.md](docs/DASHBOARD.md)** - Dashboard features and usage
- **[UI_DESIGN.md](docs/UI_DESIGN.md)** - UI design system and components

### Additional Resources

- **Backend README**: `backend/algorithm/README.md`
- **Frontend README**: `frontend/README.md`
- **Flutter App README**: `frontend_flutter/README.md`
- **API Swagger Docs**: `http://localhost:8000/docs`

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines

- Use type hints in Python (PEP 484)
- Use TypeScript for JavaScript/React
- Follow Dart style guide for Flutter
- Write unit tests for new features
- Update documentation for API changes

---

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

---

## 📞 Support & Contact

- **GitHub Issues**: [Report bugs](https://github.com/hariharan1610T/fair-dispatch/issues)
- **Email**: support@fair-dispatch.com
- **Documentation**: See `/docs` folder for comprehensive guides

---

## 🎯 Project Goals

✅ Provide fair and transparent delivery route assignments  
✅ Prevent driver burnout through intelligent workload distribution  
✅ Maintain team fairness with Gini coefficient < 0.3  
✅ Offer explainable AI decisions in natural language  
✅ Support multiple user interfaces (mobile, web, admin)  
✅ Enable offline functionality with graceful degradation  
✅ Production-ready with comprehensive documentation  

---

**Last Updated**: February 2026  
**Version**: 2.0.0  
**Status**: Production Ready
