class TeamMetrics {
  final int totalDrivers;
  final int activeDrivers;
  final int totalJobs;
  final int pendingJobs;
  final double averageWorkload;
  final double utilizationRate;

  TeamMetrics({
    required this.totalDrivers,
    required this.activeDrivers,
    required this.totalJobs,
    required this.pendingJobs,
    required this.averageWorkload,
    required this.utilizationRate,
  });

  factory TeamMetrics.fromJson(Map<String, dynamic> json) {
    return TeamMetrics(
      totalDrivers: json['total_drivers'] ?? 0,
      activeDrivers: json['active_drivers'] ?? 0,
      totalJobs: json['total_jobs'] ?? 0,
      pendingJobs: json['pending_jobs'] ?? 0,
      averageWorkload: (json['average_workload'] ?? 0.0).toDouble(),
      utilizationRate: (json['utilization_rate'] ?? 0.0).toDouble(),
    );
  }
}
