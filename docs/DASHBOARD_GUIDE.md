# Flutter Dashboard Guide

A comprehensive guide to using the Fair Dispatch Flutter Dashboard for visualization of delivery assignments, driver workload, and fairness metrics.

## Overview

The Flutter Dashboard provides an interactive, cross-platform interface for:
- **Real-time fairness monitoring** with Gini coefficient visualization
- **Driver workload tracking** with burnout indicators
- **Job assignment exploration** with explainable AI reasoning
- **Team analytics** with alerts and recommendations

## Features

### 1. Overview Tab

#### Fairness Ring
- **Visual Indicator**: Circular progress ring showing overall fairness
- **Color Coding**:
  - 🟢 Green (Gini < 0.3): Excellent fairness
  - 🟡 Orange (Gini 0.3-0.5): Fair distribution
  - 🔴 Red (Gini > 0.5): Poor distribution
- **Metrics Display**:
  - Percentage fairness score
  - Gini coefficient value
  - Status text

#### KPI Cards
Four key performance indicators displayed in a responsive grid:

1. **Active Drivers**
   - Shows available/total drivers
   - Blue color scheme
   - Icon: 👥 people

2. **Total Packages**
   - Sum of all packages across pending jobs
   - Orange color scheme
   - Icon: 📦 inventory

3. **Pending Jobs**
   - Count of unassigned jobs
   - Red color scheme
   - Icon: ⏳ pending_actions

4. **Assigned Today**
   - Number of assignments made today
   - Green color scheme
   - Icon: ✅ assignment_turned_in

#### Workload Distribution Chart
- **Type**: Horizontal bar chart
- **Data**: Deliveries per driver this week
- **Color Coding**:
  - 🔴 Red: Recovery mode (overworked)
  - 🟠 Orange: Catch-up mode (underworked)
  - 🟢 Green: Perfectly balanced
  - 🔵 Blue: Normal workload
- **Interactivity**: Hover/tap to see details
  - Driver name
  - Delivery count
  - Fairness score percentage

#### System Alerts
Real-time notifications about fairness issues:
- ⚠️ **Warning Alerts** (Orange): Drivers needing attention
- ✅ **Success Alerts** (Green): Positive fairness metrics
- ❌ **Error Alerts** (Red): Critical fairness violations

Examples:
```
⚠️ Driver Carol Davis (driver_003) needs recovery mode - 14 deliveries this week (40% above average)
⚠️ 5 drivers need catch-up assignments to balance workload
✅ Gini coefficient 0.24 is excellent (target < 0.3)
```

#### Recommendations
AI-generated suggestions for improving fairness:
- Priority driver assignments
- Recovery mode activations
- Workload rebalancing strategies
- Monitoring alerts

### 2. Drivers Tab

#### Driver List
Searchable, expandable list of all drivers with detailed information.

**Collapsed View**:
- Avatar with initials
- Name
- Experience level (Beginner/Intermediate/Expert)
- Availability status
- Burnout indicator (circular percentage)

**Expanded View** (tap to expand):
- **Performance Metrics**:
  - Experience: X/10 rating
  - Capacity: Current/Max packages
  - Utilization: % of capacity used
  - Burnout: Status text (Fresh/Moderate/High Risk)
  - Performance: Overall rating %

- **Weekly Statistics** (if available):
  - Deliveries this week
  - Fairness score
  - Special modes (Recovery/Catch-up chips)

**Burnout Indicator**:
- Circular border with color-coded percentage
- Colors:
  - 🟢 Green (0-30%): Fresh
  - 🟠 Orange (31-60%): Moderate
  - 🔴 Red (61-100%): High risk

### 3. Jobs Tab

#### Filter & Sort Controls
- **Status Filter**: All, Pending, Assigned, In Progress, Completed
- **Sort By**:
  - Priority (High to Low)
  - Difficulty (Hard to Easy)
  - Packages (Most to Least)
  - Distance (Far to Near)

