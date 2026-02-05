# Fair Dispatch - Flutter Frontend

A modern, responsive Flutter web and mobile application for the Fair Dispatch system. This frontend matches the UI and features of the Next.js `frontend2` implementation while providing native mobile support.

## Features

- **Admin Dashboard**: View team metrics, driver status, workload distribution, and recent alerts
- **Assignment Calculator**: Configure weights for job assignment algorithm with interactive sliders
- **What-If Simulation**: Test different weight presets to optimize assignments
- **Driver Management**: Real-time driver status, workload tracking, and anonymous driver list
- **Job Management**: View pending and assigned jobs with priority indicators
- **Alerts & Activity Timeline**: Stay informed with real-time notifications
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Material Design**: Modern UI with Material 3 theming

## Tech Stack

- **Flutter**: Cross-platform UI framework
- **Provider**: State management
- **go_router**: Declarative routing
- **fl_chart**: Beautiful charts and graphs
- **http**: REST API communication
- **flutter_dotenv**: Environment configuration

## Prerequisites

- Flutter SDK (3.0.0 or higher)
- Dart SDK (included with Flutter)
- Web browser (Chrome recommended for development)

## Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/hariharan1610T/fair-dispatch.git
   cd fair-dispatch/frontend_flutter
   ```

2. **Install dependencies**:
   ```bash
   flutter pub get
   ```

3. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` to set your API base URL:
   ```
   API_BASE_URL=http://localhost:8000
   ```

## Running the App

### Web (Development)
```bash
flutter run -d chrome
```

### Web (Production Build)
```bash
flutter build web
```

The built files will be in `build/web/`.

### Mobile (Android)
```bash
flutter run -d android
```

### Mobile (iOS)
```bash
flutter run -d ios
```

## Running Tests

Run all tests:
```bash
flutter test
```

Run tests with coverage:
```bash
flutter test --coverage
```

## Project Structure

```
frontend_flutter/
├── lib/
│   ├── main.dart                 # App entry point
│   ├── models/                   # Data models
│   │   ├── driver.dart
│   │   ├── job.dart
│   │   ├── assignment.dart
│   │   ├── team_metrics.dart
│   │   └── alert.dart
│   ├── providers/                # State management
│   │   ├── auth_provider.dart
│   │   └── data_provider.dart
│   ├── screens/                  # Main screens
│   │   ├── login_screen.dart
│   │   ├── dashboard_screen.dart
│   │   └── calculator_screen.dart
│   ├── services/                 # API services
│   │   └── api_service.dart
│   └── widgets/                  # Reusable widgets
│       ├── metrics_card.dart
│       ├── driver_list.dart
│       ├── workload_chart.dart
│       ├── alerts_panel.dart
│       ├── assignment_results.dart
│       └── app_drawer.dart
├── test/                         # Unit and widget tests
├── pubspec.yaml                  # Dependencies
└── README.md                     # This file
```

## API Integration

The app connects to the FastAPI backend and supports the following endpoints:

- `POST /api/auth/login` - User authentication
- `GET /api/drivers` - Fetch all drivers
- `GET /api/jobs` - Fetch all jobs
- `GET /api/metrics/team` - Get team metrics
- `POST /api/assignments/calculate` - Calculate optimal assignments
- `POST /api/assignments/apply` - Apply calculated assignments
- `GET /api/alerts` - Fetch recent alerts

### Mock Data

When the backend is unavailable, the app automatically falls back to mock data for demo purposes. This allows you to explore the UI without a running backend.

## Development

### Adding New Screens

1. Create a new file in `lib/screens/`
2. Define your screen widget
3. Add route in `lib/main.dart`
4. Add navigation in `lib/widgets/app_drawer.dart`

### Adding New API Endpoints

1. Add method in `lib/services/api_service.dart`
2. Update corresponding provider in `lib/providers/`
3. Use provider in your screen with `Consumer` or `Provider.of`

## UI Components

### Dashboard
- **Metrics Cards**: Total drivers, jobs, average workload, utilization rate
- **Workload Chart**: Bar chart showing driver workload distribution
- **Driver List**: Detailed list with status badges and workload percentages
- **Alerts Panel**: Recent system alerts and notifications

### Assignment Calculator
- **Weight Sliders**: Adjust factors (workload, proximity, skill, priority)
- **Preset Buttons**: Quick configurations for common scenarios
- **Results Panel**: Detailed assignment recommendations with scores
- **Apply Button**: Confirm and apply assignments

## Theming

The app uses Material 3 with a custom blue color scheme. To customize:

Edit `lib/main.dart`:
```dart
colorScheme: ColorScheme.fromSeed(
  seedColor: const Color(0xFF3B82F6), // Your primary color
  brightness: Brightness.light,
),
```

## Authentication

For demo purposes, any username/password combination will work. In production:

1. Update `lib/services/api_service.dart` to remove mock login
2. Implement proper token storage using `shared_preferences`
3. Add token to API request headers

## Troubleshooting

**Issue**: `flutter: command not found`  
**Solution**: Install Flutter SDK from https://flutter.dev/docs/get-started/install

**Issue**: Web app not loading  
**Solution**: Enable web support with `flutter config --enable-web`

**Issue**: CORS errors  
**Solution**: Configure your backend to allow requests from `http://localhost:*`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write/update tests
5. Submit a pull request

## License

This project is part of the Fair Dispatch system.

## Support

For issues and questions, please open an issue on GitHub.
