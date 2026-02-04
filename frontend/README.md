# Fair Dispatch - Flutter Frontend

A cross-platform Flutter application for the Fair Dispatch delivery management system, featuring package management, fairness tracking, and real-time workload distribution.

## Overview

This Flutter frontend replicates and enhances the UI/UX from the original React-based `frontend2/` application, providing a native mobile-first experience while maintaining full integration with the FastAPI backend, PostgreSQL database, and Redis cache.

## Features

### ✨ Core Features

- **Dashboard Overview**: 
  - Animated fairness score ring with color-coded status indicators
  - KPI cards showing total packages, today's deliveries, heavy packages, and apartments
  - Workload distribution chart for all drivers

- **Package Management**:
  - Searchable and filterable package table
  - Add new packages with comprehensive form validation
  - Edit and delete packages with confirmation dialogs
  - Support for multiple package types, building types, and delivery windows

- **Real-time Updates**:
  - Pull-to-refresh for instant data synchronization
  - Live fairness metrics from backend
  - Driver workload tracking

- **Error Handling**:
  - Graceful degradation when backend is unavailable
  - User-friendly error messages
  - Retry mechanisms for failed operations
  - Empty state handling

### 🎨 UI/UX Highlights

- **Material Design 3**: Modern, consistent UI following Material Design guidelines
- **Animations**: Smooth transitions and loading animations
- **Responsive Layout**: Adapts to mobile, tablet, and desktop screens
- **Dark Mode Support**: Automatic theme switching based on system preferences
- **Accessibility**: Screen reader compatible with proper semantic labels

## Architecture

```
lib/
├── main.dart                    # App entry point
├── models/                      # Data models
│   ├── package_model.dart       # Package data structure
│   ├── user_model.dart          # User data structure
│   └── statistics_model.dart    # Statistics and workload models
├── providers/                   # State management
│   └── app_state.dart           # Global app state (Provider pattern)
├── screens/                     # Main screens
│   └── dashboard_screen.dart    # Main dashboard with tabs
├── services/                    # API integration
│   └── api_service.dart         # HTTP client for FastAPI backend
└── widgets/                     # Reusable UI components
    ├── fairness_ring_widget.dart     # Animated fairness score ring
    ├── stat_card_widget.dart         # KPI metric cards
    ├── workload_chart_widget.dart    # Driver workload bars
    ├── package_table_widget.dart     # Package list/table
    └── package_form_widget.dart      # Add package form
```

## Tech Stack

- **Framework**: Flutter 3.10+
- **Language**: Dart 3.0+
- **State Management**: Provider
- **HTTP Client**: http package
- **Charts**: fl_chart (for data visualization)
- **Date Formatting**: intl package
- **Local Storage**: shared_preferences (for caching)

## Getting Started

### Prerequisites

1. **Flutter SDK**: Install Flutter 3.10 or later
   ```bash
   # macOS
   brew install flutter
   
   # Or download from https://flutter.dev/docs/get-started/install
   ```

2. **Flutter Doctor**: Verify installation
   ```bash
   flutter doctor
   ```

3. **Backend**: Ensure FastAPI backend is running
   ```bash
   cd backend/algorithm
   python -m app.main
   # Should be accessible at http://localhost:8000
   ```

### Installation

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   flutter pub get
   ```

3. **Configure API endpoint** (if needed):
   Edit `lib/services/api_service.dart` to point to your backend:
   ```dart
   static const String baseUrl = 'http://localhost:8000';  // Change if needed
   ```

### Running the App

#### Web (Development)
```bash
flutter run -d chrome
```

#### Mobile (iOS Simulator)
```bash
flutter run -d ios
```

#### Mobile (Android Emulator)
```bash
flutter run -d android
```

#### Desktop (macOS)
```bash
flutter run -d macos
```

#### Desktop (Linux)
```bash
flutter run -d linux
```

#### Desktop (Windows)
```bash
flutter run -d windows
```

### Building for Production

#### Web
```bash
flutter build web
# Output: build/web/
# Deploy to any static hosting (Netlify, Vercel, Firebase Hosting, etc.)
```

#### Android APK
```bash
flutter build apk
# Output: build/app/outputs/flutter-apk/app-release.apk
```

#### iOS App
```bash
flutter build ios
# Requires macOS and Xcode
```

#### Desktop
```bash
flutter build macos  # or linux, windows
```

## Backend Integration

### API Endpoints Used

The Flutter app integrates with these FastAPI endpoints:

```
GET  /api/v1/packages                    # Fetch all packages
POST /api/v1/packages                    # Create new package
DELETE /api/v1/packages/{id}             # Delete package
GET  /api/v1/metrics/fairness            # Get fairness metrics
GET  /api/v1/metrics/workload-distribution  # Get driver workloads
```

### Data Flow

1. **App Initialization**: 
   - Loads packages, fairness metrics, and workload data in parallel
   - Displays loading state during fetch

2. **Package Management**:
   - Creates packages with POST request
   - Deletes packages with DELETE request
   - Automatically refreshes list after operations

3. **Real-time Updates**:
   - Pull-to-refresh triggers data reload
   - Error states handled gracefully with fallback data

### Error Handling Strategy

- **Network Errors**: Shows error message with retry button
- **Backend Down**: Uses empty data with informative message
- **Invalid Data**: Form validation prevents bad requests
- **Timeout**: 30-second timeout with user notification

## Database Integration

The Flutter app connects to PostgreSQL and Redis through the FastAPI backend:

### PostgreSQL
- **Packages**: Delivery jobs with all metadata
- **Drivers**: Driver information and availability
- **Assignments**: Package-to-driver assignments
- **Fairness Metrics**: Historical fairness calculations

### Redis
- **Caching**: API response caching for performance
- **Session Management**: User session storage (future)
- **Real-time Data**: WebSocket support (future)

## Configuration

### Environment Variables

For production deployment, configure these variables:

```env
# API Configuration
FLUTTER_API_BASE_URL=https://api.yourdomain.com
FLUTTER_API_TIMEOUT=30000