#### Job Cards
Each job displayed with:

**Collapsed View**:
- Priority indicator (circular icon with color)
- Job ID
- Package count, distance, property type
- Status chip (color-coded)

**Expanded View**:
- **Destination**: Full address
- **Property Type**: House/Apartment/Business
- **Packages**: Count
- **Distance**: Kilometers
- **Estimated Time**: Minutes
- **Difficulty**: Easy/Moderate/Difficult
- **Priority**: Low/Medium/High

**Special Requirements** (if any):
- Displayed as chips
- Examples:
  - 🔑 elevator_access
  - ✍️ signature_required
  - 🚛 loading_dock
  - 🏢 multiple_floors

**Time Window** (if specified):
- Clock icon + formatted time range
- Example: "⏰ Time Window: 09:00 - 12:00"

**Priority Indicator Colors**:
- 🔴 Red: High priority (4-5)
- 🟠 Orange: Medium priority (3)
- 🟢 Green: Low priority (1-2)

### 4. Assignments Tab

#### Assignment Cards
Detailed view of job-to-driver assignments with explainable AI.

**Header**:
- Score badge (circular, blue)
- Driver name → Job ID
- Package count and distance
- Status chip

**Expanded Details**:

##### 1. Primary Reason
Blue info box with the main AI reasoning:
```
ℹ️ Carol Davis is the best match due to high experience (9/10) 
   and excellent availability with low burnout (0.1)
```

##### 2. Score Breakdown
Visual bars showing 8 scoring factors:
- **Capacity Score**: Space availability
- **Distance Score**: Proximity to job
- **Experience Score**: Skill match
- **Fairness Score**: Workload balance
- **Burnout Score**: Driver wellness
- **Efficiency Score**: Performance rating
- **Weather Score**: Condition handling
- **Property Fit Score**: Property type match

Each bar shows:
- Factor name
- Colored progress bar
- Percentage value

##### 3. Contributing Factors
Bulleted list of reasons supporting the assignment:
```
• Has sufficient capacity (220 packages, needs 50)
• Close proximity (0.8 km away)
• Expert experience level ideal for difficult delivery
• Low burnout score (0.1) ensures quality service
• Fairness score balanced - not overworked this week
```

##### 4. Fairness Context
Green box highlighting fairness implications:
```
⚖️ Fairness Context
Carol has completed 8 deliveries this week vs team average of 10.
This assignment helps maintain fairness balance.
```

##### 5. Driver Benefit & Team Impact
Two side-by-side info boxes:
- **Driver Benefit** (Blue):
  - 👤 How this helps the driver
  - Example: "Manageable workload that utilizes expertise"
  
- **Team Impact** (Purple):
  - 👥 Effect on team fairness
  - Example: "Balances workload distribution"

##### 6. Alternatives Considered
Cards showing other drivers considered:
- Score badge (grey)
- Driver name
- Reason not chosen
- Comparative score

Example:
```
82 Alice Johnson
   "Slightly lower experience for apartment deliveries"
```

## Data Source Modes

The dashboard supports three data source modes, selectable via the toolbar menu:

### 🔄 Hybrid Mode (Recommended)
- **Default mode**
- Tries to load from backend API first
- Falls back to JSON files if API unavailable
- Best for development and demos
- Shows data source icon in toolbar

### ☁️ API Only Mode
- Exclusively uses backend API
- Requires backend to be running
- Shows error if API unavailable
- Best for production use
- Real-time data updates

### 📁 JSON Only Mode (Demo)
- Uses local JSON files only
- No backend required
- Perfect for offline demos
- Fixed dataset (no real-time updates)
- Fast and reliable

**Switching Modes**:
1. Tap the data source icon in toolbar (cloud/folder/sync)
2. Select desired mode from menu
3. Dashboard automatically reloads data

## Responsive Design

