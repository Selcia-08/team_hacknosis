# Fair Dispatch UI Design System

## Design Principles

### 1. Transparency
- Clear, readable explanations
- Visual hierarchy for important information
- No hidden complexity

### 2. Fairness
- Visual indicators of balance
- Color-coded status (not just red/green for accessibility)
- Comparative views to show context

### 3. Simplicity
- Clean, uncluttered interfaces
- Progressive disclosure (expand for details)
- Intuitive navigation

### 4. Responsiveness
- Mobile-first approach
- Adaptive layouts
- Touch-friendly targets

## Color Palette

### Primary Colors

```css
/* Blue - Primary actions, information */
--color-blue-50:  #eff6ff
--color-blue-100: #dbeafe
--color-blue-500: #3b82f6
--color-blue-600: #2563eb
--color-blue-700: #1d4ed8

/* Green - Success, positive, balanced */
--color-green-50:  #f0fdf4
--color-green-100: #dcfce7
--color-green-500: #22c55e
--color-green-600: #16a34a
--color-green-700: #15803d

/* Yellow - Warning, attention */
--color-yellow-50:  #fefce8
--color-yellow-100: #fef9c3
--color-yellow-500: #f59e0b
--color-yellow-600: #d97706
--color-yellow-700: #b45309

/* Red - Error, critical, overworked */
--color-red-50:  #fef2f2
--color-red-100: #fee2e2
--color-red-500: #ef4444
--color-red-600: #dc2626
--color-red-700: #b91c1c
```

### Neutral Colors

```css
/* Gray scale */
--color-gray-50:  #f9fafb
--color-gray-100: #f3f4f6
--color-gray-200: #e5e7eb
--color-gray-300: #d1d5db
--color-gray-400: #9ca3af
--color-gray-500: #6b7280
--color-gray-600: #4b5563
--color-gray-700: #374151
--color-gray-800: #1f2937
--color-gray-900: #111827
--color-gray-950: #030712
```

### Semantic Color Usage

| Purpose | Color | Usage |
|---------|-------|-------|
| Balanced/Good | Green | Fairness score 80-100, balanced status |
| Attention | Yellow | Fairness score 60-80, underworked |
| Critical | Red | Fairness score <60, overworked |
| Information | Blue | Actions, links, highlights |
| Neutral | Gray | Text, borders, backgrounds |

## Typography

### Font Stack

```css
font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 
             "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```

### Font Sizes

```css
/* Text */
text-xs:   0.75rem  (12px)
text-sm:   0.875rem (14px)
text-base: 1rem     (16px)
text-lg:   1.125rem (18px)
text-xl:   1.25rem  (20px)
text-2xl:  1.5rem   (24px)

/* Headings */
text-3xl:  1.875rem (30px)
text-4xl:  2.25rem  (36px)
text-5xl:  3rem     (48px)
text-6xl:  3.75rem  (60px)
```

### Font Weights

```css
font-normal:    400
font-medium:    500
font-semibold:  600
font-bold:      700
```

### Line Heights

```css
leading-none:   1
leading-tight:  1.25
leading-normal: 1.5
leading-relaxed: 1.75
```

## Spacing

### Scale

Based on 4px (0.25rem) increments:

```css
0:  0px
1:  4px
2:  8px
3:  12px
4:  16px
5:  20px
6:  24px
8:  32px
10: 40px
12: 48px
16: 64px
20: 80px
24: 96px
```

### Component Spacing

- **Card padding**: `p-6` (24px)
- **Button padding**: `px-4 py-2` (16px horizontal, 8px vertical)
- **Section gap**: `space-y-6` (24px between sections)
- **Grid gap**: `gap-4` or `gap-6` (16px or 24px)

## Components

### Card

**Visual Design**:
- Border: 1px solid gray-200
- Border radius: 8px (`rounded-lg`)
- Background: white
- Shadow: subtle (`shadow-sm`)
- Dark mode: dark:bg-gray-900, dark:border-gray-800

**Usage**:
```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>
    Content
  </CardContent>
</Card>
```

### Button

**Variants**:

1. **Primary** (Call to action)
   - Background: blue-600
   - Hover: blue-700
   - Text: white

2. **Secondary** (Alternative action)
   - Background: gray-200
   - Hover: gray-300
   - Text: gray-900

3. **Outline** (Tertiary action)
   - Border: gray-300
   - Hover: bg-gray-100
   - Text: current color

4. **Ghost** (Subtle action)
   - Background: transparent
   - Hover: gray-100

5. **Destructive** (Dangerous action)
   - Background: red-600
   - Hover: red-700
   - Text: white

**Sizes**:
- Small: `h-8 px-3` (32px height)
- Medium: `h-10 px-4` (40px height)
- Large: `h-12 px-6` (48px height)

### Badge

**Variants** with corresponding colors:

| Variant | Background | Text |
|---------|-----------|------|
| Success | green-100 | green-800 |
| Warning | yellow-100 | yellow-800 |
| Error | red-100 | red-800 |
| Info | blue-100 | blue-800 |
| Default | gray-100 | gray-800 |

