import 'package:flutter/material.dart';
import '../models/delivery_models.dart';
import '../models/fairness_models.dart';

class DriverListWidget extends StatelessWidget {
  final List<DeliveryPerson> drivers;
  final Map<String, FairnessMetrics> fairnessMetrics;

  const DriverListWidget({
    super.key,
    required this.drivers,
    required this.fairnessMetrics,
  });

  @override
  Widget build(BuildContext context) {
    if (drivers.isEmpty) {
      return const Center(
        child: Text('No drivers available'),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: drivers.length,
      itemBuilder: (context, index) {
        final driver = drivers[index];
        final metrics = fairnessMetrics[driver.id];

        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          child: ExpansionTile(
            leading: CircleAvatar(
              backgroundColor: driver.isAvailable ? Colors.green : Colors.grey,
              child: Text(
                driver.name.split(' ').map((n) => n[0]).take(2).join(),
                style: const TextStyle(color: Colors.white),
              ),
            ),
            title: Text(
              driver.name,
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            subtitle: Text(
              '${driver.experienceLevelText} • ${driver.isAvailable ? "Available" : "Unavailable"}',
            ),
            trailing: _buildBurnoutIndicator(driver.burnoutScore),
            children: [
              Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    _buildInfoRow('Experience', '${driver.experienceLevel}/10'),
                    _buildInfoRow('Capacity',
                        '${driver.currentLoad}/${driver.maxCapacity} packages'),
                    _buildInfoRow('Utilization',
                        '${(driver.capacityUtilization * 100).toStringAsFixed(0)}%'),
                    _buildInfoRow(
                        'Burnout', driver.burnoutStatus),
                    _buildInfoRow('Performance',
                        '${(driver.performanceRating * 100).toStringAsFixed(0)}%'),
                    if (metrics != null) ...[
                      const Divider(),
                      _buildInfoRow(
                          'This Week', '${metrics.deliveriesThisWeek} deliveries'),
                      _buildInfoRow('Fairness Score',
                          '${(metrics.fairnessScore * 100).toStringAsFixed(0)}%'),
                      if (metrics.needsRecovery)
                        const Chip(
                          label: Text('Recovery Mode'),
                          backgroundColor: Colors.red,
                          labelStyle: TextStyle(color: Colors.white),
                        ),
                      if (metrics.needsCatchup)
                        const Chip(
                          label: Text('Catch-up Mode'),
                          backgroundColor: Colors.orange,
                          labelStyle: TextStyle(color: Colors.white),
                        ),
                    ],
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(color: Colors.grey)),
          Text(value, style: const TextStyle(fontWeight: FontWeight.w500)),
        ],
      ),
    );
  }

  Widget _buildBurnoutIndicator(double burnoutScore) {
    Color color;
    if (burnoutScore <= 0.3) {
      color = Colors.green;
    } else if (burnoutScore <= 0.6) {
      color = Colors.orange;
    } else {
      color = Colors.red;
    }

    return Container(
      width: 40,
      height: 40,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        border: Border.all(color: color, width: 3),
      ),
      child: Center(
        child: Text(
          '${(burnoutScore * 100).toInt()}',
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.bold,
            color: color,
          ),
        ),
      ),
    );
  }
}
