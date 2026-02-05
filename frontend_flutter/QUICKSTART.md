# Quick Start Guide - Flutter Frontend

Get the Fair Dispatch Flutter app running in 5 minutes!

## Prerequisites Check

```bash
# Check if Flutter is installed
flutter --version

# If not installed, download from: https://flutter.dev/docs/get-started/install
```

## Step 1: Setup (2 minutes)

```bash
# Navigate to the Flutter frontend
cd frontend_flutter

# Install dependencies
flutter pub get
```

## Step 2: Configure Environment (30 seconds)

```bash
# Copy the example environment file
cp .env.example .env

# The default values work for local development:
# API_BASE_URL=http://localhost:8000
```

## Step 3: Run the App (30 seconds)

### For Web (Recommended for quick demo)
```bash
flutter run -d chrome
```

The app will open in Chrome at `http://localhost:*` (port varies)

### For Mobile Simulator

**iOS (Mac only):**
```bash
flutter run -d ios
```

**Android:**
```bash
flutter run -d android
```

## Step 4: Login

Use any credentials to login (demo mode):
- Username: `admin` (or anything)
- Password: `password` (or anything)

## What You'll See

1. **Login Screen** - Clean Material Design login form
2. **Dashboard** - Metrics cards, driver list, workload chart, alerts
3. **Calculator** (via drawer or top nav) - Configure weights, calculate assignments

## Demo Features

The app works with **mock data** by default, so you can explore all features without a backend:

- ✅ 10 sample drivers
- ✅ 8 sample jobs  
- ✅ Realistic team metrics
- ✅ Alert notifications
- ✅ Assignment calculations

## With Real Backend

If you have the backend running on `http://localhost:8000`:

1. The app will automatically try to connect
2. If backend responds, real data will be used
3. If backend is unavailable, mock data is used (seamless fallback)

No code changes needed!

## Troubleshooting

### "flutter: command not found"
Install Flutter: https://flutter.dev/docs/get-started/install

### "No devices found"
```bash
# For web
flutter config --enable-web
flutter devices  # Should show "Chrome"

# For mobile, ensure simulator/emulator is running
```

### Web app won't load
```bash
# Clear cache and try again
flutter clean
flutter pub get
flutter run -d chrome
```

### Hot reload not working
Press `r` in the terminal or `R` for full restart

## Next Steps

- Explore the **Dashboard** - see metrics and driver status
- Try the **Calculator** - adjust weights and calculate assignments
- Check the **Alerts** panel - view system notifications
- Open the **Drawer** - navigate between screens

## Development Mode

```bash
# Hot reload enabled (press 'r' to reload)
flutter run -d chrome

# To stop, press 'q' or Ctrl+C
```

## Build for Production

```bash
# Web
flutter build web --release
# Output: build/web/

# Mobile
flutter build apk --release  # Android
flutter build ios --release  # iOS (Mac only)
```

## Getting Help

- Check [README.md](README.md) for detailed docs
- See [FEATURES.md](FEATURES.md) for feature list
- View code examples in `lib/` directory

## Common Tasks

### Add a new screen:
1. Create file in `lib/screens/`
2. Add route in `lib/main.dart`
3. Add navigation in `lib/widgets/app_drawer.dart`

### Connect to real API:
1. Update `.env` with your API URL
2. Modify `lib/services/api_service.dart` if needed
3. Remove mock data fallbacks (optional)

### Run tests:
```bash
flutter test
```

That's it! You're ready to explore the Fair Dispatch Flutter app. 🚀