**Styling**:
- Border radius: `rounded-full`
- Padding: `px-2.5 py-0.5`
- Font size: `text-xs`
- Font weight: `font-semibold`

### Charts

**Design Guidelines**:
- Use consistent color palette
- Add grid lines for readability
- Include tooltips on hover
- Label axes clearly
- Show legends when multiple series

**Color Assignments**:
- Primary data: Blue (#3b82f6)
- Secondary data: Gray (#94a3b8)
- Positive trend: Green (#10b981)
- Negative trend: Red (#ef4444)
- Warning: Yellow (#f59e0b)

## Layout Patterns

### Page Layout

```tsx
<div className="space-y-6">
  {/* Page Header */}
  <div>
    <h1 className="text-3xl font-bold">Page Title</h1>
    <p className="mt-2 text-gray-600">Description</p>
  </div>
  
  {/* Main Content */}
  <div className="grid gap-6 md:grid-cols-2">
    <Card>Content 1</Card>
    <Card>Content 2</Card>
  </div>
</div>
```

### Grid Layouts

**Two Column**:
```tsx
<div className="grid gap-4 md:grid-cols-2">
  {/* Items */}
</div>
```

**Three Column**:
```tsx
<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
  {/* Items */}
</div>
```

**Four Column**:
```tsx
<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
  {/* Items */}
</div>
```

### Responsive Navigation

```tsx
<nav className="border-b">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
    <div className="flex h-16 justify-between">
      {/* Desktop navigation */}
      <div className="hidden sm:flex sm:space-x-8">
        {/* Nav items */}
      </div>
      
      {/* Mobile menu button */}
      <div className="sm:hidden">
        {/* Hamburger icon */}
      </div>
    </div>
  </div>
</nav>
```

## Interactive States

### Hover States

```css
/* Cards */
hover:bg-gray-50
dark:hover:bg-gray-800

/* Buttons */
hover:bg-blue-700
hover:shadow-md

/* Links */
hover:text-blue-600
hover:underline

/* Table rows */
hover:bg-gray-50
```

### Focus States

```css
/* All interactive elements */
focus-visible:outline-none
focus-visible:ring-2
focus-visible:ring-blue-500
focus-visible:ring-offset-2
```

### Disabled States

```css
/* Buttons and inputs */
disabled:pointer-events-none
disabled:opacity-50
```

### Active States

```css
/* Navigation items */
border-b-2
border-blue-500
text-gray-900
```

## Icons

### Icon Library

Use Lucide React icons:

```bash
npm install lucide-react
```

**Common Icons**:
- `Menu`: Hamburger menu
- `ChevronDown`: Dropdown indicator
- `Check`: Success, completed
- `X`: Close, error
- `AlertTriangle`: Warning
- `Info`: Information
- `TrendingUp`: Positive trend
- `TrendingDown`: Negative trend

**Usage**:
```tsx
import { Check, AlertTriangle } from 'lucide-react';

<Check className="h-5 w-5 text-green-600" />
<AlertTriangle className="h-5 w-5 text-yellow-600" />
```

### Icon Sizes

```css
h-4 w-4  (16px) - Small icons, inline
h-5 w-5  (20px) - Standard icons
h-6 w-6  (24px) - Large icons
h-8 w-8  (32px) - Extra large icons
```

## Animations

### Transitions

```css
/* Default transition */
transition-colors duration-200

/* Hover effects */
transition-all duration-150 ease-in-out

/* Loading spinners */
animate-spin

/* Fade in */
animate-fade-in

/* Slide in */
animate-slide-in
```

### Loading States

**Skeleton Loading**:
```tsx
<div className="animate-pulse space-y-3">
  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
  <div className="h-4 bg-gray-200 rounded"></div>
  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
</div>
```

**Spinner**:
```tsx
<div className="animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-blue-600" />
```

## Accessibility

### Color Contrast

All text meets WCAG 2.1 AA standards:
- Normal text: 4.5:1 contrast ratio
- Large text (18px+): 3:1 contrast ratio

### Keyboard Navigation

- All interactive elements are focusable
- Focus indicators are visible
- Tab order is logical
- Escape key closes modals/dropdowns

### Screen Readers

```tsx
/* Hidden text for screen readers */
<span className="sr-only">Description</span>

/* ARIA labels */
<button aria-label="Close menu">
  <X />
</button>

/* ARIA live regions for dynamic content */
<div aria-live="polite" aria-atomic="true">
  Assignment updated
</div>
```

## Dark Mode

### Implementation

```tsx
/* Add dark: prefix to styles */
<div className="bg-white text-gray-900 dark:bg-gray-900 dark:text-white">
  Content
</div>
```

### Color Adjustments

| Light Mode | Dark Mode |
|------------|-----------|
| bg-white | dark:bg-gray-900 |
| bg-gray-50 | dark:bg-gray-950 |
| text-gray-900 | dark:text-white |
| text-gray-600 | dark:text-gray-400 |
| border-gray-200 | dark:border-gray-800 |

## Responsive Design

### Breakpoints

```css
/* Mobile first approach */
/* Base styles: < 640px */

@media (min-width: 640px) { /* sm */ }
@media (min-width: 768px) { /* md */ }
@media (min-width: 1024px) { /* lg */ }
@media (min-width: 1280px) { /* xl */ }
@media (min-width: 1536px) { /* 2xl */ }
```

### Mobile Adaptations

1. **Single column layouts**
   - Stack cards vertically
   - Full-width buttons
   - Simplified navigation

2. **Touch targets**
   - Minimum 44px × 44px
   - Adequate spacing between elements

3. **Text sizes**
   - Increase base size on mobile
   - Reduce heading sizes

4. **Hide/show elements**
   ```tsx
   <div className="hidden md:block">Desktop only</div>
   <div className="md:hidden">Mobile only</div>
   ```

## Data Visualization

### Chart Colors

**Single Series**:
- Use primary blue (#3b82f6)

**Multiple Series**:
- Series 1: Blue (#3b82f6)
- Series 2: Gray (#94a3b8)
- Series 3: Green (#10b981)
- Series 4: Yellow (#f59e0b)

**Status Colors**:
- Positive: Green (#10b981)
- Neutral: Gray (#94a3b8)
- Negative: Red (#ef4444)
- Warning: Yellow (#f59e0b)

### Chart Guidelines

1. **Always include**:
   - Title
   - Axis labels
   - Legend (if multiple series)
   - Tooltips on hover

2. **Grid lines**:
   - Use subtle gray
   - `strokeDasharray="3 3"` for dashed

3. **Responsive**:
   - Use ResponsiveContainer
   - Adjust aspect ratio for mobile

4. **Animation**:
   - Enable by default
   - Smooth transitions

## Forms

### Input Fields

```tsx
<input
  type="text"
  className="w-full rounded-md border border-gray-300 px-3 py-2 
             focus:border-blue-500 focus:ring-2 focus:ring-blue-500 
             dark:border-gray-700 dark:bg-gray-900"
/>
```

### Select Dropdowns

```tsx
<select
  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 
             dark:border-gray-700 dark:bg-gray-900"
>
  <option>Option 1</option>
  <option>Option 2</option>
</select>
```

### Checkboxes

```tsx
<label className="flex items-center space-x-2">
  <input type="checkbox" className="h-4 w-4" />
  <span>Label</span>
</label>
```

## Error States

### Error Messages

```tsx
<div className="rounded-lg bg-red-50 p-4 dark:bg-red-950">
  <div className="flex">
    <AlertTriangle className="h-5 w-5 text-red-600" />
    <div className="ml-3">
      <h3 className="text-sm font-medium text-red-800 dark:text-red-100">
        Error Title
      </h3>
      <p className="mt-1 text-sm text-red-700 dark:text-red-200">
        Error description
      </p>
    </div>
  </div>
</div>
```

### Empty States

```tsx
<div className="text-center py-12">
  <p className="text-lg text-gray-500">No data available</p>
  <p className="text-sm text-gray-400 mt-2">
    Try adjusting your filters
  </p>
</div>
```

## Best Practices

### Do's

✅ Use semantic HTML elements
✅ Provide alt text for images
✅ Include loading states
✅ Handle errors gracefully
✅ Test on multiple devices
✅ Use consistent spacing
✅ Follow color conventions

### Don'ts

❌ Use color alone to convey information
❌ Create tiny touch targets on mobile
❌ Forget dark mode styles
❌ Ignore keyboard navigation
❌ Use low contrast text
❌ Mix measurement units (use rem)
❌ Hardcode colors (use Tailwind classes)

## Component Examples

### Metric Card

```tsx
<Card>
  <CardContent className="pt-6">
    <div className="text-center">
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Metric Name
      </p>
      <p className="text-3xl font-bold">42</p>
      <p className="text-xs text-green-600 mt-1">
        ↑ 12% from yesterday
      </p>
    </div>
  </CardContent>
</Card>
```

### Status Indicator

```tsx
<div className="flex items-center space-x-2">
  <div className="h-3 w-3 rounded-full bg-green-500" />
  <span className="text-sm font-medium">Online</span>
</div>
```

### Progress Bar

```tsx
<div>
  <div className="flex justify-between mb-1">
    <span className="text-sm font-medium">Progress</span>
    <span className="text-sm text-gray-600">75%</span>
  </div>
  <div className="h-2 bg-gray-200 rounded-full">
    <div 
      className="h-2 bg-blue-600 rounded-full" 
      style={{ width: '75%' }}
    />
  </div>
</div>
```

## Conclusion

This design system ensures consistency, accessibility, and a great user experience across the Fair Dispatch Dashboard. Follow these guidelines when creating new components or modifying existing ones.
