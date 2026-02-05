# Fair Dispatch - Flutter Delivery Person Dashboard

A cross-platform Flutter application for the Fair Dispatch delivery management system, designed specifically for delivery drivers and personnel. This app provides real-time access to assignments, workload metrics, fairness tracking, and route information. The app supports both **live backend integration** (PostgreSQL + FastAPI) and **offline demo mode** (JSON files) for maximum flexibility.

## Overview

This Flutter delivery person dashboard app provides delivery drivers with a comprehensive view of their work assignments, performance metrics, and team fairness data. It features a **dual-mode architecture** that allows seamless switching between:

1. **Live Backend Mode**: Real-time data from FastAPI backend connected to PostgreSQL database and Redis cache
2. **Offline/Demo Mode**: Static JSON data for testing, demonstrations, or offline usage
3. **Hybrid Mode** (Recommended): Automatic fallback from backend to JSON when connectivity is unavailable

The app is optimized for mobile and tablet devices while maintaining full cross-platform support for web and desktop.

## Features

### ✨ Core Features for Delivery Drivers

- **Personal Dashboard Overview**: 
  - View your current assignments and pending deliveries
  - Track your workload compared to team averages
  - Monitor your fairness score and performance metrics
  - Real-time updates on new assignments

- **Assignment Management**:
  - View detailed delivery job information (packages, destinations, routes)
  - See explainable AI reasoning for each assignment
  - Access route information and delivery time windows
  - Filter jobs by status (pending, assigned, in-progress, completed)

- **Fairness & Workload Tracking**:
  - Animated fairness score ring showing your standing
  - View team-wide fairness metrics and Gini coefficient
  - Track your daily/weekly deliveries vs. team average
  - Monitor burnout scores and recovery recommendations

- **Driver List & Team View**:
  - See all active drivers and their current status
  - View team capacity and workload distribution
  - Compare experience levels and performance ratings
  - Visualize driver locations (future feature)

### 📊 Dual Data Source Architecture

The app's **unique hybrid architecture** allows it to work in three distinct modes:

1. **Hybrid Mode** (Default & Recommended):
   - Automatically tries to connect to backend API first
   - Falls back to local JSON files if API is unavailable
   - Provides best user experience with maximum resilience

2. **API-Only Mode** (Production):
   - Connects exclusively to FastAPI backend
   - Real-time data from PostgreSQL database
   - Requires active backend and network connection

3. **JSON-Only Mode** (Demo/Offline):
   - Uses only local JSON files from `assets/mock_data/`
   - Perfect for demonstrations without backend
   - Ideal for testing UI/UX changes
   - No network or database required

**Switch modes dynamically** via the data source selector in the app's top-right menu (cloud icon for API, folder icon for JSON, sync icon for hybrid).

### 🎨 UI/UX Highlights

- **Material Design 3**: Modern, consistent UI following Material Design guidelines
- **Animations**: Smooth transitions and loading animations
- **Responsive Layout**: Adapts to mobile, tablet, and desktop screens
- **Dark Mode Support**: Automatic theme switching based on system preferences
- **Accessibility**: Screen reader compatible with proper semantic labels
- **Intuitive Navigation**: Tab-based interface with Overview, Drivers, Jobs, and Assignments sections
- **Real-time Data Source Indicator**: Visual feedback showing current data mode (API/JSON/Hybrid)

## Data Source Switching: JSON or PostgreSQL

### Understanding the Dual-Mode Architecture

The Fair Dispatch Flutter app uses a **flexible data service layer** that abstracts the data source, allowing the same UI and business logic to work with either:

1. **PostgreSQL Database** (via FastAPI backend)
2. **JSON Files** (local mock data)

This architecture is implemented in `/lib/services/data_service.dart` and provides three operating modes:

#### Mode 1: Hybrid (Default - Recommended for Development)

```dart
DataSourceMode.hybrid
```

**How it works:**
- App attempts to fetch data from FastAPI backend first
- If backend is unreachable (connection error, timeout, server down), automatically falls back to JSON
- Provides best development experience with zero configuration
- Ensures app always works, even when backend is unavailable

**Use cases:**
- Development when backend may be intermittently available
- Testing without requiring backend setup
- Demonstrations with optional live data
- Production deployments with offline fallback capability

#### Mode 2: API-Only (Production)

```dart
DataSourceMode.apiOnly
```

**How it works:**
- Exclusively uses FastAPI backend API endpoints
- All data comes from PostgreSQL database
- Throws errors if backend is unavailable (no fallback)

**Use cases:**
- Production deployments with guaranteed backend availability
- When you need real-time data synchronization
- Testing backend integration specifically
- When JSON fallback is not desired

**Backend Requirements:**
- FastAPI server running on `http://localhost:8000` (or configured URL)
- PostgreSQL database with delivery data
- Redis cache for performance (optional but recommended)

#### Mode 3: JSON-Only (Demo/Offline)

```dart
DataSourceMode.jsonOnly
```

**How it works:**
- Uses only local JSON files from `assets/mock_data/`
- Never attempts to connect to backend
- All data is static and pre-loaded

**Use cases:**
- Demonstrations without backend infrastructure
- Offline testing and development
- UI/UX testing and design iterations
- Showcasing app features without database
- Training and onboarding scenarios

**JSON Files Required:**
- `assets/mock_data/drivers.json` - Driver profiles and status
- `assets/mock_data/jobs.json` - Delivery jobs and routes
- `assets/mock_data/assignments.json` - Job-to-driver assignments
- `assets/mock_data/fairness_metrics.json` - Team fairness data
- `assets/mock_data/workload_metrics.json` - Historical workload data

### Switching Data Modes

#### Option 1: In-App UI Toggle (Runtime)

The easiest way to switch modes is using the built-in UI toggle:

1. Launch the app
2. Click the **data source icon** in the top-right corner of the app bar
3. Select your preferred mode:
   - 🔄 **Hybrid (API + JSON)** - Try API, fallback to JSON
   - ☁️ **API Only** - Backend only
   - 📁 **JSON Only (Demo)** - Offline mode
4. Data automatically reloads in the new mode

#### Option 2: Code Configuration (Build-time)

Edit `/lib/services/data_service.dart` to set the default mode:

```dart
class DataService {
  // Change default mode here
  DataSourceMode _mode = DataSourceMode.hybrid;  // or apiOnly, or jsonOnly
  
  // ... rest of implementation
}
```

Or set the mode programmatically in your app initialization:

```dart
// In main.dart or dashboard_screen.dart
final dataService = DataService();
dataService.setMode(DataSourceMode.jsonOnly);  // Force JSON-only mode
```

#### Option 3: Environment Configuration (Future Enhancement)

For production deployments, you can add environment-based configuration:

```dart
// Proposed: lib/config/app_config.dart
class AppConfig {
  static DataSourceMode get dataMode {
    const mode = String.fromEnvironment('DATA_MODE', defaultValue: 'hybrid');
    switch (mode) {
      case 'api':
        return DataSourceMode.apiOnly;
      case 'json':
        return DataSourceMode.jsonOnly;
      default:
        return DataSourceMode.hybrid;
    }
  }
}
```

Then build with:
```bash
flutter run --dart-define=DATA_MODE=json    # JSON-only mode
flutter run --dart-define=DATA_MODE=api     # API-only mode
flutter run --dart-define=DATA_MODE=hybrid  # Hybrid mode (default)
```

### Implementation Pattern: Clean Architecture

The data service abstraction follows clean architecture principles:

```
┌─────────────────────────────────────────┐
│         UI Layer (Widgets/Screens)      │
│  - DashboardScreen                      │
│  - DriverListWidget                     │
│  - JobListWidget                        │
└──────────────┬──────────────────────────┘
               │
               │ Uses
               ▼
┌─────────────────────────────────────────┐
│      Service Layer (DataService)        │
│  - getDrivers()                         │
│  - getJobs()                            │
│  - getAssignments()                     │
│  - getFairnessMetrics()                 │
└──────────┬─────────────┬────────────────┘
           │             │
    Mode?  │             │  Mode?
           ▼             ▼
   ┌──────────┐   ┌──────────┐
   │   API    │   │   JSON   │
   │ Provider │   │ Provider │
   └────┬─────┘   └────┬─────┘
        │              │
        ▼              ▼
  ┌──────────┐   ┌──────────┐
  │ FastAPI  │   │  Local   │
  │ Backend  │   │  Files   │
  │    +     │   │ (assets) │
  │PostgreSQL│   │          │
  └──────────┘   └──────────┘
```

