# Fair Dispatch Dashboard Documentation

## Overview

The Fair Dispatch Dashboard is a comprehensive web interface built with Next.js 14, providing real-time transparency, fairness metrics, and driver-friendly assignment explanations.

## Architecture

### Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript 5+
- **Styling**: Tailwind CSS 3
- **Charts**: Recharts
- **HTTP Client**: Axios
- **State Management**: React Hooks (ready for Zustand/Redux)
- **Maps**: React-Leaflet (ready to integrate)
- **Date Handling**: date-fns

### Project Structure

```
frontend/
├── app/                    # Next.js App Router pages
│   ├── driver/[id]/       # Dynamic driver dashboard
│   ├── team/              # Team fairness dashboard
│   ├── assignments/       # Assignment tools
│   ├── analytics/         # Performance analytics
│   ├── monitoring/        # System monitoring
│   ├── layout.tsx         # Root layout with navbar
│   └── page.tsx           # Homepage
│
├── components/
│   ├── driver/            # Driver-specific components
│   │   ├── FairnessScore.tsx      # Score display with visual indicators
│   │   ├── AssignmentCard.tsx     # Individual assignment cards
│   │   ├── ExplanationPanel.tsx   # Natural language explanations
│   │   └── WorkloadChart.tsx      # Workload comparison charts
│   │
│   ├── team/              # Team dashboard components
│   │   ├── FairnessMetrics.tsx    # Team metrics header
│   │   ├── DistributionChart.tsx  # Workload distribution
│   │   └── DriverTable.tsx        # Sortable driver table
│   │
│   ├── layout/            # Layout components
│   │   └── Navbar.tsx             # Main navigation
│   │
│   └── ui/                # Reusable UI components
│       ├── Card.tsx               # Container component
│       ├── Button.tsx             # Button with variants
│       ├── Badge.tsx              # Status badges
│       └── Loading.tsx            # Loading states
│
├── services/              # API service layer
│   ├── api.ts            # Axios client with interceptors
│   ├── drivers.ts        # Driver-related APIs
│   ├── assignments.ts    # Assignment APIs
│   └── fairness.ts       # Fairness metrics APIs
│
├── types/                # TypeScript definitions
│   ├── driver.ts         # Driver & workload types
│   ├── assignment.ts     # Assignment & job types
│   ├── fairness.ts       # Fairness metrics types
│   └── api.ts            # API response types
│
└── utils/                # Utility functions
    ├── formatters.ts     # Date, number, distance formatting
    ├── helpers.ts        # Helper functions & Tailwind utils
    └── mockData.ts       # Development mock data
```

## Dashboard Pages

### 1. Home Page (`/`)

**Purpose**: Landing page with navigation to all dashboards

**Features**:
- Overview cards for each dashboard
- Feature highlights
- Quick navigation links

**Components Used**:
- Card, Button components
- Grid layout

---

### 2. Driver Dashboard (`/driver/[id]`)

**Purpose**: Personal view for individual drivers to see their assignments and fairness

**Key Components**:

#### FairnessScore Component
- Large circular score display (0-100 scale)
- Color coding: Green (80-100), Yellow (60-80), Red (0-60)
- Trend indicators (↑ ↓ →)
- Status badge (Balanced, Overworked, Underworked)
- Deviation from team average

#### AssignmentCard Component
- Job details (destination, packages, time)
- Priority indicators (High, Medium, Low)
- Difficulty rating
- Property type
- Assignment status
- Score display

#### ExplanationPanel Component
- Primary reason (highlighted)
- Contributing factors (bullet list)
- Fairness context (comparison)
- Driver benefit explanation
- Alternatives considered (expandable)

#### WorkloadChart Component
- Bar chart: Driver vs Team Average
- Metrics: Deliveries, Packages, Distance, Difficulty
- Deviation percentages
- Color coding

**Data Flow**:
```
URL Param (driver ID) → Mock Data → Components → Display
```

**API Integration**:
```typescript
// Fetch driver fairness score
GET /api/v1/transparency/driver/{id}/fairness-score

// Fetch assignment explanation
GET /api/v1/transparency/driver/{id}/explanation

// Fetch workload history
GET /api/v1/person/{id}/workload?days=7
```

---

### 3. Team Dashboard (`/team`)

**Purpose**: Overview of team-wide fairness and performance

**Key Components**:

#### FairnessMetrics Component
- Gini Coefficient (with target indicator)
- Standard Deviation
- Coefficient of Variation
- Max/Min Ratio
- Overall Fairness Score

#### DistributionChart Component
- Bar chart showing deliveries per driver
- Color coding:
  - Green: Balanced (within 15% of average)
  - Yellow: Under average (>15% below)
  - Red: Over average (>15% above)
