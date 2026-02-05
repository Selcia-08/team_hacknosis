# Fair Dispatch

A comprehensive job dispatch and driver management system with multiple frontend options.

## Project Structure

```
fair-dispatch/
├── frontend/              # React frontend (legacy)
├── frontend2/             # Next.js frontend 
├── frontend_flutter/      # Flutter web/mobile frontend (NEW!)
├── backend/               # FastAPI backend
└── README.md              # This file
```

## Frontend Options

### 1. Flutter Frontend (`frontend_flutter/`)
**NEW!** Modern, cross-platform application built with Flutter.

**Features:**
- 📱 Web and mobile support (iOS, Android)
- 🎨 Material Design 3 UI
- 📊 Interactive charts and dashboards
- 🔄 Real-time data synchronization
- 📱 Responsive design for all screen sizes

**Quick Start:**
```bash
cd frontend_flutter
flutter pub get
flutter run -d chrome
```

See [frontend_flutter/README.md](frontend_flutter/README.md) for detailed documentation.

### 2. Next.js Frontend (`frontend2/`)
Modern React frontend with server-side rendering.

### 3. React Frontend (`frontend/`)
Original React-based frontend implementation.

## Backend

FastAPI-based REST API server with PostgreSQL and Redis support.

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/hariharan1610T/fair-dispatch.git
   cd fair-dispatch
   ```

2. **Choose your frontend:**
   - For Flutter (recommended for mobile): `cd frontend_flutter`
   - For Next.js: `cd frontend2`
   - For React: `cd frontend`

3. **Follow the respective README for setup instructions**

## Features

- **Admin Dashboard**: Monitor team metrics and driver status
- **Assignment Calculator**: Optimize job assignments with configurable weights
- **Driver Management**: Track driver availability and workload
- **Job Management**: Create, assign, and track jobs
- **Real-time Alerts**: Stay informed of system events
- **Analytics**: Visualize workload distribution and team performance

## Technology Stack

- **Frontend Options:**
  - Flutter (Dart) - Cross-platform
  - Next.js (React, TypeScript)
  - React (JavaScript)
  
- **Backend:**
  - FastAPI (Python)
  - PostgreSQL
  - Redis

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

Copyright © 2024 Fair Dispatch
 
