# Algorithm Documentation

## Fair Dispatch Assignment Algorithm

### Overview

The Fair Dispatch algorithm uses a sophisticated multi-factor scoring system to assign delivery jobs to drivers. It balances efficiency, fairness, and driver well-being while maintaining transparency.

## Core Algorithm Flow

```
1. Fetch Jobs & Drivers
   ↓
2. Calculate Score Matrix
   - For each (job, driver) pair
   - Calculate 8 individual scores
   - Apply weights
   ↓
3. Assignment Selection
   - Greedy or Hungarian algorithm
   - Consider constraints
   ↓
4. Generate Explanations
   - Natural language reasoning
   - Alternative analysis
   ↓
5. Save & Return
```

## Scoring System

### 1. Capacity Score (15%)

**Purpose**: Match job size with driver capacity

**Formula**:
```python
utilization = job.packages / (driver.max_capacity - driver.current_load)

if 0.6 <= utilization <= 0.8:
    score = 1.0  # Optimal
elif utilization < 0.6:
    score = 0.5 + (utilization / 0.6) * 0.5  # Under-utilized
else:
    score = 1.0 - ((utilization - 0.8) / 0.2) * 0.3  # Over-utilized
```

**Interpretation**:
- 1.0 = Perfect capacity match (60-80% utilization)
- 0.5 = Acceptable but not optimal
- 0.0 = Over capacity or too small

### 2. Distance Score (15%)

**Purpose**: Minimize travel distance

**Formula**:
```python
distance_km = haversine(driver.location, job.destination)

if distance_km <= 2:
    score = 1.0
elif distance_km >= 50:
    score = 0.1
else:
    score = max(0.1, 1.0 - (log(distance_km / 2) / log(25)))
```

**Interpretation**:
- 1.0 = Very close (< 2km)
- 0.5 = Moderate distance (~10km)
- 0.1 = Very far (> 50km)

### 3. Experience Score (10%)

**Purpose**: Match driver experience with route difficulty

**Formula**:
```python
normalized_experience = driver.experience_level / 10.0
diff = abs(normalized_experience - job.route_difficulty)

if normalized_experience >= job.route_difficulty:
    if diff <= 0.2:
        score = 1.0
    else:
        score = max(0.7, 1.0 - diff * 0.5)
else:
    score = max(0.0, 1.0 - diff * 2.0)
```

**Interpretation**:
- 1.0 = Perfect match
- 0.7 = Acceptable (experienced driver)
- < 0.5 = Mismatch (insufficient experience)

### 4. Fairness Score (20%)

**Purpose**: Balance workload across team

**Inputs**:
- Driver's deliveries vs team average
- Recent workload history
- Recovery/catch-up mode status

**Formula**:
```python
deviation = (driver_deliveries - team_average) / team_average

if needs_recovery:
    score = 0.9 if job.difficulty < 0.4 else 0.2
elif needs_catchup:
    score = 1.0
else:
    if deviation < -0.2:
        score = 1.0  # Below average
    elif deviation < 0:
        score = 0.7 + (abs(deviation) / 0.2) * 0.3
    elif deviation < 0.2:
        score = 0.5 + (0.2 - deviation)
    else:
        score = max(0.0, 0.5 - (deviation - 0.2) * 1.5)
```

**Interpretation**:
- 1.0 = Driver needs work (catch-up mode)
- 0.9 = Recovery mode + easy job
- 0.5 = At average workload
- < 0.3 = Above average (may need recovery)

### 5. Burnout Score (15%)

**Purpose**: Prevent driver burnout

**Formula**:
```python
freshness = 1.0 - driver.burnout_score

if job.difficulty > 0.7 and driver.burnout_score > 0.5:
    score = freshness * 0.3  # Hard job + tired = bad
elif job.difficulty < 0.3 and driver.burnout_score > 0.7:
    score = 1.0  # Easy job + tired = recovery
else:
    score = freshness
```

**Interpretation**:
- 1.0 = Fresh driver or recovery assignment
- 0.5 = Moderate energy
- < 0.3 = Tired driver + hard job (avoid)

### 6. Efficiency Score (10%)

**Purpose**: Leverage driver performance

**Formula**:
```python
base_score = driver.performance_rating

if job.priority >= 4:
    score = base_score  # High priority = need good performer
else:
    score = 0.5 + (base_score * 0.5)  # Less critical
```

**Interpretation**:
- Based on historical performance rating (0-1)
- Higher weight for urgent deliveries

### 7. Weather Score (8%)

**Purpose**: Match experience with weather conditions

**Formula**:
```python
weather_difficulty = {
    'clear': 0.0,
    'fog': 0.3,
    'rain': 0.5,
    'snow': 0.7,
    'storm': 0.9
}

normalized_experience = driver.experience_level / 10.0

if normalized_experience >= weather_difficulty:
    score = 1.0
else:
    score = max(0.3, normalized_experience / weather_difficulty)
```

**Interpretation**:
- 1.0 = Driver has sufficient experience
- < 0.5 = May struggle with conditions

### 8. Property Fit Score (7%)

**Purpose**: Match driver with property complexity

