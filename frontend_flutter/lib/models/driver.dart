class Driver {
  final String id;
  final String name;
  final String status;
  final double currentWorkload;
  final int assignedJobs;
  final String? location;
  final DateTime? lastActive;

  Driver({
    required this.id,
    required this.name,
    required this.status,
    required this.currentWorkload,
    required this.assignedJobs,
    this.location,
    this.lastActive,
  });

  factory Driver.fromJson(Map<String, dynamic> json) {
    return Driver(
      id: json['id'] ?? json['driver_id'] ?? '',
      name: json['name'] ?? 'Unknown',
      status: json['status'] ?? 'available',
      currentWorkload: (json['current_workload'] ?? json['workload'] ?? 0.0).toDouble(),
      assignedJobs: json['assigned_jobs'] ?? 0,
      location: json['location'],
      lastActive: json['last_active'] != null 
          ? DateTime.parse(json['last_active']) 
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'status': status,
      'current_workload': currentWorkload,
      'assigned_jobs': assignedJobs,
      'location': location,
      'last_active': lastActive?.toIso8601String(),
    };
  }
}