# Feature Flags
FLUTTER_ENABLE_ANALYTICS=true
FLUTTER_ENABLE_CRASH_REPORTING=true
```

### App Configuration

Edit `lib/services/api_service.dart` for advanced configuration:

```dart
class ApiService {
  static const String baseUrl = 'YOUR_BACKEND_URL';
  static const Duration timeout = Duration(seconds: 30);
  
  // Add authentication headers
  Map<String, String> get headers => {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer $token',  // If using auth
  };
}
```

## Development

### Hot Reload

Flutter supports hot reload for instant UI updates:
```bash
# Press 'r' in terminal while app is running
# Or use IDE hot reload button
```

### Debugging

```bash
# Enable verbose logging
flutter run --verbose

# Enable DevTools
flutter pub global activate devtools
flutter pub global run devtools
```

### Code Quality

```bash
# Format code
flutter format lib/

# Analyze code
flutter analyze

# Run tests
flutter test
```

## Testing

### Unit Tests

```bash
flutter test
```

### Widget Tests

```dart
// test/widgets/stat_card_test.dart
testWidgets('StatCard displays correct data', (WidgetTester tester) async {
  await tester.pumpWidget(
    MaterialApp(
      home: StatCardWidget(
        icon: Icons.inventory_2,
        label: 'Test',
        value: '42',
        color: Colors.blue,
      ),
    ),
  );
  
  expect(find.text('Test'), findsOneWidget);
  expect(find.text('42'), findsOneWidget);
});
```

### Integration Tests

```bash
flutter test integration_test/
```

## Deployment

### Web Hosting

**Netlify**:
```bash
flutter build web
cd build/web
netlify deploy --prod
```

**Firebase Hosting**:
```bash
flutter build web
firebase deploy --only hosting
```

### Mobile App Stores

**Google Play**:
1. Configure `android/app/build.gradle`
2. Create signing key
3. Run `flutter build appbundle`
4. Upload to Google Play Console

**Apple App Store**:
1. Configure `ios/Runner.xcodeproj`
2. Set up provisioning profiles
3. Run `flutter build ipa`
4. Upload via Xcode or Transporter

## Troubleshooting

### Common Issues

**1. Backend Connection Failed**
```
Error: Failed to load packages: Connection refused
```
**Solution**: Ensure FastAPI backend is running on http://localhost:8000

**2. Flutter Not Found**
```
bash: flutter: command not found
```
**Solution**: Add Flutter to PATH or reinstall SDK

**3. Gradle Build Failed (Android)**
```
Gradle task assembleDebug failed with exit code 1
```
**Solution**: Update Android SDK and build tools

**4. iOS Build Failed**
```
CocoaPods not installed
```
**Solution**: Install CocoaPods: `sudo gem install cocoapods`

### Performance Optimization

- **Reduce APK Size**: 
  ```bash
  flutter build apk --split-per-abi
  ```

- **Enable Code Shrinking**:
  ```gradle
  buildTypes {
      release {
          shrinkResources true
          minifyEnabled true
      }
  }
  ```

- **Lazy Load Images**: Use `CachedNetworkImage` for remote images

## Roadmap

### Upcoming Features

- [ ] **WebSocket Support**: Real-time updates without polling
- [ ] **Advanced Analytics**: Performance trends and insights
- [ ] **Driver Dashboard**: Separate view for drivers
- [ ] **Assignment Calculator**: Interactive route optimization
- [ ] **Push Notifications**: Alerts for important events
- [ ] **Offline Mode**: Local storage with sync when online
- [ ] **Multi-language Support**: i18n for global use
- [ ] **Advanced Search**: Filters and sorting options
- [ ] **Bulk Operations**: Import/export CSV files
- [ ] **Custom Themes**: User-configurable color schemes

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -am 'Add my feature'`
4. Push to branch: `git push origin feature/my-feature`
5. Submit a Pull Request

## Migration from Next.js

This Flutter app replaces the previous Next.js frontend with the following improvements:

### Advantages

✅ **Cross-platform**: Single codebase for web, iOS, Android, desktop  
✅ **Native Performance**: Compiled to native code for mobile  
✅ **Smaller Bundle Size**: ~2MB vs 10MB+ for React apps  
✅ **Faster Startup**: Instant load on mobile devices  
✅ **Offline First**: Better offline capabilities  
✅ **Consistent UI**: Same experience across all platforms  

### Migration Path

1. **Phase 1** ✅: Core dashboard and package management (current)
2. **Phase 2**: Advanced features (analytics, assignments, monitoring)
3. **Phase 3**: Driver-specific features and authentication
4. **Phase 4**: Real-time updates and notifications

## License

MIT License - see LICENSE file for details

## Support

- **Documentation**: See `/docs` folder
- **Issues**: https://github.com/hariharan1610T/fair-dispatch/issues
- **Email**: support@fair-dispatch.com

---

**Built with Flutter** 💙 | **Version 1.0.0** | **Last Updated: February 2026**
