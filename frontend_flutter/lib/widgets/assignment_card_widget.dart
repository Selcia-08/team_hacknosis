import 'package:flutter/material.dart';
import '../models/assignment_models.dart';
import '../models/delivery_models.dart';

class AssignmentCardWidget extends StatelessWidget {
  final Assignment assignment;
  final DeliveryPerson driver;
  final DeliveryJob job;

  const AssignmentCardWidget({
    super.key,
    required this.assignment,
    required this.driver,
    required this.job,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      child: ExpansionTile(
        leading: CircleAvatar(
          backgroundColor: Colors.blue,
          child: Text(
            '${(assignment.score * 100).toInt()}',
            style: const TextStyle(color: Colors.white, fontSize: 12),
          ),
        ),
        title: Text(
          '${driver.name} → Job ${job.id}',
          style: const TextStyle(fontWeight: FontWeight.bold),
        ),
        subtitle: Text(
          '${job.packages} packages • ${job.routeDistance.toStringAsFixed(1)} km',
        ),
        trailing: Chip(
          label: Text(assignment.status),
          backgroundColor: _getStatusColor(assignment.status),
          labelStyle: const TextStyle(color: Colors.white, fontSize: 11),
        ),
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Primary Reason
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.blue[50],
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.info_outline, color: Colors.blue),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          assignment.explanation.primaryReason,
                          style: const TextStyle(fontWeight: FontWeight.w500),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),

                // Score Breakdown
                const Text(
                  'Score Breakdown',
                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                ),
                const SizedBox(height: 8),
                _buildScoreBars(),
                const SizedBox(height: 16),

                // Contributing Factors
                const Text(
                  'Contributing Factors',
                  style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                ),
                const SizedBox(height: 8),
                ...assignment.explanation.contributingFactors
                    .map((factor) => Padding(
                          padding: const EdgeInsets.only(bottom: 4),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text('• ', style: TextStyle(fontSize: 16)),
                              Expanded(child: Text(factor)),
                            ],
                          ),
                        )),
                const SizedBox(height: 16),

                // Fairness Context
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.green[50],
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: Colors.green[200]!),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: const [
                          Icon(Icons.balance, color: Colors.green, size: 20),
                          SizedBox(width: 8),
                          Text(
                            'Fairness Context',
                            style: TextStyle(
                              fontWeight: FontWeight.bold,
                              color: Colors.green,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text(assignment.explanation.fairnessContext),
                    ],
                  ),
                ),
                const SizedBox(height: 16),

                // Driver Benefit & Team Impact
                Row(
                  children: [
                    Expanded(
                      child: _buildInfoBox(
                        'Driver Benefit',
                        assignment.explanation.driverBenefit,
                        Colors.blue,
                        Icons.person,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: _buildInfoBox(
                        'Team Impact',
                        assignment.explanation.teamImpact,
                        Colors.purple,
                        Icons.groups,
                      ),
                    ),
                  ],
                ),

                // Alternatives Considered
                if (assignment.explanation.alternativesConsidered.isNotEmpty) ...[
                  const SizedBox(height: 16),
                  const Text(
                    'Alternatives Considered',
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                  ),
                  const SizedBox(height: 8),
                  ...assignment.explanation.alternativesConsidered
                      .map((alt) => Card(
                            color: Colors.grey[100],
                            child: ListTile(
                              leading: CircleAvatar(
                                backgroundColor: Colors.grey,
                                child: Text(
                                  '${(alt.score * 100).toInt()}',
                                  style: const TextStyle(
                                      color: Colors.white, fontSize: 11),
                                ),
                              ),
                              title: Text(alt.personName),
                              subtitle: Text(alt.reasonNotChosen),
                            ),
                          )),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildScoreBars() {
    final breakdown = assignment.scoreBreakdown;
    final scores = [
      ('Capacity', breakdown.capacityScore, Colors.blue),
      ('Distance', breakdown.distanceScore, Colors.green),
      ('Experience', breakdown.experienceScore, Colors.orange),
      ('Fairness', breakdown.fairnessScore, Colors.purple),
      ('Burnout', breakdown.burnoutScore, Colors.red),
      ('Efficiency', breakdown.efficiencyScore, Colors.teal),
      ('Weather', breakdown.weatherScore, Colors.lightBlue),
      ('Property Fit', breakdown.propertyFitScore, Colors.amber),
    ];

    return Column(
      children: scores.map((score) {
        return Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Row(
            children: [
              SizedBox(
                width: 100,
                child: Text(score.$1,
                    style: const TextStyle(fontSize: 12)),
              ),
              Expanded(
                child: Stack(
                  children: [
                    Container(
                      height: 20,
                      decoration: BoxDecoration(
                        color: Colors.grey[200],
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ),
                    FractionallySizedBox(
                      widthFactor: score.$2,
                      child: Container(
                        height: 20,
                        decoration: BoxDecoration(
                          color: score.$3,
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              SizedBox(
                width: 35,
                child: Text(
                  '${(score.$2 * 100).toInt()}%',
                  style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold),
                ),
              ),
            ],
          ),
        );
      }).toList(),
    );
  }

  Widget _buildInfoBox(String title, String content, Color color, IconData icon) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: color.withOpacity(0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, color: color, size: 16),
              const SizedBox(width: 4),
              Text(
                title,
                style: TextStyle(
                  fontWeight: FontWeight.bold,
                  fontSize: 12,
                  color: color,
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(content, style: const TextStyle(fontSize: 11)),
        ],
      ),
    );
  }

  Color _getStatusColor(String status) {
    switch (status) {
      case 'assigned':
        return Colors.blue;
      case 'in_progress':
        return Colors.purple;
      case 'completed':
        return Colors.green;
      case 'contested':
        return Colors.red;
      default:
        return Colors.grey;
    }
  }
}
