# Fairness Methodology

## Overview

The Fair Dispatch System ensures equitable workload distribution using quantitative fairness metrics, adaptive modes, and transparent tracking.

## Key Metrics

### Gini Coefficient

**Purpose**: Measure inequality in workload distribution

**Formula**:
```
Gini = (2 × Σ(i × x_i)) / (n × Σ(x_i)) - (n + 1) / n
```

**Interpretation**:
- 0.0 = Perfect equality (everyone has exactly the same)
- < 0.3 = Good fairness ✅
- 0.3-0.5 = Acceptable fairness ⚠️
- > 0.5 = Poor fairness ❌

**Example**:
- 5 drivers: [10, 10, 10, 10, 10] deliveries → Gini = 0.0 (perfect)
- 5 drivers: [5, 8, 10, 12, 15] deliveries → Gini = 0.2 (good)
- 5 drivers: [2, 3, 5, 10, 30] deliveries → Gini = 0.56 (poor)

### Standard Deviation

**Purpose**: Measure spread in workload

**Target**: < 5 deliveries for teams of 10-20 drivers

**Formula**:
```
σ = √(Σ(xi - μ)² / n)
```

### Deviation from Average

**Purpose**: Individual driver fairness score

**Formula**:
```
deviation = (driver_deliveries - team_average) / team_average
```

**Interpretation**:
- < -0.3 = Significantly underworked (catch-up mode)
- -0.3 to -0.1 = Below average
- -0.1 to 0.1 = Balanced ✅
- 0.1 to 0.3 = Above average
- > 0.3 = Overworked (recovery mode) ⚠️

## Fairness Modes

### 1. Recovery Mode

**Triggered When**:
- Deliveries > team average × 1.3
- Difficulty > team average × 1.5
- Consecutive hard routes ≥ 3

**Effects**:
- Priority for easy jobs (difficulty < 0.4)
- Score boost: +20% for easy assignments
- Reduced burnout consideration
- Natural language: "You're in recovery mode after recent difficult deliveries"

**Duration**: Until workload returns to within 20% of average

**Example**:
```
Driver A:
- Today: 15 deliveries (team avg: 10)
- Avg difficulty: 0.8 (team avg: 0.5)
→ Recovery Mode Activated

Next assignments:
- Job 1 (difficulty 0.3): Score +20% boost
- Job 2 (difficulty 0.8): No boost (too hard)
```

### 2. Catch-up Mode

**Triggered When**:
- Deliveries < team average × 0.7
- Missing work opportunities

**Effects**:
- Fairness score boosted to 1.0
- Priority in assignment queue
- Accept slightly longer distances
- Natural language: "You're in catch-up mode to balance your workload"

**Duration**: Until workload reaches 90% of average

**Example**:
```
Driver B:
- Today: 6 deliveries (team avg: 10)
→ Catch-up Mode Activated

Next assignments:
- Any job: Fairness score = 1.0 (max)
- Distance penalty reduced by 10%
```

### 3. Balance Mode (Default)

**Active When**:
- Deviation from average: -0.2 to +0.2
- Normal operation

**Effects**:
- Standard scoring weights
- Natural fairness balancing
- No special adjustments

## Fairness Scoring

### Calculation Process

1. **Get Historical Data**
   - Last 7 days of deliveries
   - Package counts
   - Route difficulties
   - Hours worked

2. **Calculate Individual Metrics**
   ```python
   deliveries_today = count(today's assignments)
   avg_difficulty_today = mean(difficulty of today's jobs)
   total_packages_week = sum(packages last 7 days)
   ```

3. **Calculate Team Metrics**
   ```python
   team_avg_deliveries = mean(all drivers' deliveries today)
   team_avg_difficulty = mean(all drivers' avg difficulty)
   ```

4. **Compute Deviation**
   ```python
   deviation = (deliveries_today - team_avg_deliveries) / team_avg_deliveries
   ```

5. **Generate Fairness Score**
   ```python
   fairness_score = max(0, 1 - abs(deviation))
   ```

### Integration with Assignment

The fairness score (0-1) is multiplied by the fairness weight (20%) to influence the total assignment score:

```python
fairness_contribution = fairness_score × 0.20
total_score = sum(all_factor_contributions)
```

## Workload Balancing Strategies

### Proactive Balancing

**Daily Monitoring**:
- Calculate Gini coefficient after each assignment batch
- Alert if coefficient > 0.3
- Adjust fairness weight dynamically

