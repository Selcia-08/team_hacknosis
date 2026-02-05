/// Models for fairness metrics and team reports

class FairnessMetrics {
  final String driverId;
  final String driverName;
  final int deliveriesToday;
  final int deliveriesThisWeek;
  final double avgWeeklyDeliveries;
  final int totalPackagesToday;
  final int totalPackagesWeek;
  final double avgDifficultyToday;
  final double avgDifficultyWeek;
  final double teamAvgDeliveries;
  final double teamAvgDifficulty;
  final double deviationFromAverage;
  final double fairnessScore;
  final bool needsRecovery;
  final bool needsCatchup;

  FairnessMetrics({
    required this.driverId,
    required this.driverName,
    required this.deliveriesToday,
    required this.deliveriesThisWeek,
    required this.avgWeeklyDeliveries,
    required this.totalPackagesToday,
    required this.totalPackagesWeek,
    required this.avgDifficultyToday,
    required this.avgDifficultyWeek,
    required this.teamAvgDeliveries,
    required this.teamAvgDifficulty,
    required this.deviationFromAverage,
    required this.fairnessScore,
    required this.needsRecovery,
    required this.needsCatchup,
  });

  factory FairnessMetrics.fromJson(Map<String, dynamic> json) {
    return FairnessMetrics(
      driverId: json['driver_id'],
      driverName: json['driver_name'],
      deliveriesToday: json['deliveries_today'],
      deliveriesThisWeek: json['deliveries_this_week'],
      avgWeeklyDeliveries: (json['avg_weekly_deliveries'] as num).toDouble(),
      totalPackagesToday: json['total_packages_today'],
      totalPackagesWeek: json['total_packages_week'],
      avgDifficultyToday: (json['avg_difficulty_today'] as num).toDouble(),
      avgDifficultyWeek: (json['avg_difficulty_week'] as num).toDouble(),
      teamAvgDeliveries: (json['team_avg_deliveries'] as num).toDouble(),
      teamAvgDifficulty: (json['team_avg_difficulty'] as num).toDouble(),
      deviationFromAverage: (json['deviation_from_average'] as num).toDouble(),
      fairnessScore: (json['fairness_score'] as num).toDouble(),
      needsRecovery: json['needs_recovery'],
      needsCatchup: json['needs_catchup'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'driver_id': driverId,
      'driver_name': driverName,
      'deliveries_today': deliveriesToday,
      'deliveries_this_week': deliveriesThisWeek,
      'avg_weekly_deliveries': avgWeeklyDeliveries,
      'total_packages_today': totalPackagesToday,
      'total_packages_week': totalPackagesWeek,
      'avg_difficulty_today': avgDifficultyToday,
      'avg_difficulty_week': avgDifficultyWeek,
      'team_avg_deliveries': teamAvgDeliveries,
      'team_avg_difficulty': teamAvgDifficulty,
      'deviation_from_average': deviationFromAverage,
      'fairness_score': fairnessScore,
      'needs_recovery': needsRecovery,
      'needs_catchup': needsCatchup,
    };
  }

  String get statusText {
    if (needsRecovery) return 'Recovery Mode';
    if (needsCatchup) return 'Catch-up Mode';
    return 'Balanced';
  }
}

class TeamFairnessReport {
  final String date;
  final int totalDrivers;
  final int totalJobs;
  final double giniCoefficient;
  final double stdDeviation;
  final List<String> driversInRecovery;
  final List<String> driversInCatchup;
  final List<FairnessMetrics> fairnessMetrics;
  final List<String> alerts;
  final List<String> recommendations;

  TeamFairnessReport({
    required this.date,
    required this.totalDrivers,
    required this.totalJobs,
    required this.giniCoefficient,
    required this.stdDeviation,
    required this.driversInRecovery,
    required this.driversInCatchup,
    required this.fairnessMetrics,
    required this.alerts,
    required this.recommendations,
  });

  factory TeamFairnessReport.fromJson(Map<String, dynamic> json) {
    return TeamFairnessReport(
      date: json['date'],
      totalDrivers: json['total_drivers'],
      totalJobs: json['total_jobs'],
      giniCoefficient: (json['gini_coefficient'] as num).toDouble(),
      stdDeviation: (json['std_deviation'] as num).toDouble(),
      driversInRecovery: List<String>.from(json['drivers_in_recovery']),
      driversInCatchup: List<String>.from(json['drivers_in_catchup']),
      fairnessMetrics: (json['fairness_metrics'] as List)
          .map((e) => FairnessMetrics.fromJson(e))
          .toList(),
      alerts: List<String>.from(json['alerts']),
      recommendations: List<String>.from(json['recommendations']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'date': date,
      'total_drivers': totalDrivers,
      'total_jobs': totalJobs,
      'gini_coefficient': giniCoefficient,
      'std_deviation': stdDeviation,
      'drivers_in_recovery': driversInRecovery,
      'drivers_in_catchup': driversInCatchup,
      'fairness_metrics': fairnessMetrics.map((e) => e.toJson()).toList(),
      'alerts': alerts,
      'recommendations': recommendations,
    };
  }

  String get giniStatus {
    if (giniCoefficient < 0.3) return 'Excellent';
    if (giniCoefficient < 0.4) return 'Good';
    if (giniCoefficient < 0.5) return 'Fair';
    return 'Poor';
  }
}
