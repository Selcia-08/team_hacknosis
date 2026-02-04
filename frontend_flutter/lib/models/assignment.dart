class Assignment {
  final String jobId;
  final String driverId;
  final double score;
  final String? reason;
  final Map<String, dynamic>? metrics;

  Assignment({
    required this.jobId,
    required this.driverId,
    required this.score,
    this.reason,
    this.metrics,
  });

  factory Assignment.fromJson(Map<String, dynamic> json) {
    return Assignment(
      jobId: json['job_id'] ?? '',
      driverId: json['driver_id'] ?? '',
      score: (json['score'] ?? 0.0).toDouble(),
      reason: json['reason'],
      metrics: json['metrics'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'job_id': jobId,
      'driver_id': driverId,
      'score': score,
      'reason': reason,
      'metrics': metrics,
    };
  }
}