- Average reference line

#### DriverTable Component
- Sortable columns (click to sort)
- Columns:
  - Name
  - Deliveries
  - Packages
  - Distance
  - Difficulty
  - Fairness Score
  - Status
- Hover effects
- Responsive design

**Recovery & Catch-up Tracking**:
- Lists drivers in recovery mode (overworked)
- Lists drivers in catch-up mode (underworked)
- Shows deviation percentages

**API Integration**:
```typescript
// Fetch team dashboard
GET /api/v1/transparency/team/fairness-dashboard

// Fetch inequality metrics
GET /api/v1/transparency/team/inequality-metrics
```

---

### 4. Assignment Calculator (`/assignments/calculate`)

**Purpose**: Interactive tool for calculating optimal assignments

**Features**:
- Pending jobs selector (checkboxes)
- Available drivers list
- Algorithm configuration:
  - Optimization method (Greedy/Hungarian)
  - Fairness strategy
- Calculate button
- Results display

**Workflow**:
1. Select pending jobs
2. View available drivers
3. Configure algorithm parameters
4. Calculate optimal assignments
5. Review results
6. Apply assignments (future feature)

**API Integration**:
```typescript
// Calculate assignments
POST /api/v1/assignments/calculate
{
  jobs: Job[],
  persons: string[],
  use_hungarian: boolean
}

// Batch assign
POST /api/v1/assignments/batch
```

---

### 5. Analytics Dashboard (`/analytics`)

**Purpose**: Deep insights and historical analysis

**Features**:
- Performance trends (line charts)
- Fairness trends over time
- Algorithm factor influence
- Success rate metrics
- Assignment statistics

**Charts**:
- Average Score Trend
- Completion Rate Trend
- Gini Coefficient Timeline
- Factor Influence Bars

---

### 6. System Monitoring (`/monitoring`)

**Purpose**: Technical health monitoring

**Features**:
- Service health status
- Performance metrics
- System resources (CPU, Memory, Disk)
- Recent activity log

**Services Monitored**:
- API Server
- Database
- Redis Cache
- Weather API

---

## Components Reference

### UI Components

#### Card Component
```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';

<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>
    Content goes here
  </CardContent>
  <CardFooter>
    Footer content
  </CardFooter>
</Card>
```

#### Button Component
```tsx
import { Button } from '@/components/ui/Button';

<Button variant="primary" size="md">
  Click Me
</Button>

// Variants: default, primary, secondary, outline, ghost, destructive
// Sizes: sm, md, lg
```

#### Badge Component
```tsx
import { Badge } from '@/components/ui/Badge';

<Badge variant="success">Active</Badge>

// Variants: default, success, warning, error, info
```

---

## API Service Layer

### Base API Client

```typescript
// services/api.ts
import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  timeout: 30000,
});

// Automatic token handling
// Request/response interceptors
```

### Driver Service

```typescript
import { driverService } from '@/services/drivers';

// Get all drivers
const drivers = await driverService.getDrivers();

// Get fairness score
const score = await driverService.getFairnessScore('driver-1');

// Get explanation
const explanation = await driverService.getExplanation('driver-1');

// Contest assignment
await driverService.contestAssignment('driver-1', 'job-1', 'Too difficult');
```

### Assignment Service

```typescript
import { assignmentService } from '@/services/assignments';

// Calculate assignments
const result = await assignmentService.calculateAssignments({
  jobs: [...],
  persons: ['driver-1', 'driver-2'],
  use_hungarian: false
});

// Get pending jobs
const jobs = await assignmentService.getPendingJobs();
```

---

## Type Definitions

### Driver Types

```typescript
interface Driver {
  id: string;
  name: string;
  vehicle_type: string;
  capacity: number;
  experience_level: number;
  status: 'available' | 'busy' | 'offline';
}

interface FairnessMetrics {
  fairness_score: number;
  deliveries_today: number;
  team_avg_deliveries: number;
  deviation_from_average: number;
  needs_recovery: boolean;
  needs_catchup: boolean;
}
```

### Assignment Types

```typescript
interface Assignment {
  job_id: string;
  person_id: string;
  score: number;
  score_breakdown: ScoreBreakdown;
  status: 'pending' | 'in_progress' | 'completed';
  explanation?: AssignmentExplanation;
}

interface Job {
  id: string;
  destination: Location;
  packages: number;
  priority: 'low' | 'medium' | 'high';
  difficulty: number;
  property_type: 'house' | 'apartment' | 'business';
}
```

---

## Styling Guidelines

### Color Scheme

