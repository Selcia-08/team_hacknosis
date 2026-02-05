/// Models for assignments and scoring

class ScoreBreakdown {
  final double capacityScore;
  final double distanceScore;
  final double experienceScore;
  final double fairnessScore;
  final double burnoutScore;
  final double efficiencyScore;
  final double weatherScore;
  final double propertyFitScore;
  final double totalScore;
  final Map<String, double> weights;

  ScoreBreakdown({
    required this.capacityScore,
    required this.distanceScore,
    required this.experienceScore,
    required this.fairnessScore,
    required this.burnoutScore,
    required this.efficiencyScore,
    required this.weatherScore,
    required this.propertyFitScore,
    required this.totalScore,
    required this.weights,
  });

  factory ScoreBreakdown.fromJson(Map<String, dynamic> json) {
    return ScoreBreakdown(
      capacityScore: (json['capacity_score'] as num).toDouble(),
      distanceScore: (json['distance_score'] as num).toDouble(),
      experienceScore: (json['experience_score'] as num).toDouble(),
      fairnessScore: (json['fairness_score'] as num).toDouble(),
      burnoutScore: (json['burnout_score'] as num).toDouble(),
      efficiencyScore: (json['efficiency_score'] as num).toDouble(),
      weatherScore: (json['weather_score'] as num).toDouble(),
      propertyFitScore: (json['property_fit_score'] as num).toDouble(),
      totalScore: (json['total_score'] as num).toDouble(),
      weights: Map<String, double>.from(
        (json['weights'] as Map).map(
          (key, value) => MapEntry(key.toString(), (value as num).toDouble()),
        ),
      ),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'capacity_score': capacityScore,
      'distance_score': distanceScore,
      'experience_score': experienceScore,
      'fairness_score': fairnessScore,
      'burnout_score': burnoutScore,
      'efficiency_score': efficiencyScore,
      'weather_score': weatherScore,
      'property_fit_score': propertyFitScore,
      'total_score': totalScore,
      'weights': weights,
    };
  }
}

class AlternativeAssignment {
  final String personId;
  final String personName;
  final double score;
  final String reasonNotChosen;

  AlternativeAssignment({
    required this.personId,
    required this.personName,
    required this.score,
    required this.reasonNotChosen,
  });

  factory AlternativeAssignment.fromJson(Map<String, dynamic> json) {
    return AlternativeAssignment(
      personId: json['person_id'],
      personName: json['person_name'],
      score: (json['score'] as num).toDouble(),
      reasonNotChosen: json['reason_not_chosen'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'person_id': personId,
      'person_name': personName,
      'score': score,
      'reason_not_chosen': reasonNotChosen,
    };
  }
}

class AssignmentExplanation {
  final String primaryReason;
  final List<String> contributingFactors;
  final String fairnessContext;
  final List<AlternativeAssignment> alternativesConsidered;
  final String driverBenefit;
  final String teamImpact;

  AssignmentExplanation({
    required this.primaryReason,
    required this.contributingFactors,
    required this.fairnessContext,
    required this.alternativesConsidered,
    required this.driverBenefit,
    required this.teamImpact,
  });

  factory AssignmentExplanation.fromJson(Map<String, dynamic> json) {
    return AssignmentExplanation(
      primaryReason: json['primary_reason'],
      contributingFactors: List<String>.from(json['contributing_factors']),
      fairnessContext: json['fairness_context'],
      alternativesConsidered: (json['alternatives_considered'] as List)
          .map((e) => AlternativeAssignment.fromJson(e))
          .toList(),
      driverBenefit: json['driver_benefit'],
      teamImpact: json['team_impact'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'primary_reason': primaryReason,
      'contributing_factors': contributingFactors,
      'fairness_context': fairnessContext,
      'alternatives_considered':
          alternativesConsidered.map((e) => e.toJson()).toList(),
      'driver_benefit': driverBenefit,
      'team_impact': teamImpact,
    };
  }
}

class Assignment {
  final String jobId;
  final String personId;
  final double score;
  final ScoreBreakdown scoreBreakdown;
  final AssignmentExplanation explanation;
  final String status;
  final String assignedAt;
  final bool contested;
  final String? contestReason;

  Assignment({
    required this.jobId,
    required this.personId,
    required this.score,
    required this.scoreBreakdown,
    required this.explanation,
    required this.status,
    required this.assignedAt,
    required this.contested,
    this.contestReason,
  });

  factory Assignment.fromJson(Map<String, dynamic> json) {
    return Assignment(
      jobId: json['job_id'],
      personId: json['person_id'],
      score: (json['score'] as num).toDouble(),
      scoreBreakdown: ScoreBreakdown.fromJson(json['score_breakdown']),
      explanation: AssignmentExplanation.fromJson(json['explanation']),
      status: json['status'],
      assignedAt: json['assigned_at'],
      contested: json['contested'],
      contestReason: json['contest_reason'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'job_id': jobId,
      'person_id': personId,
      'score': score,
      'score_breakdown': scoreBreakdown.toJson(),
      'explanation': explanation.toJson(),
      'status': status,
      'assigned_at': assignedAt,
      'contested': contested,
      if (contestReason != null) 'contest_reason': contestReason,
    };
  }
}
