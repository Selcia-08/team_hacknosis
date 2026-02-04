# UI Preview - Flutter Frontend

Since Flutter is not installed in this environment, here's a detailed text-based preview of what the UI looks like:

## 🔐 Login Screen

```
┌─────────────────────────────────────────────┐
│                                             │
│              🚚 [Truck Icon]                │
│                                             │
│            Fair Dispatch                    │
│           Admin Dashboard                   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  Username                           │   │
│  │  [👤 Enter username...]             │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │  Password                           │   │
│  │  [🔒 Enter password...]             │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │           LOGIN                     │   │
│  └─────────────────────────────────────┘   │
│                                             │
│    Demo: Use any username/password         │
│                                             │
└─────────────────────────────────────────────┘
```

## 📊 Dashboard Screen (Desktop Layout)

```
┌───────────────────────────────────────────────────────────────────────────┐
│ ☰  Dashboard               [🔄] [🧮] [🚪]                                  │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐                     │
│  │👥 12    │  │💼 45    │  │⚡ 65.5% │  │📊 75%   │                     │
│  │Total    │  │Total    │  │Average  │  │Utiliz-  │                     │
│  │Drivers  │  │Jobs     │  │Workload │  │ation    │                     │
│  │9 active │  │8 pending│  │Team avg │  │Resource │                     │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘                     │
│                                                                           │
│  ┌─────────────────────────────────────┐  ┌─────────────────────────┐   │
│  │ Driver Workload Distribution        │  │ Recent Alerts       🔔  │   │
│  │                                     │  │                         │   │
│  │  100%┤                              │  │ ⚠️ Driver D008         │   │
│  │   80%┤     ███                      │  │    approaching max      │   │
│  │   60%┤ ██  ███ ██                   │  │    workload (90%)       │   │
│  │   40%┤ ██  ███ ██ █  ██             │  │    5m ago               │   │
│  │   20%┤ ██  ███ ██ █  ██ █           │  │                         │   │
│  │    0%└─────────────────────          │  │ ℹ️ New job J009        │   │
│  │      D001 D002 D003 D004...         │  │    added to queue       │   │
│  │                                     │  │    15m ago              │   │
│  └─────────────────────────────────────┘  │                         │   │
│                                           │ ✅ Assignment calc      │   │
│  ┌─────────────────────────────────────┐  │    completed           │   │
│  │ Driver Status                       │  │    30m ago              │   │
│  │                                     │  │                         │   │
│  │ 👤 John Smith      [ACTIVE]  75%   │  │ ❌ Failed to reach     │   │
│  │    3 jobs assigned                  │  │    Driver D007         │   │
│  │                                     │  │    1h ago               │   │
│  │ 👤 Jane Doe        [ACTIVE]  60%   │  └─────────────────────────┘   │
│  │    2 jobs assigned                  │                                │
│  │                                     │                                │
│  │ 👤 Bob Johnson     [ACTIVE]  85%   │                                │
│  │    4 jobs assigned                  │                                │
│  │                                     │                                │
│  │ 👤 Alice Williams  [AVAILABLE] 40% │                                │
│  │    1 jobs assigned                  │                                │
│  │                                     │                                │
│  │ [... 6 more drivers ...]            │                                │
│  └─────────────────────────────────────┘                                │
│                                                                           │
└───────────────────────────────────────────────────────────────────────────┘
```

## 🧮 Assignment Calculator Screen

