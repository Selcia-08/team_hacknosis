# Flutter Application Moved

This Flutter application has been moved from `frontend/` to `frontend_flutter/`.

## New Architecture

The project now uses the following structure:

- **frontend/** - Next.js web dashboard (Primary web interface)
- **frontend_flutter/** - Flutter mobile app (Native iOS/Android app)
- **frontend2/** - Legacy React admin interface (Reference)
- **frontend_nextjs_backup/** - Next.js backup (Reference)

## Usage

To run the Flutter mobile app:

```bash
cd frontend_flutter

# Install dependencies
flutter pub get

# Run on mobile
flutter run -d ios      # iOS Simulator
flutter run -d android  # Android Emulator

# Run on web (if needed)
flutter run -d chrome
```

## Documentation

See the [main README](../frontend_flutter/README.md) for full Flutter app documentation.

The primary web dashboard is now in the `frontend/` directory (Next.js).
