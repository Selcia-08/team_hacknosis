class Job {
  final String id;
  final String title;
  final String description;
  final String priority;
  final String status;
  final double estimatedDuration;
  final String? assignedDriverId;
  final DateTime? createdAt;
  final DateTime? dueDate;

  Job({
    required this.id,
    required this.title,
    required this.description,
    required this.priority,
    required this.status,
    required this.estimatedDuration,
    this.assignedDriverId,
    this.createdAt,
    this.dueDate,
  });

  factory Job.fromJson(Map<String, dynamic> json) {
    return Job(
      id: json['id'] ?? json['job_id'] ?? '',
      title: json['title'] ?? 'Untitled Job',
      description: json['description'] ?? '',
      priority: json['priority'] ?? 'medium',
      status: json['status'] ?? 'pending',
      estimatedDuration: (json['estimated_duration'] ?? json['duration'] ?? 0.0).toDouble(),
      assignedDriverId: json['assigned_driver_id'] ?? json['driver_id'],
      createdAt: json['created_at'] != null 
          ? DateTime.parse(json['created_at']) 
          : null,
      dueDate: json['due_date'] != null 
          ? DateTime.parse(json['due_date']) 
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'priority': priority,
      'status': status,
      'estimated_duration': estimatedDuration,
      'assigned_driver_id': assignedDriverId,
      'created_at': createdAt?.toIso8601String(),
      'due_date': dueDate?.toIso8601String(),
    };
  }
}
