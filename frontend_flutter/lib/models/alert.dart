class Alert {
  final String id;
  final String type;
  final String message;
  final String severity;
  final DateTime timestamp;
  final bool isRead;

  Alert({
    required this.id,
    required this.type,
    required this.message,
    required this.severity,
    required this.timestamp,
    this.isRead = false,
  });

  factory Alert.fromJson(Map<String, dynamic> json) {
    return Alert(
      id: json['id'] ?? '',
      type: json['type'] ?? 'info',
      message: json['message'] ?? '',
      severity: json['severity'] ?? 'low',
      timestamp: json['timestamp'] != null
          ? DateTime.parse(json['timestamp'])
          : DateTime.now(),
      isRead: json['is_read'] ?? false,
    );
  }
}