**Benefits:**
- Single source of truth for data access
- UI code doesn't know or care about data source
- Easy to add new data sources (e.g., GraphQL, WebSockets)
- Testable with mock implementations
- No code duplication between modes

## Architecture & Code Structure

### Project Structure

```
frontend_flutter/
├── lib/
│   ├── main.dart                           # App entry point, theme config
│   │
│   ├── models/                             # Data models (match backend schemas)
│   │   ├── delivery_models.dart            # DeliveryPerson, DeliveryJob, Location
│   │   ├── assignment_models.dart          # Assignment, ScoreBreakdown, Explanation
│   │   └── fairness_models.dart            # TeamFairnessReport, WorkloadEntry
│   │
│   ├── services/                           # Data access layer
│   │   └── data_service.dart               # Unified data service (API + JSON)
│   │
│   ├── screens/                            # Main application screens
│   │   └── dashboard_screen.dart           # Main driver dashboard (4 tabs)
│   │
│   └── widgets/                            # Reusable UI components
│       ├── fairness_ring_widget.dart       # Animated fairness score ring
│       ├── stat_card_widget.dart           # KPI metric cards
│       ├── workload_chart_widget.dart      # Driver workload visualization
│       ├── driver_list_widget.dart         # Driver list with status
│       ├── job_list_widget.dart            # Delivery jobs list
│       └── assignment_card_widget.dart     # Assignment details with AI explanation
│
├── assets/                                 # Static assets
│   └── mock_data/                          # JSON files for offline mode (symlink)
│       ├── drivers.json                    # 10 sample drivers
│       ├── jobs.json                       # 12 sample jobs
│       ├── assignments.json                # 5 sample assignments
│       ├── fairness_metrics.json           # Team fairness report
│       └── workload_metrics.json           # 70 historical workload entries
│
├── test/                                   # Unit and widget tests
├── pubspec.yaml                            # Dependencies and asset configuration
└── README.md                               # This file

Note: assets/mock_data/ is a symlink to ../../mock_data/
```

### Data Flow Architecture

#### JSON Data Flow (Offline Mode)

```
User Action (e.g., View Jobs)
    ↓
DashboardScreen._loadData()
    ↓
DataService.getJobs()
    ↓
DataService._loadJobsFromJson()
    ↓
rootBundle.loadString('assets/mock_data/jobs.json')
    ↓
JSON Parsing: json.decode()
    ↓
Model Deserialization: DeliveryJob.fromJson()
    ↓
Return List<DeliveryJob>
    ↓
UI Update: setState() → Render JobListWidget
```

#### API Data Flow (Live Backend Mode)

```
User Action (e.g., View Jobs)
    ↓
DashboardScreen._loadData()
    ↓
DataService.getJobs()
    ↓
DataService._loadJobsFromApi()
    ↓
HTTP GET http://localhost:8000/api/v1/jobs/pending
    ↓
FastAPI Backend
    ↓
PostgreSQL Query: SELECT * FROM delivery_jobs WHERE status='pending'
    ↓
JSON Response
    ↓
Model Deserialization: DeliveryJob.fromJson()
    ↓
Return List<DeliveryJob>
    ↓
UI Update: setState() → Render JobListWidget
```

#### Hybrid Mode Data Flow (Automatic Fallback)

```
User Action
    ↓
DataService.getJobs() with mode=hybrid
    ↓
Try: _loadJobsFromApi()
    │
    ├─ Success → Return API Data
    │
    └─ Failure (timeout, network error, 500 error)
        ↓
        Catch Exception
        ↓
        Fallback: _loadJobsFromJson()
        ↓
        Return JSON Data (with console warning)
```

### Key Classes and Responsibilities

#### DataService (`lib/services/data_service.dart`)

**Purpose**: Unified data access layer supporting multiple data sources

**Key Methods:**
- `getDrivers()` → `List<DeliveryPerson>` - Fetch all drivers
- `getJobs()` → `List<DeliveryJob>` - Fetch pending/assigned jobs
- `getAssignments()` → `List<Assignment>` - Fetch job assignments with AI explanations
- `getFairnessMetrics()` → `TeamFairnessReport` - Fetch team fairness data
- `getWorkloadMetrics({driverId})` → `List<WorkloadEntry>` - Fetch workload history
- `checkApiHealth()` → `bool` - Health check for backend availability
- `setMode(DataSourceMode)` - Switch data source mode

**Internal Methods (Private):**
- `_loadDriversFromJson()` / `_loadDriversFromApi()`
- `_loadJobsFromJson()` / `_loadJobsFromApi()`
- `_loadAssignmentsFromJson()` / `_loadAssignmentsFromApi()`
- `_loadFairnessFromJson()` / `_loadFairnessFromApi()`
- `_loadWorkloadFromJson()` / `_loadWorkloadFromApi()`

**Configuration:**
```dart
static const String baseUrl = 'http://localhost:8000';  // Backend API URL
static const Duration timeout = Duration(seconds: 10);  // Request timeout
```

#### DashboardScreen (`lib/screens/dashboard_screen.dart`)

**Purpose**: Main screen with tabbed interface for drivers

**Tabs:**
1. **Overview**: Fairness metrics, KPIs, workload chart
2. **Drivers**: List of all drivers with status
3. **Jobs**: Delivery jobs (pending and assigned)
4. **Assignments**: Detailed assignment view with AI explanations

**Features:**
- Pull-to-refresh on all tabs
- Data source mode selector (API/JSON/Hybrid toggle)
- Error handling with retry mechanism
- Loading states with progress indicators
- Empty state messages

#### Models

All models mirror backend Pydantic schemas and PostgreSQL database structure:

**DeliveryPerson** - Driver profile
- Properties: id, name, experienceLevel, maxCapacity, currentLocation, burnoutScore, etc.
- Methods: `capacityUtilization`, `experienceLevelText`, `burnoutStatus`

**DeliveryJob** - Delivery assignment
- Properties: id, packages, destination, propertyType, routeDifficulty, priority, etc.
- Methods: `difficultyText`, `priorityText`, `statusColor`

**Assignment** - Job-to-driver assignment with AI reasoning
- Properties: jobId, personId, score, scoreBreakdown, explanation, status
- Nested: ScoreBreakdown (capacity, distance, experience scores), Explanation (reasoning)

**TeamFairnessReport** - System-wide fairness metrics
- Properties: date, totalDrivers, giniCoefficient, fairnessMetrics, alerts, recommendations
- Nested: DriverFairnessMetric (individual driver fairness scores)

## Tech Stack

- **Framework**: Flutter 3.10+
- **Language**: Dart 3.0+
- **HTTP Client**: http package (REST API communication)
- **Charts**: fl_chart, syncfusion_flutter_charts (data visualization)
- **Date Formatting**: intl package
- **Local Storage**: shared_preferences (caching and settings)
- **State Management**: StatefulWidget (for screen-level state)

**Backend Stack (When Using Live Mode):**
- **API**: FastAPI (Python)
- **Database**: PostgreSQL 14+
- **Cache**: Redis 6+ (optional, for performance)
- **Authentication**: JWT (future implementation)

## Getting Started

### Prerequisites

1. **Flutter SDK**: Install Flutter 3.10 or later
   ```bash
   # macOS (using Homebrew)
   brew install flutter
   
   # Or download from https://flutter.dev/docs/get-started/install
   
   # Verify installation
   flutter --version
   ```

2. **Flutter Doctor**: Verify your development environment
   ```bash
   flutter doctor
   # Should show checkmarks for Flutter, Dart, and your target platforms
   ```

3. **Code Editor** (Choose one):
   - **VS Code** with Flutter and Dart extensions (recommended)
   - **Android Studio** with Flutter plugin
   - **IntelliJ IDEA** with Flutter plugin

