/// Data models for the Fair Dispatch System
/// Mirrors backend Pydantic models and database schema

class Location {
  final double latitude;
  final double longitude;
  final String? address;

  Location({
    required this.latitude,
    required this.longitude,
    this.address,
  });

  factory Location.fromJson(Map<String, dynamic> json) {
    return Location(
      latitude: (json['latitude'] as num).toDouble(),
      longitude: (json['longitude'] as num).toDouble(),
      address: json['address'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'latitude': latitude,
      'longitude': longitude,
      if (address != null) 'address': address,
    };
  }
}

class DeliveryPerson {
  final String id;
  final String name;
  final int experienceLevel;
  final int maxCapacity;
  final Location currentLocation;
  final String shiftStart;
  final String shiftEnd;
  final double burnoutScore;
  final double performanceRating;
  final int currentLoad;
  final bool isAvailable;

  DeliveryPerson({
    required this.id,
    required this.name,
    required this.experienceLevel,
    required this.maxCapacity,
    required this.currentLocation,
    required this.shiftStart,
    required this.shiftEnd,
    required this.burnoutScore,
    required this.performanceRating,
    required this.currentLoad,
    required this.isAvailable,
  });

  factory DeliveryPerson.fromJson(Map<String, dynamic> json) {
    return DeliveryPerson(
      id: json['id'],
      name: json['name'],
      experienceLevel: json['experience_level'],
      maxCapacity: json['max_capacity'],
      currentLocation: Location.fromJson(json['current_location']),
      shiftStart: json['shift_start'],
      shiftEnd: json['shift_end'],
      burnoutScore: (json['burnout_score'] as num).toDouble(),
      performanceRating: (json['performance_rating'] as num).toDouble(),
      currentLoad: json['current_load'],
      isAvailable: json['is_available'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'experience_level': experienceLevel,
      'max_capacity': maxCapacity,
      'current_location': currentLocation.toJson(),
      'shift_start': shiftStart,
      'shift_end': shiftEnd,
      'burnout_score': burnoutScore,
      'performance_rating': performanceRating,
      'current_load': currentLoad,
      'is_available': isAvailable,
    };
  }

  double get capacityUtilization => currentLoad / maxCapacity;
  
  String get experienceLevelText {
    if (experienceLevel <= 3) return 'Beginner';
    if (experienceLevel <= 7) return 'Intermediate';
    return 'Expert';
  }

  String get burnoutStatus {
    if (burnoutScore <= 0.3) return 'Fresh';
    if (burnoutScore <= 0.6) return 'Moderate';
    return 'High Risk';
  }
}

class DeliveryJob {
  final String id;
  final int packages;
  final Location destination;
  final String propertyType;
  final double routeDistance;
  final int estimatedTime;
  final double routeDifficulty;
  final int priority;
  final String? timeWindowStart;
  final String? timeWindowEnd;
  final List<String> specialRequirements;
  final String status;

  DeliveryJob({
    required this.id,
    required this.packages,
    required this.destination,
    required this.propertyType,
    required this.routeDistance,
    required this.estimatedTime,
    required this.routeDifficulty,
    required this.priority,
    this.timeWindowStart,
    this.timeWindowEnd,
    required this.specialRequirements,
    required this.status,
  });

  factory DeliveryJob.fromJson(Map<String, dynamic> json) {
    return DeliveryJob(
      id: json['id'],
      packages: json['packages'],
      destination: Location.fromJson(json['destination']),
      propertyType: json['property_type'],
      routeDistance: (json['route_distance'] as num).toDouble(),
      estimatedTime: json['estimated_time'],
      routeDifficulty: (json['route_difficulty'] as num).toDouble(),
      priority: json['priority'],
      timeWindowStart: json['time_window_start'],
      timeWindowEnd: json['time_window_end'],
      specialRequirements: List<String>.from(json['special_requirements'] ?? []),
      status: json['status'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'packages': packages,
      'destination': destination.toJson(),
      'property_type': propertyType,
      'route_distance': routeDistance,
      'estimated_time': estimatedTime,
      'route_difficulty': routeDifficulty,
      'priority': priority,
      if (timeWindowStart != null) 'time_window_start': timeWindowStart,
      if (timeWindowEnd != null) 'time_window_end': timeWindowEnd,
      'special_requirements': specialRequirements,
      'status': status,
    };
  }

  String get priorityText {
    switch (priority) {
      case 1:
      case 2:
        return 'Low';
      case 3:
        return 'Medium';
      case 4:
      case 5:
        return 'High';
      default:
        return 'Unknown';
    }
  }

  String get difficultyText {
    if (routeDifficulty <= 0.3) return 'Easy';
    if (routeDifficulty <= 0.6) return 'Moderate';
    return 'Difficult';
  }
}

class WorkloadEntry {
  final String personId;
  final String date;
  final int deliveriesCount;
  final int totalPackages;
  final double totalDistance;
  final double averageDifficulty;
  final double hoursWorked;

  WorkloadEntry({
    required this.personId,
    required this.date,
    required this.deliveriesCount,
    required this.totalPackages,
    required this.totalDistance,
    required this.averageDifficulty,
    required this.hoursWorked,
  });

  factory WorkloadEntry.fromJson(Map<String, dynamic> json) {
    return WorkloadEntry(
      personId: json['person_id'],
      date: json['date'],
      deliveriesCount: json['deliveries_count'],
      totalPackages: json['total_packages'],
      totalDistance: (json['total_distance'] as num).toDouble(),
      averageDifficulty: (json['average_difficulty'] as num).toDouble(),
      hoursWorked: (json['hours_worked'] as num).toDouble(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'person_id': personId,
      'date': date,
      'deliveries_count': deliveriesCount,
      'total_packages': totalPackages,
      'total_distance': totalDistance,
      'average_difficulty': averageDifficulty,
      'hours_worked': hoursWorked,
    };
  }
}