### Mobile (< 800px width)
- 2-column KPI grid
- Stacked charts
- Collapsible cards
- Touch-optimized controls

### Tablet (800-1200px)
- 2-column KPI grid
- Side-by-side layouts
- Larger touch targets

### Desktop (> 1200px)
- 4-column KPI grid
- Multi-column layouts
- Mouse hover interactions

## Accessibility

- **Screen Reader Support**: All elements labeled
- **Keyboard Navigation**: Full keyboard control
- **High Contrast**: Works with system theme
- **Text Scaling**: Respects system text size

## Error Handling

### Backend Unavailable
```
❌ Failed to load data: Connection refused
[Retry Button]
```
- Clear error message
- Retry button to attempt reload
- Automatic fallback to JSON in hybrid mode

### Invalid JSON Data
```
⚠️ Warning: Invalid data format
Some features may not work correctly
```
- Graceful degradation
- Partial data display when possible

### Empty States
```
No drivers available
No jobs found
No assignments to display
```
- Clear messaging
- Helpful instructions
- Appropriate icons

## Performance Tips

### Optimizing Load Times
1. **Use JSON mode** for fastest initial load
2. **Enable caching** (automatic in hybrid mode)
3. **Limit data range** (last 7 days is default)

### Memory Management
- Dashboard automatically disposes resources
- Pull-to-refresh releases old data
- Charts use efficient rendering

### Battery Optimization
- No automatic polling (use pull-to-refresh)
- Efficient chart rendering
- Minimal animations (smooth but not excessive)

## Keyboard Shortcuts (Desktop)

- `Ctrl/Cmd + R`: Refresh data
- `Tab`: Navigate between elements
- `Enter`: Expand/collapse cards
- `Arrow Keys`: Navigate lists
- `1-4`: Switch tabs

## Dark Mode Support

The dashboard automatically adapts to system theme:
- **Light Mode**: White backgrounds, dark text
- **Dark Mode**: Dark backgrounds, light text
- **Color Adjustments**: Charts and indicators remain readable

## Troubleshooting

### Dashboard Not Loading
1. Check internet connection (API mode)
2. Verify backend is running (API mode)
3. Ensure JSON files exist (JSON mode)
4. Try switching data source mode
5. Use refresh button

### Charts Not Displaying
1. Ensure data is loaded (check for errors)
2. Verify JSON structure matches schema
3. Check browser console for errors
4. Try refreshing page

### Slow Performance
1. Switch to JSON mode
2. Reduce data range (fewer days)
3. Clear browser cache
4. Update to latest version

### Data Mismatch
1. Verify backend is running latest version
2. Check JSON file timestamps
3. Refresh data (pull-to-refresh)
4. Validate JSON structure

## Advanced Features

### Custom Themes
Modify colors in `lib/main.dart`:
```dart
colorScheme: ColorScheme.fromSeed(
  seedColor: Colors.blue,  // Change to your color
  brightness: Brightness.light,
),
```

### API Configuration
Update endpoint in `lib/services/data_service.dart`:
```dart
static const String baseUrl = 'http://your-api-url:8000';
```

### Data Refresh Interval
Add automatic polling:
```dart
Timer.periodic(Duration(minutes: 5), (_) => _loadData());
```

## Future Enhancements

Planned features:
- [ ] Real-time WebSocket updates
- [ ] Push notifications
- [ ] Advanced filtering options
- [ ] Export to PDF/CSV
- [ ] Custom dashboard layouts
- [ ] Multi-language support
- [ ] Offline mode with sync

## Support

For issues or questions:
- Check [FAQ](../README.md#troubleshooting)
- Review [API Documentation](API.md)
- Submit [GitHub Issue](https://github.com/hariharan1610T/fair-dispatch/issues)

---

**Dashboard Version**: 1.0  
**Last Updated**: February 5, 2026  
**Compatible with**: Fair Dispatch Backend v1.0+