- **Primary**: Blue (#3b82f6) - Actions, links
- **Success**: Green (#10b981) - Positive, balanced
- **Warning**: Yellow (#f59e0b) - Attention needed
- **Error**: Red (#ef4444) - Critical, overworked
- **Info**: Sky Blue - Information
- **Gray**: Various shades for text and backgrounds

### Responsive Breakpoints

```css
/* Mobile */
@media (max-width: 639px) {
  /* Single column */
}

/* Tablet */
@media (min-width: 640px) and (max-width: 1023px) {
  /* 2 columns */
}

/* Desktop */
@media (min-width: 1024px) {
  /* Full layout */
}
```

### Tailwind Utilities

```typescript
// utils/helpers.ts
import { cn } from '@/utils/helpers';

// Combine classes with proper merge
<div className={cn('base-class', conditional && 'conditional-class')}>
```

---

## Mock Data

For development without backend:

```typescript
import { mockDrivers, mockFairnessMetrics, mockAssignments } from '@/utils/mockData';

// Use mock data in components
const driver = mockDrivers[0];
const metrics = mockFairnessMetrics;
```

---

## Development Workflow

### Running Locally

```bash
cd frontend
npm install
npm run dev
```

Access at: `http://localhost:3000`

### Building for Production

```bash
npm run build
npm start
```

### Type Checking

```bash
npx tsc --noEmit
```

---

## Testing

### Manual Testing Checklist

- [ ] Home page loads correctly
- [ ] Driver dashboard shows data
- [ ] Team dashboard charts render
- [ ] Navigation works on all pages
- [ ] Responsive design on mobile
- [ ] Dark mode (if implemented)
- [ ] API error handling

---

## Performance Optimization

### Code Splitting
- Automatic with Next.js App Router
- Dynamic imports for heavy components

### Image Optimization
- Use Next.js Image component
- Automatic format conversion (WebP)

### API Caching
- React Query (ready to integrate)
- Service worker caching (future)

---

## Accessibility

### WCAG 2.1 Compliance

- ✅ Semantic HTML
- ✅ ARIA labels
- ✅ Keyboard navigation
- ✅ Color contrast (4.5:1 for text)
- ✅ Focus indicators

### Screen Reader Support

All interactive elements have proper labels:
```tsx
<button aria-label="Calculate assignments">
  Calculate
</button>
```

---

## Deployment

### Environment Variables

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Production Deployment

```bash
# Build
npm run build

# Start
npm start
```

Runs on port 3000 by default.

---

## Troubleshooting

### Build Fails

```bash
# Clear cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### API Connection Issues

1. Check backend is running: `http://localhost:8000/health`
2. Verify CORS settings in backend
3. Check `.env.local` has correct API URL

### TypeScript Errors

```bash
# Check types
npx tsc --noEmit

# Generate route types
npm run build
```

---

## Future Enhancements

### Planned Features

1. **Real-time Updates**
   - WebSocket integration
   - Live assignment feed
   - Automatic refresh

2. **Export Features**
   - PDF reports
   - CSV data export
   - Print-friendly views

3. **Advanced Filtering**
   - Date range filters
   - Driver search
   - Status filters

4. **Mobile App**
   - React Native version
   - Push notifications
   - Offline support

5. **Customization**
   - User preferences
   - Dashboard layouts
   - Theme customization

---

## API Endpoints Reference

### Driver Endpoints

```
GET  /api/v1/drivers
GET  /api/v1/drivers/{id}
GET  /api/v1/transparency/driver/{id}/fairness-score
GET  /api/v1/transparency/driver/{id}/explanation
POST /api/v1/transparency/driver/{id}/contest-assignment
GET  /api/v1/person/{id}/workload
```

### Assignment Endpoints

```
POST /api/v1/assignments/calculate
POST /api/v1/assignments/batch
GET  /api/v1/jobs
```

### Fairness Endpoints

```
GET /api/v1/transparency/team/fairness-dashboard
GET /api/v1/transparency/team/inequality-metrics
GET /api/v1/metrics/fairness
```

---

## Contributing

### Code Style

- Use TypeScript strict mode
- Follow Tailwind CSS conventions
- Keep components small (<300 lines)
- Add JSDoc comments
- Use meaningful variable names

### Component Guidelines

1. **Single Responsibility**: One purpose per component
2. **Props Interface**: Always define prop types
3. **Error Boundaries**: Handle errors gracefully
4. **Loading States**: Show loading indicators
5. **Accessibility**: Include ARIA labels

### Pull Request Process

1. Create feature branch
2. Implement changes
3. Test thoroughly
4. Update documentation
5. Submit PR with description

---

## Support

For questions or issues:
- GitHub Issues: https://github.com/hariharan1610T/fair-dispatch/issues
- Documentation: `/docs` directory

---

## License

MIT License - See LICENSE file for details