**Weekly Review**:
- Analyze trends
- Identify consistently over/underworked drivers
- Recommend schedule or territory adjustments

### Reactive Balancing

**Recovery Assignments**:
- Detect overworked drivers immediately
- Queue easier jobs for next assignments
- Reduce work volume if needed

**Catch-up Assignments**:
- Detect underworked drivers
- Prioritize in next assignment batch
- Accept suboptimal distances if needed

## Fairness Transparency

### Driver View

Each driver can see:

```json
{
  "your_deliveries_today": 12,
  "team_average_today": 10,
  "your_difficulty_average": 0.6,
  "team_difficulty_average": 0.5,
  "fairness_score": 0.85,
  "status": "Above Average - May get easier assignments soon",
  "explanation": "You've had more challenging deliveries than average today"
}
```

### Team Dashboard

Managers can see:

```json
{
  "gini_coefficient": 0.25,
  "interpretation": "Good",
  "drivers_in_recovery": ["Alice", "Bob"],
  "drivers_in_catchup": ["Charlie"],
  "recommendations": [
    "Current fairness strategy is working well",
    "Monitor Alice's workload - near burnout threshold"
  ]
}
```

## Contesting Assignments

### Driver Rights

Drivers can contest assignments within 2 hours:

**Contest Process**:
1. Driver submits reason (min 10 chars)
2. System reviews assignment score
3. Checks fairness metrics
4. Generates detailed response

**Review Criteria**:
- Was score < 0.4? (genuinely poor match)
- Is driver in recovery but got hard job?
- Is deviation > 0.5? (severely overworked)

**Outcomes**:
- **Valid Concern**: Assignment may be reassigned
- **Appropriate**: Detailed explanation provided

### Example Contest

```
Driver: "This is my 4th difficult apartment delivery today while 
others are doing houses. This doesn't seem fair."

System Review:
- Driver deliveries: 15 (team avg: 10) → +50%
- Driver avg difficulty: 0.75 (team avg: 0.5) → +50%
- Should be in recovery mode but got difficult assignment

Outcome: VALID_CONCERN
Action: REASSIGN to easier route
```

## Fairness Constraints

### Hard Constraints

These MUST be satisfied:

1. **Capacity**: Never exceed driver capacity
2. **Shift Times**: Only assign during driver's shift
3. **Time Windows**: Respect delivery time windows

### Soft Constraints

These SHOULD be optimized:

1. **Fairness**: Minimize Gini coefficient
2. **Distance**: Minimize total travel
3. **Experience**: Match difficulty with skill
4. **Burnout**: Avoid consecutive hard routes

### Constraint Priority

```
Hard Constraints (must satisfy) >>>
Fairness (20% weight) >
Distance + Capacity (15% each) >
Burnout (15%) >
Other factors
```

## Performance Monitoring

### Daily Metrics

Track every day:
- Gini coefficient
- Standard deviation
- Drivers in each mode
- Contest rate

### Weekly Metrics

Analyze trends:
- Average Gini coefficient
- Fairness score distribution
- Driver satisfaction indicators
- Assignment contest acceptance rate

### Alerts

Automatic alerts when:
- Gini > 0.3 for 2+ consecutive days
- Any driver > 150% of average for 3+ days
- Contest rate > 10%
- Multiple drivers in recovery simultaneously

## Best Practices

### For Managers

1. **Review Daily Dashboard**: Check fairness metrics
2. **Monitor Trends**: Look for persistent imbalances
3. **Adjust Territories**: If geographic imbalance exists
4. **Communicate**: Share fairness data with team
5. **Respond to Contests**: Review within 24 hours

### For Drivers

1. **Check Your Metrics**: View fairness score daily
2. **Understand Modes**: Know when you're in recovery/catch-up
3. **Contest When Needed**: Use within 2-hour window
4. **Trust the System**: It tracks long-term fairness

### For System Administrators

1. **Monitor Gini**: Target < 0.3
2. **Tune Weights**: Adjust if fairness suffering
3. **Review Algorithms**: Check for bias
4. **Update Thresholds**: Based on team size and dynamics

## Future Enhancements

1. **Skill-Based Fairness**: Account for different skill levels
2. **Geographic Fairness**: Balance desirable vs undesirable areas
3. **Time Fairness**: Consider shift preferences
4. **Earning Fairness**: Track and balance earnings potential
5. **Predictive Fairness**: Forecast and prevent imbalances