```
┌───────────────────────────────────────────────────────────────────────────┐
│ ☰  Assignment Calculator                    [📊 Dashboard] [🚪]           │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  Configure Assignment Weights                                            │
│  Adjust the weights below to control how jobs are assigned to drivers    │
│                                                                           │
│  ┌───────────────────────────────────────────────────────────────────┐   │
│  │ Assignment Factors                                                │   │
│  │                                                                   │   │
│  │ Workload Balance                                          40%    │   │
│  │ ●━━━━━━━━━○────────────────                                      │   │
│  │ Higher weight assigns to drivers with lower current workload     │   │
│  │                                                                   │   │
│  │ Location Proximity                                        30%    │   │
│  │ ●━━━━━━○───────────────────                                      │   │
│  │ Higher weight assigns to drivers closer to job location          │   │
│  │                                                                   │   │
│  │ Skill Match                                               20%    │   │
│  │ ●━━━━○──────────────────────                                     │   │
│  │ Higher weight assigns to drivers with matching skills            │   │
│  │                                                                   │   │
│  │ Job Priority                                              10%    │   │
│  │ ●━○─────────────────────────                                     │   │
│  │ Higher weight prioritizes urgent jobs                            │   │
│  │                                                                   │   │
│  │ ┌───────────────────────────────────────────────────────────┐   │   │
│  │ │ ✓ Total Weight: 100%                                      │   │
│  │ │   Weights are balanced correctly                          │   │
│  │ └───────────────────────────────────────────────────────────┘   │   │
│  │                                                                   │   │
│  │ ┌────────────────────────────────────┐  ┌──────────────────┐    │   │
│  │ │   🧮 Calculate Assignments         │  │  ✓ Apply         │    │   │
│  │ └────────────────────────────────────┘  └──────────────────┘    │   │
│  └───────────────────────────────────────────────────────────────────┘   │
│                                                                           │
│  ┌───────────────────────────────────────────────────────────────────┐   │
│  │ Assignment Results                               5 assignments   │   │
│  │                                                                   │   │
│  │ ┌───────────────────────────────────────────────────────────┐   │   │
│  │ │ Delivery to Downtown                          ⭐ 92.5     │   │   │
│  │ │ Assigned to: Alice Williams                                │   │   │
│  │ │ ℹ️ Best availability and proximity                         │   │   │
│  │ │ [HIGH] [2.5h] [40%]                                        │   │   │
│  │ └───────────────────────────────────────────────────────────┘   │   │
│  │                                                                   │   │
│  │ ┌───────────────────────────────────────────────────────────┐   │   │
│  │ │ Pickup from Warehouse                         ⭐ 88.0     │   │   │
│  │ │ Assigned to: Diana Prince                                  │   │   │
│  │ │ ℹ️ Low workload, nearby location                           │   │   │
│  │ │ [MEDIUM] [1.5h] [30%]                                      │   │   │
│  │ └───────────────────────────────────────────────────────────┘   │   │
│  │                                                                   │   │
│  │ [... 3 more assignments ...]                                     │   │
│  └───────────────────────────────────────────────────────────────────┘   │
│                                                                           │
│  ┌───────────────────────────────────────────────────────────────────┐   │
│  │ 💡 What-If Simulation                                             │   │
│  │                                                                   │   │
│  │ Try different weight combinations to see how they affect          │   │
│  │ assignments:                                                      │   │
│  │                                                                   │   │
│  │ [Balanced] [Workload Focus] [Proximity Focus] [Skill Focus]      │   │
│  └───────────────────────────────────────────────────────────────────┘   │
│                                                                           │
└───────────────────────────────────────────────────────────────────────────┘
```

## 📱 Mobile View (< 600px width)

```
┌──────────────────────┐
│ ☰  Dashboard    [🔄] │
├──────────────────────┤
│                      │
│ ┌──────────────────┐ │
│ │  👥 12           │ │
│ │  Total Drivers   │ │
│ │  9 active        │ │
│ └──────────────────┘ │
│                      │
│ ┌──────────────────┐ │
│ │  💼 45           │ │
│ │  Total Jobs      │ │
│ │  8 pending       │ │
│ └──────────────────┘ │
│                      │
│ ┌──────────────────┐ │
│ │  ⚡ 65.5%        │ │
│ │  Average Workload│ │
│ │  Team average    │ │
│ └──────────────────┘ │
│                      │
│ ┌──────────────────┐ │
│ │  📊 75%          │ │
│ │  Utilization     │ │
│ │  Resource usage  │ │
│ └──────────────────┘ │
│                      │
│ ┌──────────────────┐ │
│ │ Workload Chart   │ │
│ │  [Chart content] │ │
│ └──────────────────┘ │
│                      │
│ ┌──────────────────┐ │
│ │ Recent Alerts    │ │
│ │  ⚠️ Alert 1      │ │
│ │  ℹ️ Alert 2      │ │
│ └──────────────────┘ │
│                      │
│ ┌──────────────────┐ │
│ │ Driver Status    │ │
│ │  [Driver list]   │ │
│ └──────────────────┘ │
│                      │
└──────────────────────┘
```

## 🎨 Color Scheme

- **Primary Blue**: #3B82F6
- **Success Green**: For available/active status, positive metrics
- **Warning Orange**: For medium workload, warnings
- **Error Red**: For high workload, critical alerts
- **Info Blue**: For information alerts
- **Grey Shades**: For secondary text, borders

## ✨ Animations & Interactions

- Smooth page transitions using go_router
- Loading spinners during data fetch
- Pull-to-refresh gesture on dashboard
- Hover effects on buttons and cards (web)
- Ripple effects on touch (Material Design)
- Slider animations in calculator
- Smooth chart rendering
- SnackBar notifications for actions

## 📐 Layout Breakpoints

- **Desktop**: > 900px - Multi-column, side-by-side panels
- **Tablet**: 600-900px - 2-column grids, stacked sections
- **Mobile**: < 600px - Single column, drawer navigation

## 🎯 Material Design Components Used

- AppBar with actions
- Drawer for navigation
- Cards for content grouping
- ListTiles for lists
- Sliders for weight input
- ElevatedButton for primary actions
- OutlinedButton for secondary actions
- TextFormField for input
- CircularProgressIndicator for loading
- SnackBar for feedback
- AlertDialog for confirmations
- Badges for status indicators
- Icons from Material Icons

This is what users will see when they run `flutter run -d chrome`!