4. **Platform-Specific Requirements**:
   
   **For Android:**
   - Android Studio with Android SDK
   - Android Emulator or physical device
   
   **For iOS:**
   - macOS with Xcode 14+
   - iOS Simulator or physical device
   - CocoaPods: `sudo gem install cocoapods`
   
   **For Web:**
   - Chrome browser (for development)
   
   **For Desktop:**
   - Platform-specific build tools (automatically configured by Flutter)

5. **Backend (Optional - Only for Live/API Mode)**:
   - FastAPI backend running on `http://localhost:8000`
   - PostgreSQL database with delivery data
   - See [Backend Setup Guide](#backend-setup-for-live-mode) below

### Installation

1. **Navigate to Flutter app directory**:
   ```bash
   cd frontend_flutter
   ```

2. **Install dependencies**:
   ```bash
   flutter pub get
   ```
   
   This will download all required packages specified in `pubspec.yaml`.

3. **Verify assets are available**:
   ```bash
   ls -la assets/mock_data/
   # Should show: drivers.json, jobs.json, assignments.json, etc.
   ```
   
   The `assets/mock_data/` directory is a symlink to `../../mock_data/`. If it's missing:
   ```bash
   cd assets
   ln -s ../../mock_data mock_data
   ```

4. **Configure API endpoint** (Optional - for API mode):
   
   Edit `lib/services/data_service.dart`:
   ```dart
   static const String baseUrl = 'http://localhost:8000';  // Change to your backend URL
   ```
   
   Or for production:
   ```dart
   static const String baseUrl = 'https://api.yourdomain.com';
   ```

### Running the App

#### Quick Start (JSON-Only Demo Mode)

The fastest way to try the app without any backend setup:

```bash
# Run on Chrome (web)
flutter run -d chrome

# Or on any connected device
flutter run
```

The app will automatically start in **Hybrid mode**, and since no backend is running, it will fall back to JSON data. You can also force JSON-only mode by clicking the data source icon (top-right) and selecting "JSON Only (Demo)".

#### Running with Different Data Modes

**Option 1: Default Hybrid Mode (Recommended)**
```bash
flutter run -d chrome
# App tries API first, falls back to JSON if unavailable
```

**Option 2: Force JSON-Only Mode (Demo/Offline)**
```bash
flutter run -d chrome
# Then in app: Click data source icon → Select "JSON Only (Demo)"
# Or set DataSourceMode.jsonOnly in code
```

**Option 3: API-Only Mode (Live Backend Required)**
```bash
# First, ensure backend is running:
cd backend/algorithm
python -m app.main
# Backend should be at http://localhost:8000

# Then run Flutter app:
cd frontend_flutter
flutter run -d chrome
# In app: Click data source icon → Select "API Only"
```

#### Platform-Specific Run Commands

**Web (Chrome - Recommended for Development)**
```bash
flutter run -d chrome
```

**Web (with custom port)**
```bash
flutter run -d chrome --web-port=8080
```

**Android Emulator**
```bash
# Start emulator first, then:
flutter run -d android
```

**Android Physical Device**
```bash
# Enable USB debugging on device, connect via USB, then:
flutter run -d android
```

**iOS Simulator**
```bash
flutter run -d ios
# Or specify simulator:
flutter run -d "iPhone 14 Pro"
```

**iOS Physical Device**
```bash
# Connect device via USB or WiFi, then:
flutter run -d ios
```

**macOS Desktop**
```bash
flutter run -d macos
```

**Linux Desktop**
```bash
flutter run -d linux
```

**Windows Desktop**
```bash
flutter run -d windows
```

**List All Available Devices**
```bash
flutter devices
# Shows all connected devices and emulators
```

### Backend Setup for Live Mode

To use the app with live PostgreSQL data via the FastAPI backend:

#### 1. Set Up Backend (Required for API Mode)

```bash
# Navigate to backend directory
cd backend/algorithm

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your PostgreSQL and Redis credentials

# Run database migrations (if applicable)
# alembic upgrade head

# Start FastAPI server
python -m app.main
```

Backend should now be running at `http://localhost:8000`

#### 2. Verify Backend is Running

```bash
# Check health endpoint
curl http://localhost:8000/health

# Should return: {"status": "healthy"}

# Check drivers endpoint
curl http://localhost:8000/api/v1/drivers/available

# Should return JSON array of drivers
```

#### 3. Set Up PostgreSQL (If Not Already Running)

**Using Docker (Recommended):**
```bash
cd /path/to/fair-dispatch
docker-compose up -d postgres redis

# Verify database is running
docker ps | grep postgres
```

**Manual PostgreSQL Setup:**
```bash
# Install PostgreSQL
# macOS: brew install postgresql
# Ubuntu: sudo apt-get install postgresql

# Create database
createdb fair_dispatch

# Run schema and seed files
psql -d fair_dispatch -f backend/database/schema.sql
psql -d fair_dispatch -f backend/database/seed.sql
```

#### 4. Run Flutter App with Backend

```bash
cd frontend_flutter

# Run in hybrid mode (will use API now that backend is available)
flutter run -d chrome
```

You should now see live data from PostgreSQL in the app!

### Switching Between Data Modes at Runtime

1. **Launch the app** (any platform)
2. Look for the **data source icon** in the top-right corner:
   - 🔄 Sync icon = Hybrid mode (current)
   - ☁️ Cloud icon = API-only mode (current)
   - 📁 Folder icon = JSON-only mode (current)
3. **Click the icon** to open the data source menu
4. **Select your desired mode**:
   - "Hybrid (API + JSON)" - Recommended
   - "API Only" - Live backend required
   - "JSON Only (Demo)" - Works offline
5. **Data reloads automatically** in the new mode

### Hot Reload for Development

Flutter's hot reload feature allows instant UI updates without restarting the app:

```bash
# While app is running, press:
r  # Hot reload (preserves app state)
R  # Hot restart (resets app state)
q  # Quit

# Or use IDE buttons/shortcuts
```

**Pro tip:** Change UI code, save file, and see changes instantly in ~1 second!

## JSON Data Structure and Requirements

### Overview of Mock Data Files

The app uses five JSON files for offline/demo mode, all located in `assets/mock_data/`:

1. **drivers.json** - Delivery driver profiles
2. **jobs.json** - Delivery jobs and routes
3. **assignments.json** - Job assignments with AI explanations
4. **fairness_metrics.json** - Team fairness report
5. **workload_metrics.json** - Historical workload data

These files are **symbolic links** to `../../mock_data/` to share data across the project. See [Mock Data README](../../mock_data/README.md) for detailed schemas.

### Required JSON Schemas

#### 1. drivers.json

**Minimum Required Fields:**

```json
[
  {
    "id": "string",                    // Unique driver ID (required)
    "name": "string",                  // Driver name (required)
    "experience_level": integer,       // 1-10 scale (required)
    "max_capacity": integer,           // Max packages (required)
    "current_location": {              // Driver location (required)
      "latitude": float,
      "longitude": float,
      "address": "string (optional)"
    },
    "shift_start": "HH:MM:SS",        // Shift start time (required)
    "shift_end": "HH:MM:SS",          // Shift end time (required)
    "burnout_score": float,            // 0.0-1.0 (required)
    "performance_rating": float,       // 0.0-1.0 (required)
    "current_load": integer,           // Current packages (required)
    "is_available": boolean            // Availability status (required)
  }
]
```

**Example:**
```json
[
  {
    "id": "driver_001",
    "name": "Alice Johnson",
    "experience_level": 8,
    "max_capacity": 200,
    "current_location": {
      "latitude": 40.7128,
      "longitude": -74.0060,
      "address": "123 Main St, New York, NY"
    },
    "shift_start": "08:00:00",
    "shift_end": "17:00:00",
    "burnout_score": 0.2,
    "performance_rating": 0.9,
    "current_load": 45,
    "is_available": true
  }
]
```

#### 2. jobs.json

**Minimum Required Fields:**

```json
[
  {
    "id": "string",                       // Unique job ID (required)
    "packages": integer,                  // Number of packages (required)
    "destination": {                      // Delivery location (required)
      "latitude": float,
      "longitude": float,
      "address": "string"
    },
    "property_type": "string",            // "house"|"apartment"|"business" (required)
    "route_distance": float,              // Distance in km (required)
    "estimated_time": integer,            // Time in minutes (required)
    "route_difficulty": float,            // 0.0-1.0 scale (required)
    "priority": integer,                  // 1-5 scale (required)
    "time_window_start": "ISO 8601",     // Delivery window start (required)
    "time_window_end": "ISO 8601",       // Delivery window end (required)
    "special_requirements": [string],     // Array of requirements (optional)
    "status": "string"                    // "pending"|"assigned"|"in_progress"|"completed" (required)
  }
]
```

**Example:**
```json
[
  {
    "id": "job_001",
    "packages": 15,
    "destination": {
      "latitude": 40.7580,
      "longitude": -73.9855,
      "address": "456 Park Ave, New York, NY"
    },
    "property_type": "apartment",
    "route_distance": 8.5,
    "estimated_time": 45,
    "route_difficulty": 0.6,
    "priority": 3,
    "time_window_start": "2026-02-05T10:00:00",
    "time_window_end": "2026-02-05T14:00:00",
    "special_requirements": ["requires_signature", "fragile"],
    "status": "pending"
  }
]
```

#### 3. assignments.json

**Minimum Required Fields:**

```json
[
  {
    "job_id": "string",                   // References job ID (required)
    "person_id": "string",                // References driver ID (required)
    "score": float,                       // Overall match score 0.0-1.0 (required)
    "score_breakdown": {                  // Detailed scoring (required)
      "capacity_score": float,
      "distance_score": float,
      "experience_score": float,
      "fairness_score": float,
      "burnout_score": float,
      "efficiency_score": float,
      "weather_score": float,
      "property_fit_score": float,
      "total_score": float,
      "weights": {                        // Factor weights (required)
        "capacity": float,
        "distance": float,
        "experience": float,
        "fairness": float,
        "burnout": float,
        "efficiency": float,
        "weather": float,
        "property_fit": float
      }
    },
    "explanation": {                      // AI explanation (required)
      "primary_reason": "string",
      "contributing_factors": [string],
      "fairness_context": "string",
      "alternatives_considered": [
        {
          "person_id": "string",
          "score": float,
          "reason": "string"
        }
      ],
      "driver_benefit": "string",
      "team_impact": "string"
    },
    "status": "string",                   // "assigned"|"in_progress"|"completed" (required)
    "assigned_at": "ISO 8601",           // Assignment timestamp (required)
    "contested": boolean,                 // Contest flag (optional)
    "contest_reason": "string or null"    // Contest reason (optional)
  }
]
```

#### 4. fairness_metrics.json

**Minimum Required Fields:**

```json
{
  "date": "ISO 8601",                    // Report date (required)
  "total_drivers": integer,              // Active drivers count (required)
  "total_jobs": integer,                 // Total jobs count (required)
  "gini_coefficient": float,             // 0.0-1.0, <0.3 is good (required)
  "std_deviation": float,                // Standard deviation (required)
  "drivers_in_recovery": [string],       // Driver IDs needing recovery (optional)
  "drivers_in_catchup": [string],        // Driver IDs needing catch-up (optional)
  "fairness_metrics": [                  // Per-driver metrics (required)
    {
      "driver_id": "string",
      "driver_name": "string",
      "deliveries_today": integer,
      "deliveries_this_week": integer,
      "avg_weekly_deliveries": float,
      "total_packages_today": integer,
      "total_packages_week": integer,
      "avg_difficulty_today": float,
      "avg_difficulty_week": float,
      "team_avg_deliveries": float,
      "team_avg_difficulty": float,
      "deviation_from_average": float,   // -1.0 to 1.0
      "fairness_score": float,           // 0.0-1.0
      "needs_recovery": boolean,
      "needs_catchup": boolean
    }
  ],
  "alerts": [string],                    // System alerts (optional)
  "recommendations": [string]            // System recommendations (optional)
}
```

#### 5. workload_metrics.json

**Minimum Required Fields:**

```json
[
  {
    "person_id": "string",                // Driver ID (required)
    "date": "ISO 8601",                  // Date of workload (required)
    "deliveries_count": integer,          // Number of deliveries (required)
    "total_packages": integer,            // Total packages delivered (required)
    "total_distance": float,              // Distance in km (required)
    "average_difficulty": float,          // 0.0-1.0 (required)
    "hours_worked": float                 // Hours worked (required)
  }
]
```

### Adding or Modifying Mock Data

#### Method 1: Edit JSON Files Directly

```bash
# Navigate to mock data directory
cd mock_data

# Edit any JSON file
nano drivers.json
# or
code drivers.json  # If using VS Code

# Validate JSON syntax
cat drivers.json | python -m json.tool
```

**Tips:**
- Maintain consistent data types (don't mix strings and integers)
- Keep driver IDs unique across all files
- Ensure job IDs and person IDs reference existing entities
- Follow ISO 8601 format for dates: `YYYY-MM-DDTHH:MM:SS`
- Keep scores between 0.0 and 1.0

#### Method 2: Generate from Backend API

If you have a running backend with real data:

```bash
# Export drivers
curl http://localhost:8000/api/v1/drivers/available | \
  python -m json.tool > mock_data/drivers.json

# Export pending jobs
curl http://localhost:8000/api/v1/jobs/pending | \
  python -m json.tool > mock_data/jobs.json

# Export assignments
curl http://localhost:8000/api/v1/assignments | \
  python -m json.tool > mock_data/assignments.json

# Export fairness metrics
curl http://localhost:8000/api/v1/metrics/fairness | \
  python -m json.tool > mock_data/fairness_metrics.json
```

#### Method 3: Generate Programmatically

Create a Python script using backend Pydantic models:

```python
# scripts/generate_mock_data.py
import json
from backend.algorithm.app.models.schemas import DeliveryPerson, DeliveryJob

# Create sample drivers
drivers = [
    DeliveryPerson(
        id="driver_001",
        name="Test Driver",
        experience_level=5,
        max_capacity=150,
        # ... other fields
    ).dict()
    for i in range(10)
]

# Save to JSON
with open('mock_data/drivers.json', 'w') as f:
    json.dump(drivers, f, indent=2)
```

### Fallback and Error Handling

#### Empty Data Handling

If JSON files are missing or empty, the app will:

1. **Show empty state UI** with helpful message
2. **Log warning to console**: "Error loading drivers from JSON: ..."
3. **Return empty list**: `[]` for list data, or throw error for required objects
4. **Allow retry**: User can refresh to try again

Example empty state messages:
- "No drivers available. Check data source."
- "No pending jobs at this time."
- "No assignments to display."

#### Invalid JSON Handling

If JSON is malformed:

```dart
// DataService handles parse errors gracefully
try {
  final List<dynamic> jsonList = json.decode(jsonString);
  return jsonList.map((json) => DeliveryPerson.fromJson(json)).toList();
} catch (e) {
  print('Error loading drivers from JSON: $e');
  return [];  // Return empty list instead of crashing
}
```

#### Missing Fields Handling

If required fields are missing in JSON:

```dart
// Model fromJson methods handle missing fields
factory DeliveryPerson.fromJson(Map<String, dynamic> json) {
  return DeliveryPerson(
    id: json['id'] ?? 'unknown',              // Fallback to default
    name: json['name'] ?? 'Unknown Driver',
    experienceLevel: json['experience_level'] ?? 1,
    // ...
  );
}
```

**Best Practice:** Always provide complete JSON data to avoid fallback values.

## Backend Integration

### API Endpoints Used

The Flutter app integrates with these FastAPI endpoints when in API or Hybrid mode:

```
Backend Base URL: http://localhost:8000 (configurable)

GET  /health                               # Health check
GET  /api/v1/drivers/available             # Fetch all available drivers
GET  /api/v1/jobs/pending                  # Fetch pending delivery jobs
GET  /api/v1/assignments                   # Fetch job assignments
GET  /api/v1/metrics/fairness              # Get team fairness metrics
GET  /api/v1/metrics/workload              # Get workload distribution
GET  /api/v1/person/{id}/workload          # Get individual driver workload history
```

### Request/Response Examples

#### Get Drivers

**Request:**
```http
GET http://localhost:8000/api/v1/drivers/available
```

**Response:**
```json
[
  {
    "id": "driver_001",
    "name": "Alice Johnson",
    "experience_level": 8,
    "max_capacity": 200,
    "current_location": {
      "latitude": 40.7128,
      "longitude": -74.0060,
      "address": "123 Main St, New York, NY"
    },
    "shift_start": "08:00:00",
    "shift_end": "17:00:00",
    "burnout_score": 0.2,
    "performance_rating": 0.9,
    "current_load": 45,
    "is_available": true
  }
]
```

#### Get Fairness Metrics

**Request:**
```http
GET http://localhost:8000/api/v1/metrics/fairness
```

**Response:**
```json
{
  "date": "2026-02-05T12:00:00",
  "total_drivers": 10,
  "total_jobs": 45,
  "gini_coefficient": 0.24,
  "std_deviation": 2.5,
  "fairness_metrics": [
    {
      "driver_id": "driver_001",
      "driver_name": "Alice Johnson",
      "deliveries_today": 8,
      "deliveries_this_week": 42,
      "fairness_score": 0.95,
      "needs_recovery": false,
      "needs_catchup": false
    }
  ],
  "alerts": ["Team fairness is excellent (Gini: 0.24)"],
  "recommendations": ["Continue current assignment strategy"]
}
```

### Authentication (Future Implementation)

Currently, the app does not require authentication. Future versions will implement JWT-based authentication:

```dart
// Future: Add authentication header
class DataService {
  String? _authToken;
  
  void setAuthToken(String token) {
    _authToken = token;
  }
  
  Map<String, String> get _headers => {
    'Content-Type': 'application/json',
    if (_authToken != null) 'Authorization': 'Bearer $_authToken',
  };
}
```

### Error Handling Strategy

The app implements comprehensive error handling:

#### Network Errors

```dart
try {
  final response = await http.get(Uri.parse(url)).timeout(timeout);
} on TimeoutException {
  // Timeout after 10 seconds
  throw Exception('Request timed out. Check your internet connection.');
} on SocketException {
  // No internet connection
  throw Exception('No internet connection. Please check your network.');
} catch (e) {
  // Other network errors
  throw Exception('Network error: $e');
}
```

**User Experience:**
- Shows error message with retry button
- In Hybrid mode, automatically falls back to JSON data
- Logs error to console for debugging

#### Backend Errors

```dart
if (response.statusCode == 200) {
  // Success
  return parseData(response.body);
} else if (response.statusCode == 404) {
  throw Exception('Resource not found');
} else if (response.statusCode >= 500) {
  throw Exception('Server error. Please try again later.');
} else {
  throw Exception('Failed to load data: ${response.statusCode}');
}
```

**Status Code Handling:**
- `200 OK` → Success, parse and return data
- `400-499` → Client error (bad request, not found)
- `500-599` → Server error (backend issue)
- Timeout → Network timeout after 10 seconds

#### Data Validation Errors

```dart
try {
  final List<dynamic> jsonList = json.decode(response.body);
  return jsonList.map((json) => DeliveryPerson.fromJson(json)).toList();
} on FormatException {
  throw Exception('Invalid JSON format received from server');
} catch (e) {
  throw Exception('Failed to parse data: $e');
}
```

### CORS Configuration (For Web Deployment)

When deploying the Flutter web app, ensure your FastAPI backend has CORS enabled:

```python
# backend/algorithm/app/main.py
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Database Schema

The app expects the following PostgreSQL tables:

**delivery_persons**
- Stores driver information and current status
- Columns: id, name, experience_level, max_capacity, current_location, shift_start, shift_end, burnout_score, performance_rating, current_load, is_available

**delivery_jobs**
- Stores delivery jobs and routes
- Columns: id, packages, destination, property_type, route_distance, estimated_time, route_difficulty, priority, time_window_start, time_window_end, special_requirements, status

**assignments**
- Stores job-to-driver assignments with AI scoring
- Columns: job_id, person_id, score, score_breakdown, explanation, status, assigned_at, contested, contest_reason

**fairness_metrics**
- Stores historical fairness calculations
- Columns: date, total_drivers, total_jobs, gini_coefficient, std_deviation, driver_metrics

**workload_history**
- Stores daily workload data per driver
- Columns: person_id, date, deliveries_count, total_packages, total_distance, average_difficulty, hours_worked

### Redis Cache Integration

The backend may use Redis for caching API responses:

- **Cache Keys**: `drivers:available`, `jobs:pending`, `fairness:latest`, etc.
- **TTL**: Typically 30-60 seconds for real-time data
- **Cache Invalidation**: Automatic on data updates

**Flutter app does not directly access Redis** - all caching is handled by the backend.

## PostgreSQL + JSON Model in Practice

### Scenario 1: Development with Intermittent Backend

**Setup:**
```bash
# Terminal 1: Backend (may be restarted frequently)
cd backend/algorithm
python -m app.main

# Terminal 2: Flutter (stays running)
cd frontend_flutter
flutter run -d chrome
```

**Data Mode:** Hybrid (default)

**Behavior:**
1. App starts, tries API → Backend available → Loads from PostgreSQL
2. You restart backend for changes → API unavailable → Falls back to JSON
3. Backend comes back online → Next refresh uses API again
4. **No manual intervention needed!**

### Scenario 2: Pure Offline Demo

**Setup:**
```bash
cd frontend_flutter
flutter run -d chrome
# No backend needed!
```

**Data Mode:** JSON-Only

**Behavior:**
1. Click data source icon → Select "JSON Only (Demo)"
2. All data loaded from `assets/mock_data/*.json`
3. Works on airplane, no network required
4. Perfect for presentations and demos

### Scenario 3: Production Deployment

**Setup:**
```bash
# Backend in production (always available)
Backend: https://api.fairdispatch.com

# Flutter web deployed to CDN
Frontend: https://app.fairdispatch.com
```

**Data Mode:** API-Only

**Behavior:**
1. App configured with API-only mode
2. All data from PostgreSQL in real-time
3. No JSON files included in production build
4. Backend must be highly available

### Scenario 4: Hybrid Production (Recommended)

**Setup:**
```bash
# Same as Scenario 3, but with JSON fallback
```

**Data Mode:** Hybrid

**Behavior:**
1. Primary data source: PostgreSQL via API
2. If backend has issues (deployment, maintenance, outage): Falls back to last-known-good JSON snapshot
3. App continues working with slightly stale data
4. Better user experience than showing error

**Implementation:**
```dart
// Store last successful API response as JSON for fallback
class DataService {
  Future<void> _cacheResponseToLocalStorage(String key, String data) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(key, data);
  }
  
  Future<String?> _getCachedResponse(String key) async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(key);
  }
}
```

## Building for Production

### Web

**Development Build:**
```bash
flutter build web --profile
# Output: build/web/
# Larger file size, includes debugging info
```

**Production Build:**
```bash
flutter build web --release
# Output: build/web/
# Optimized, minified, smaller file size
```

**Deploy to Static Hosting:**

**Netlify:**
```bash
cd build/web
netlify deploy --prod
```

**Firebase Hosting:**
```bash
firebase deploy --only hosting
```

**Vercel:**
```bash
cd build/web
vercel --prod
```

**Nginx (Manual):**
```bash
# Copy files to web server
scp -r build/web/* user@server:/var/www/html/

# Nginx config
server {
    listen 80;
    server_name app.fairdispatch.com;
    
    location / {
        root /var/www/html;
        try_files $uri $uri/ /index.html;
    }
}
```

### Android

**Debug APK (Testing):**
```bash
flutter build apk --debug
# Output: build/app/outputs/flutter-apk/app-debug.apk
```

**Release APK (Production):**
```bash
flutter build apk --release
# Output: build/app/outputs/flutter-apk/app-release.apk
```

**App Bundle (Google Play):**
```bash
flutter build appbundle --release
# Output: build/app/outputs/bundle/release/app-release.aab
```

**Split APKs by ABI (Smaller files):**
```bash
flutter build apk --split-per-abi
# Output: arm64-v8a.apk, armeabi-v7a.apk, x86_64.apk
```

**Sign APK:**
```bash
# Create signing key (first time only)
keytool -genkey -v -keystore ~/upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload

# Configure in android/key.properties
storePassword=<password>
keyPassword=<password>
keyAlias=upload
storeFile=<path-to-keystore>

# Build signed APK
flutter build apk --release
```

### iOS

**Debug Build:**
```bash
flutter build ios --debug
```

**Release Build:**
```bash
flutter build ios --release
```

**IPA for App Store:**
```bash
flutter build ipa
# Output: build/ios/ipa/fair_dispatch.ipa
```

**Upload to App Store:**
```bash
# Method 1: Xcode
open build/ios/archive/Runner.xcarchive
# Use Xcode Organizer to upload

# Method 2: Transporter app
# Drag .ipa file into Transporter

# Method 3: Command line
xcrun altool --upload-app --file build/ios/ipa/fair_dispatch.ipa --username your@email.com
```

### Desktop

**macOS:**
```bash
flutter build macos --release
# Output: build/macos/Build/Products/Release/fair_dispatch.app
```

**Linux:**
```bash
flutter build linux --release
# Output: build/linux/x64/release/bundle/
```

**Windows:**
```bash
flutter build windows --release
# Output: build/windows/runner/Release/
```

### Build Optimization Tips

**Reduce APK/IPA Size:**
```bash
# Split by architecture
flutter build apk --split-per-abi

# Obfuscate code (harder to reverse engineer)
flutter build apk --obfuscate --split-debug-info=build/debug-info

# Remove unused resources
flutter build apk --shrink
```

**Faster Build Times:**
```bash
# Use cached build
flutter build web --dart-define=USE_CACHE=true

# Skip tree shaking (development only)
flutter build web --no-tree-shake-icons
```

**Environment-Specific Builds:**
```bash
# Production
flutter build web --dart-define=ENV=production --dart-define=API_URL=https://api.prod.com

# Staging
flutter build web --dart-define=ENV=staging --dart-define=API_URL=https://api.staging.com

# Development
flutter build web --dart-define=ENV=development --dart-define=API_URL=http://localhost:8000
```

## Development

### Hot Reload

Flutter supports hot reload for instant UI updates during development:

```bash
# Start app in development mode
flutter run -d chrome

# While running, press:
r  # Hot reload - Injects updated code, preserves app state
R  # Hot restart - Restarts app, resets state
q  # Quit app

# Or save file in IDE to trigger automatic hot reload
```

**What triggers hot reload:**
- UI changes (widget modifications)
- State changes
- Style/theme updates
- Asset changes (requires restart)

**What requires hot restart (R):**
- New dependencies added
- Changes to `main()` function
- Changes to app initialization code
- Changes to static/const values

### Debugging

**Enable Verbose Logging:**
```bash
flutter run -d chrome --verbose
# Shows detailed logs, HTTP requests, widget tree, etc.
```

**Debug Specific Features:**
```dart
// Add debug prints in DataService
Future<List<DeliveryPerson>> getDrivers() async {
  print('🔍 Fetching drivers in mode: $_mode');
  
  if (_mode == DataSourceMode.jsonOnly) {
    print('📁 Loading from JSON...');
    return _loadDriversFromJson();
  }
  
  print('☁️ Loading from API...');
  return _loadDriversFromApi();
}
```

**Flutter DevTools:**
```bash
# Install DevTools globally
flutter pub global activate devtools

# Run DevTools
flutter pub global run devtools

# Or let Flutter open it automatically
flutter run -d chrome --devtools
```

**DevTools Features:**
- **Inspector**: Widget tree visualization
- **Timeline**: Performance profiling
- **Memory**: Memory usage and leaks
- **Network**: HTTP request monitoring
- **Logging**: Console logs and errors

**Debug Network Requests:**
```dart
// Add request logging
Future<http.Response> _makeRequest(String url) async {
  print('📤 Request: $url');
  final response = await http.get(Uri.parse(url)).timeout(timeout);
  print('📥 Response: ${response.statusCode} - ${response.body.length} bytes');
  return response;
}
```

### Code Quality Tools

**Format Code:**
```bash
# Format all Dart files
flutter format lib/

# Format specific file
flutter format lib/services/data_service.dart

# Check formatting without making changes
flutter format --dry-run lib/
```

**Analyze Code:**
```bash
# Run static analysis
flutter analyze

# Specific file
flutter analyze lib/services/data_service.dart
```

**Fix Common Issues:**
```bash
# Auto-fix linting issues
dart fix --apply
```

**Linting Rules:**

Edit `analysis_options.yaml`:
```yaml
include: package:flutter_lints/flutter.yaml

linter:
  rules:
    - prefer_const_constructors
    - prefer_const_literals_to_create_immutables
    - avoid_print  # Use debugPrint instead
    - always_declare_return_types
    - require_trailing_commas
```

## Testing

### Run All Tests

```bash
# Run unit and widget tests
flutter test

# With coverage report
flutter test --coverage

# View coverage report
genhtml coverage/lcov.info -o coverage/html
open coverage/html/index.html
```

### Unit Tests

Create tests in `test/` directory:

```dart
// test/services/data_service_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:fair_dispatch/services/data_service.dart';

void main() {
  group('DataService', () {
    late DataService dataService;
    
    setUp(() {
      dataService = DataService();
    });
    
    test('should set mode to jsonOnly', () {
      dataService.setMode(DataSourceMode.jsonOnly);
      expect(dataService.mode, DataSourceMode.jsonOnly);
    });
    
    test('should load drivers from JSON', () async {
      dataService.setMode(DataSourceMode.jsonOnly);
      final drivers = await dataService.getDrivers();
      expect(drivers, isNotEmpty);
      expect(drivers.first.id, isNotNull);
    });
  });
}
```

**Run specific test:**
```bash
flutter test test/services/data_service_test.dart
```

### Widget Tests

Test UI components:

```dart
// test/widgets/stat_card_widget_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter/material.dart';
import 'package:fair_dispatch/widgets/stat_card_widget.dart';

void main() {
  testWidgets('StatCard displays correct data', (WidgetTester tester) async {
    // Build widget
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: StatCardWidget(
            icon: Icons.local_shipping,
            label: 'Total Deliveries',
            value: '42',
            color: Colors.blue,
          ),
        ),
      ),
    );
    
    // Verify text is displayed
    expect(find.text('Total Deliveries'), findsOneWidget);
    expect(find.text('42'), findsOneWidget);
    
    // Verify icon is present
    expect(find.byIcon(Icons.local_shipping), findsOneWidget);
  });
}
```

### Integration Tests

Test complete user flows:

```dart
// integration_test/app_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:fair_dispatch/main.dart' as app;

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  
  testWidgets('Full app test', (WidgetTester tester) async {
    app.main();
    await tester.pumpAndSettle();
    
    // Wait for data to load
    await tester.pump(Duration(seconds: 2));
    
    // Verify dashboard loads
    expect(find.text('Fair Dispatch Dashboard'), findsOneWidget);
    
    // Switch to Drivers tab
    await tester.tap(find.text('Drivers'));
    await tester.pumpAndSettle();
    
    // Verify drivers are displayed
    expect(find.text('Available Drivers'), findsOneWidget);
  });
}
```

**Run integration tests:**
```bash
flutter test integration_test/
```

### Mock Testing

Test with mock data:

```dart
import 'package:mockito/mockito.dart';
import 'package:mockito/annotations.dart';

// Generate mocks
@GenerateMocks([DataService])
void main() {
  test('should handle API failure', () async {
    final mockService = MockDataService();
    
    // Mock API failure
    when(mockService.getDrivers())
        .thenThrow(Exception('API unavailable'));
    
    // Test error handling
    expect(() => mockService.getDrivers(), throwsException);
  });
}
```

## Troubleshooting

### Common Issues

#### 1. Backend Connection Failed

**Error:**
```
Error: Failed to load drivers: Connection refused
Failed to load data: SocketException: Connection refused
```

**Solutions:**
```bash
# Check if backend is running
curl http://localhost:8000/health

# Start backend
cd backend/algorithm
python -m app.main

# Verify backend URL in code
# lib/services/data_service.dart
static const String baseUrl = 'http://localhost:8000';  # Check this

# Try in JSON-only mode
# Click data source icon → Select "JSON Only (Demo)"
```

#### 2. JSON Files Not Found

**Error:**
```
Error loading drivers from JSON: Unable to load asset: assets/mock_data/drivers.json
```

**Solutions:**
```bash
# Verify symlink exists
ls -la assets/mock_data

# If missing, create symlink
cd assets
ln -s ../../mock_data mock_data

# Verify files exist
ls ../../mock_data/*.json

# Hot restart app (press R, not just r)
```

#### 3. Flutter Not Found

**Error:**
```
bash: flutter: command not found
```

**Solutions:**
```bash
# macOS/Linux: Add to PATH
export PATH="$PATH:`pwd`/flutter/bin"
echo 'export PATH="$PATH:/path/to/flutter/bin"' >> ~/.bashrc

# Verify installation
flutter doctor

# Reinstall if needed
# Download from https://flutter.dev/docs/get-started/install
```

#### 4. Gradle Build Failed (Android)

**Error:**
```
Gradle task assembleDebug failed with exit code 1
```

**Solutions:**
```bash
# Clean build
cd android
./gradlew clean
cd ..
flutter clean
flutter pub get

# Update Gradle wrapper
cd android
./gradlew wrapper --gradle-version 7.5

# Check Java version (should be Java 11 or newer)
java -version

# Update Android SDK
# Open Android Studio → SDK Manager → Update all
```

#### 5. iOS Build Failed

**Error:**
```
CocoaPods not installed
Error: CocoaPods not installed or not in valid state
```

**Solutions:**
```bash
# Install CocoaPods
sudo gem install cocoapods

# Update CocoaPods
cd ios
pod update
cd ..

# Reinstall pods
cd ios
pod deintegrate
pod install
cd ..

# Clean build
flutter clean
flutter pub get
flutter build ios
```

#### 6. Web Build Issues

**Error:**
```
Failed to load resource: net::ERR_FAILED
```

**Solutions:**
```bash
# Check CORS on backend
# Add CORS middleware to FastAPI

# Build with web-renderer option
flutter run -d chrome --web-renderer html
# or
flutter run -d chrome --web-renderer canvaskit

# Clear cache
flutter clean
rm -rf build/web
flutter build web
```

#### 7. Data Not Updating

**Symptom:** Old data showing after changes

**Solutions:**
```bash
# Hot restart (not just reload)
# Press 'R' in terminal or IDE

# Clear app cache
flutter clean
flutter pub get

# For API mode: Check backend logs
# For JSON mode: Verify JSON file changes were saved

# Force refresh in app
# Pull down on any screen to trigger refresh
# Or click refresh icon in app bar
```

#### 8. Performance Issues

**Symptom:** Slow rendering, laggy UI

**Solutions:**
```dart
// Enable performance overlay
flutter run --profile -d chrome

// Reduce data load
// Limit JSON file sizes (< 1MB per file)
// Implement pagination for large lists

// Use const constructors
const StatCardWidget(...)  // instead of StatCardWidget(...)

// Optimize images
// Use caching for network images
CachedNetworkImage(...)

// Profile with DevTools
flutter run --profile
// Open DevTools → Timeline → Record
```

#### 9. State Not Persisting

**Symptom:** Data resets on hot reload

**Solutions:**
```dart
// Use hot reload (r) instead of hot restart (R)

// Implement state persistence
import 'package:shared_preferences/shared_preferences.dart';

Future<void> saveState() async {
  final prefs = await SharedPreferences.getInstance();
  await prefs.setString('drivers', json.encode(drivers));
}

Future<void> loadState() async {
  final prefs = await SharedPreferences.getInstance();
  final driversJson = prefs.getString('drivers');
  if (driversJson != null) {
    // Restore state
  }
}
```

#### 10. API Timeout

**Error:**
```
TimeoutException after 0:00:10.000000: Future not completed
```

**Solutions:**
```dart
// Increase timeout in data_service.dart
static const Duration timeout = Duration(seconds: 30);  // Was 10

// Check backend performance
// Optimize database queries
// Add database indexes
// Enable Redis caching

// Use Hybrid mode for automatic fallback
dataService.setMode(DataSourceMode.hybrid);
```

### Performance Optimization

**Reduce App Size:**
```bash
# Split APK by architecture
flutter build apk --split-per-abi

# Remove debug symbols
flutter build apk --release --shrink

# Obfuscate code
flutter build apk --obfuscate --split-debug-info=build/debug-info
```

**Improve Load Time:**
```bash
# Use web build optimization
flutter build web --release --tree-shake-icons

# Enable caching
# Use const constructors
# Lazy load widgets
# Implement pagination
```

**Reduce Network Usage:**
```dart
// Cache API responses
final prefs = await SharedPreferences.getInstance();
await prefs.setString('drivers_cache', response.body);

// Use shorter polling intervals
Timer.periodic(Duration(minutes: 5), (_) => refresh());

// Compress requests (enable in backend)
// Use HTTP/2
```

### Debug Checklist

When encountering issues, check:

- [ ] Flutter SDK is up to date: `flutter upgrade`
- [ ] Dependencies are installed: `flutter pub get`
- [ ] Backend is running (if using API mode): `curl http://localhost:8000/health`
- [ ] JSON files exist (if using JSON mode): `ls assets/mock_data/`
- [ ] Data source mode is correct: Check UI selector
- [ ] No syntax errors: `flutter analyze`
- [ ] Clean build: `flutter clean && flutter pub get`
- [ ] Restart app completely (R not r)
- [ ] Check console logs for specific errors
- [ ] Try different platform (Web vs Mobile vs Desktop)

### Getting Help

1. **Check Documentation**:
   - This README
   - [Mock Data README](../../mock_data/README.md)
   - [Flutter Docs](https://flutter.dev/docs)

2. **Check Logs**:
   ```bash
   flutter run --verbose > debug.log 2>&1
   # Review debug.log for detailed errors
   ```

3. **GitHub Issues**:
   - Search existing issues: https://github.com/hariharan1610T/fair-dispatch/issues
   - Create new issue with:
     - Flutter version: `flutter --version`
     - Platform: Web/Android/iOS/Desktop
     - Error logs
     - Steps to reproduce

4. **Community Support**:
   - Flutter Discord: https://discord.gg/flutter
   - Stack Overflow: Tag `flutter` + `fair-dispatch`

## Roadmap

### Current Features (v1.0) ✅

- [x] Delivery driver dashboard with 4 tabs (Overview, Drivers, Jobs, Assignments)
- [x] Dual data source architecture (JSON + API + Hybrid modes)
- [x] Real-time fairness metrics and workload tracking
- [x] Animated fairness score visualization
- [x] Driver list with status indicators
- [x] Job list with filtering and status
- [x] Assignment cards with explainable AI reasoning
- [x] Pull-to-refresh on all screens
- [x] Error handling with automatic fallback
- [x] Cross-platform support (Web, iOS, Android, Desktop)
- [x] Dark mode support
- [x] Material Design 3 UI

### Upcoming Features (v1.1-v2.0)

#### Phase 1: Enhanced Data & Offline (v1.1)
- [ ] **Offline-First Architecture**: Full offline support with background sync
- [ ] **Local Database**: SQLite for persistent local storage
- [ ] **Conflict Resolution**: Sync conflicts when reconnecting to backend
- [ ] **Data Compression**: Reduce network usage for mobile data
- [ ] **Incremental Updates**: Only sync changed data

#### Phase 2: Real-Time Updates (v1.2)
- [ ] **WebSocket Support**: Real-time updates without polling
- [ ] **Live Notifications**: Push notifications for new assignments
- [ ] **Live Location Tracking**: Real-time driver location on map
- [ ] **Team Chat**: In-app messaging between drivers and dispatch
- [ ] **Assignment Status Updates**: Real-time status changes

#### Phase 3: Driver Experience (v1.3)
- [ ] **Navigation Integration**: Turn-by-turn directions via Google Maps/Apple Maps
- [ ] **Route Optimization**: Suggest optimal route order
- [ ] **Delivery Proof**: Photo capture and signature collection
- [ ] **Time Tracking**: Clock in/out, break tracking
- [ ] **Earnings Dashboard**: Payment and tip tracking
- [ ] **Assignment Contest**: Drivers can contest unfair assignments

#### Phase 4: Analytics & Insights (v1.4)
- [ ] **Personal Analytics**: Individual performance trends
- [ ] **Weekly Reports**: Automated weekly summary emails
- [ ] **Gamification**: Badges, achievements, leaderboards
- [ ] **Burnout Prediction**: AI-based burnout warnings
- [ ] **Goal Setting**: Personal delivery goals and tracking

#### Phase 5: Authentication & Security (v1.5)
- [ ] **JWT Authentication**: Secure login/logout
- [ ] **Role-Based Access**: Driver vs Manager vs Admin views
- [ ] **Biometric Login**: Face ID / Touch ID support
- [ ] **Two-Factor Authentication**: Enhanced security
- [ ] **Session Management**: Auto-logout, remember me

#### Phase 6: Advanced Features (v2.0)
- [ ] **Multi-Language Support**: i18n for global deployment
- [ ] **Voice Commands**: Hands-free operation while driving
- [ ] **AR Directions**: Augmented reality navigation
- [ ] **Weather Integration**: Real-time weather alerts
- [ ] **Traffic Integration**: Dynamic route adjustments
- [ ] **Delivery Time Prediction**: ML-based ETAs
- [ ] **Custom Themes**: User-configurable color schemes
- [ ] **Widget Customization**: Rearrangeable dashboard widgets

### Migration Roadmap

This Flutter app is part of a larger migration strategy:

**Phase 1** ✅: Core Dashboard (Current)
- Basic delivery driver interface
- Dual-mode data architecture
- Essential features for daily operations

**Phase 2** (Q2 2026): Feature Parity
- Match all features from original Next.js app
- Add mobile-specific enhancements
- Complete backend API integration

**Phase 3** (Q3 2026): Enhanced Mobile Experience
- Offline-first architecture
- Real-time updates
- Mobile-optimized workflows

**Phase 4** (Q4 2026): Production Deployment
- Full authentication and security
- App store deployment (iOS + Android)
- Web production deployment
- Deprecate Next.js frontend

## Contributing

We welcome contributions from the community! Here's how you can help:

### Getting Started

1. **Fork the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/fair-dispatch.git
   cd fair-dispatch/frontend_flutter
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/my-amazing-feature
   ```

3. **Make your changes**
   - Follow existing code style
   - Add tests for new features
   - Update documentation

4. **Test your changes**
   ```bash
   flutter test
   flutter analyze
   flutter format lib/
   ```

5. **Commit your changes**
   ```bash
   git add .
   git commit -m "Add: Brief description of changes"
   ```

6. **Push to your fork**
   ```bash
   git push origin feature/my-amazing-feature
   ```

7. **Open a Pull Request**
   - Go to GitHub and create a PR
   - Describe your changes
   - Link related issues

### Contribution Guidelines

**Code Style:**
- Follow [Dart Style Guide](https://dart.dev/guides/language/effective-dart/style)
- Use meaningful variable and function names
- Add comments for complex logic
- Use const constructors where possible

**Commit Messages:**
```
Type: Brief description (50 chars or less)

More detailed explanation (if needed)

- Bullet points for changes
- Reference issues: Fixes #123
```

Types: `Add`, `Fix`, `Update`, `Remove`, `Refactor`, `Docs`, `Test`, `Style`

**Pull Request Template:**
```markdown
## Description
What does this PR do?

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How was this tested?

## Screenshots (if applicable)
Before / After images

## Checklist
- [ ] Code follows style guidelines
- [ ] Tests added and passing
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

### Areas That Need Help

**High Priority:**
- [ ] Unit tests for DataService
- [ ] Widget tests for all components
- [ ] Integration tests for user workflows
- [ ] Performance optimization for large datasets
- [ ] Accessibility improvements (screen reader support)

**Medium Priority:**
- [ ] Documentation improvements and examples
- [ ] Error message translations (i18n prep)
- [ ] Additional mock data scenarios
- [ ] UI/UX refinements
- [ ] Desktop platform optimizations

**Nice to Have:**
- [ ] Additional chart types for workload
- [ ] Export data to CSV feature
- [ ] Dark mode theme customization
- [ ] Keyboard shortcuts for power users
- [ ] Animation improvements

### Reporting Bugs

Found a bug? Please create an issue with:

1. **Clear title**: "Bug: Brief description"
2. **Environment**:
   - Flutter version: `flutter --version`
   - Platform: Web/Android/iOS/Desktop
   - OS version
   - Browser (if web)
3. **Steps to reproduce**:
   - Step-by-step instructions
   - Expected behavior
   - Actual behavior
4. **Logs and screenshots**:
   - Error messages
   - Console output
   - Screenshots/videos

### Requesting Features

Have an idea? Create a feature request:

1. **Title**: "Feature Request: Brief description"
2. **Problem**: What problem does this solve?
3. **Proposed Solution**: How should it work?
4. **Alternatives**: Other approaches considered
5. **Additional Context**: Mockups, examples, links

## License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2026 Fair Dispatch Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Support & Documentation

### Documentation Resources

- **Main Documentation**: [Root README](../../README.md)
- **Mock Data Guide**: [Mock Data README](../../mock_data/README.md)
- **Flutter Implementation**: [FLUTTER_IMPLEMENTATION.md](../../FLUTTER_IMPLEMENTATION.md)
- **Backend API**: [Backend README](../../backend/README.md)
- **Demo Script**: [DEMO_SCRIPT.md](../../DEMO_SCRIPT.md)

### Getting Help

**GitHub Issues**: 
- Bug reports: https://github.com/hariharan1610T/fair-dispatch/issues
- Feature requests: https://github.com/hariharan1610T/fair-dispatch/issues
- Questions: Use Discussion tab

**Community**:
- Discord: Coming soon
- Slack: Coming soon
- Email: support@fair-dispatch.com (future)

### Quick Links

- [Flutter Documentation](https://flutter.dev/docs)
- [Dart Language Guide](https://dart.dev/guides)
- [Material Design 3](https://m3.material.io/)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## Acknowledgments

### Technologies Used

- **Flutter** - UI Framework by Google
- **Dart** - Programming Language by Google
- **FastAPI** - Backend Framework by Sebastián Ramírez
- **PostgreSQL** - Database by PostgreSQL Global Development Group
- **Redis** - Cache by Redis Ltd.
- **Material Design** - Design System by Google

### Contributors

Thanks to all contributors who have helped build Fair Dispatch:

- [Contributors List](https://github.com/hariharan1610T/fair-dispatch/graphs/contributors)

### Special Thanks

- Flutter team for the amazing framework
- FastAPI community for backend inspiration
- Open source community for packages and tools

---

## Summary

### Key Takeaways

✅ **Delivery Driver Dashboard**: Full-featured Flutter app for delivery personnel  
✅ **Dual Data Sources**: Works with PostgreSQL backend OR JSON files offline  
✅ **Hybrid Mode**: Automatic fallback from API to JSON for maximum reliability  
✅ **Cross-Platform**: Single codebase for Web, iOS, Android, and Desktop  
✅ **Production Ready**: Comprehensive error handling, testing, and deployment guides  
✅ **Developer Friendly**: Hot reload, detailed docs, easy setup  

### Quick Start Commands

```bash
# Install dependencies
flutter pub get

# Run with demo data (no backend needed)
flutter run -d chrome

# Run with live backend (requires PostgreSQL)
# 1. Start backend: cd backend/algorithm && python -m app.main
# 2. Start app: flutter run -d chrome
# 3. In app: Select "API Only" from data source menu

# Build for production
flutter build web --release        # Web
flutter build apk --release        # Android
flutter build ios --release        # iOS
```

### Data Source Quick Reference

| Mode | Backend Required? | JSON Files Required? | Best For |
|------|-------------------|---------------------|----------|
| **Hybrid** | No (optional) | Yes | Development, demos with optional live data |
| **API-Only** | Yes | No | Production with guaranteed backend |
| **JSON-Only** | No | Yes | Offline demos, testing, presentations |

---

**Built with Flutter** 💙 | **Version 1.0.0** | **Last Updated: February 5, 2026**

**For more information**: See main [Fair Dispatch README](../../README.md)