**Formula**:
```python
if job.property_type == 'house':
    score = 0.9  # Anyone can do houses
elif job.property_type == 'apartment':
    normalized_exp = driver.experience_level / 10.0
    score = 1.0 if normalized_exp >= 0.5 else 0.5 + normalized_exp
else:  # business
    score = 0.7 + (driver.performance_rating * 0.3)
```

**Interpretation**:
- Houses easier than apartments (stairs, access codes)
- Business requires good communication

## Assignment Methods

### Greedy Algorithm (Default)

**Complexity**: O(n × m × log(n × m))
- n = number of jobs
- m = number of drivers

**Process**:
1. Calculate all (job, driver) scores
2. Sort by score descending
3. Assign highest scoring pairs first
4. Skip if constraints violated
5. Continue until all assigned

**Advantages**:
- Fast
- Simple
- Good results for most cases

**When to use**: Default for real-time assignments

### Hungarian Algorithm (Optional)

**Complexity**: O(n³)

**Process**:
1. Create cost matrix (negate scores)
2. Apply Hungarian algorithm
3. Get globally optimal assignment

**Advantages**:
- Mathematically optimal
- Maximizes total score

**Disadvantages**:
- Slower for large datasets
- May not respect all constraints

**When to use**: Batch processing, when optimal is critical

## Fairness Mechanisms

### Recovery Mode

**Triggered when**:
- Driver has > 30% more deliveries than team average
- Driver's difficulty > 50% higher than team average
- Consecutive hard routes > threshold

**Effects**:
- Prioritize easy jobs (difficulty < 0.4)
- Boost fairness score for easy jobs
- Reduce burnout score consideration

### Catch-up Mode

**Triggered when**:
- Driver has < 70% of team average deliveries
- Driver explicitly flagged as underworked

**Effects**:
- Boost fairness score to 1.0
- Increase assignment priority
- Allow slightly longer distances

### Gini Coefficient Monitoring

**Formula**:
```python
gini = (2 * Σ(i × x_i)) / (n × Σ(x_i)) - (n + 1) / n
```

**Targets**:
- < 0.3 = Good fairness
- 0.3-0.5 = Acceptable
- > 0.5 = Poor (intervention needed)

## Explainability

### Primary Reason Selection

The algorithm identifies the factor that contributed most to the final score:

```python
contributions = {
    factor: individual_score * weight
    for factor, score in scores.items()
}
primary_factor = max(contributions, key=contributions.get)
```

### Alternative Analysis

Top 3 alternative drivers are identified and reasons for not choosing them are generated:

- Score difference > 15%
- Higher burnout
- Capacity constraints
- Fairness considerations

### Natural Language Generation

Explanations are generated in natural language:

```
"Alice was assigned this delivery with a match score of 87%.
She is the closest driver to the delivery location.

Contributing factors:
- Located nearby, minimizing travel time
- Has appropriate experience for route difficulty
- Helps balance team workload

Your fairness standing: You've had fewer deliveries recently 
and deserve this assignment for fairness.

This assignment helps maintain fair workload distribution 
across the team."
```

## Performance Optimization

### Caching Strategy

1. **Fairness Metrics**: 5-minute cache
2. **Weather Data**: 30-minute cache
3. **Assignment Results**: 10-minute cache

### Database Optimization

- Indexes on all foreign keys
- Compound indexes for common queries
- Connection pooling (2-10 connections)

### Computation Optimization

- Vectorized operations where possible
- Early constraint checking
- Lazy evaluation of explanations

## Configuration

### Weight Tuning

Weights can be adjusted via environment variables:

```env
WEIGHT_CAPACITY=0.15
WEIGHT_DISTANCE=0.15
WEIGHT_EXPERIENCE=0.10
WEIGHT_FAIRNESS=0.20      # Highest weight
WEIGHT_BURNOUT=0.15
WEIGHT_EFFICIENCY=0.10
WEIGHT_WEATHER=0.08
WEIGHT_PROPERTY_FIT=0.07
```

**Must sum to 1.0**

### Fairness Thresholds

```env
FAIRNESS_THRESHOLD=0.3           # Gini coefficient target
BURNOUT_THRESHOLD=0.7            # Trigger recovery mode
RECOVERY_MODE_BONUS=0.2          # Score boost in recovery
CATCHUP_MODE_BONUS=0.15          # Score boost in catch-up
MAX_CONSECUTIVE_HARD_ROUTES=3    # Before forcing easier route
```

## Testing & Validation

### Unit Tests

Test each scoring factor independently:
- Boundary conditions
- Edge cases
- Score range validation (0-1)

### Integration Tests

Test complete assignment flow:
- Multiple jobs and drivers
- Constraint satisfaction
- Fairness metrics

### Fairness Validation

Measure:
- Gini coefficient < 0.3
- Standard deviation acceptable
- No driver > 150% of average

## Future Enhancements

1. **Machine Learning**: Learn optimal weights from historical data
2. **Route Optimization**: Integration with routing APIs
3. **Time Window Optimization**: Better time slot assignment
4. **Dynamic Weight Adjustment**: Adapt weights based on context
5. **Multi-objective Optimization**: Pareto-optimal solutions
