# Fair Dispatch Dashboard

Interactive web dashboard for the Fair Dispatch System providing transparency, real-time metrics, and driver-friendly interfaces.

## Features

### 🎯 Driver Dashboard (`/driver/:id`)
- **Personal Fairness Score** with visual indicators
- **Today's Assignments** with detailed breakdowns
- **Natural Language Explanations** for each assignment
- **Workload Comparison** against team averages
- **Performance History** tracking

### 👥 Team Dashboard (`/team`)
- **Team-wide Fairness Metrics** (Gini coefficient, std deviation)
- **Distribution Charts** showing workload balance
- **Driver Comparison Table** (sortable)
- **Recovery & Catch-up Mode** tracking
- **Real-time Status Updates**

### 🧮 Assignment Calculator (`/assignments/calculate`)
- **Job Selection** interface
- **Driver Availability** overview
- **Algorithm Configuration** with weight adjustments
- **Results Preview** with fairness impact

### 📊 Analytics Dashboard (`/analytics`)
- **Performance Trends** over time
- **Fairness Tracking** with Gini coefficient trends
- **Algorithm Insights** showing factor influence
- **Success Rate** metrics

### 🔍 System Monitoring (`/monitoring`)
- **Service Health** indicators
- **Performance Metrics** (latency, cache hit rate)
- **System Resources** (CPU, memory, disk)
- **Recent Activity** log

## Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Maps**: React-Leaflet (ready to integrate)
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:8000`

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The dashboard will be available at `http://localhost:3000`

### Environment Variables

A `.env.local` file has been created with:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Project Structure

```
frontend/
├── app/                      # Next.js App Router pages
│   ├── driver/[id]/         # Driver dashboard
│   ├── team/                # Team dashboard
│   ├── assignments/         # Assignment calculator
│   ├── analytics/           # Analytics dashboard
│   ├── monitoring/          # System monitoring
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Home page
│
├── components/              # React components
│   ├── driver/             # Driver-specific components
│   ├── team/               # Team dashboard components
│   ├── layout/             # Layout components
│   └── ui/                 # Reusable UI components
│
├── services/               # API service layer
│   ├── api.ts             # Base API client
│   ├── drivers.ts         # Driver APIs
│   ├── assignments.ts     # Assignment APIs
│   └── fairness.ts        # Fairness APIs
│
├── types/                  # TypeScript definitions
│   ├── driver.ts
│   ├── assignment.ts
│   ├── fairness.ts
│   └── api.ts
│
└── utils/                  # Utility functions
    ├── formatters.ts      # Date/number formatting
    ├── helpers.ts         # Helper functions
    └── mockData.ts        # Development mock data
```

## Available Scripts

```bash
# Development server
npm run dev

# Production build
npm run build

# Start production server
npm start
```

## API Integration

The dashboard connects to the Fair Dispatch API at `http://localhost:8000`.

### Key Endpoints Used

- `GET /api/v1/transparency/driver/{id}/explanation` - Assignment explanations
- `GET /api/v1/transparency/driver/{id}/fairness-score` - Driver fairness score
- `GET /api/v1/transparency/team/fairness-dashboard` - Team dashboard data
- `POST /api/v1/assignments/calculate` - Calculate assignments
- `GET /api/v1/metrics/fairness` - Fairness metrics

## Development Features

### Mock Data

The dashboard includes comprehensive mock data for development in `utils/mockData.ts`.

### Responsive Design

Fully responsive with breakpoints:
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

### Dark Mode Support

Built-in dark mode using Tailwind CSS.

## Demo

Visit these pages when running locally at `http://localhost:3000`:
- Driver view: `/driver/driver-1`
- Team view: `/team`
- Calculator: `/assignments/calculate`
- Analytics: `/analytics`
- Monitoring: `/monitoring`

## License

MIT License

## Support

GitHub Issues: https://github.com/hariharan1610T/fair-dispatch/issues
