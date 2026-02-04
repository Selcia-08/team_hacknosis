import 'package:flutter/material.dart';
import '../models/driver.dart';

class DriverList extends StatelessWidget {
  final List<Driver> drivers;

  const DriverList({super.key, required this.drivers});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Driver Status',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 16),
            if (drivers.isEmpty)
              const Center(
                child: Padding(
                  padding: EdgeInsets.all(32),
                  child: Text('No drivers available'),
                ),
              )
            else
              ListView.separated(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: drivers.length,
                separatorBuilder: (context, index) => const Divider(),
                itemBuilder: (context, index) {
                  final driver = drivers[index];
                  return _buildDriverItem(context, driver);
                },
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildDriverItem(BuildContext context, Driver driver) {
    return ListTile(
      leading: CircleAvatar(
        backgroundColor: _getStatusColor(driver.status).withOpacity(0.2),
        child: Text(
          driver.name.substring(0, 1).toUpperCase(),
          style: TextStyle(
            color: _getStatusColor(driver.status),
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
      title: Text(driver.name),
      subtitle: Text('${driver.assignedJobs} jobs assigned'),
      trailing: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          _buildStatusBadge(driver.status),
          const SizedBox(height: 4),
          Text(
            '${driver.currentWorkload.toStringAsFixed(0)}%',
            style: TextStyle(
              color: _getWorkloadColor(driver.currentWorkload),
              fontWeight: FontWeight.bold,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatusBadge(String status) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      decoration: BoxDecoration(
        color: _getStatusColor(status).withOpacity(0.2),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Text(
        status.toUpperCase(),
        style: TextStyle(
          color: _getStatusColor(status),
          fontSize: 10,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }

  Color _getStatusColor(String status) {
    switch (status.toLowerCase()) {
      case 'active':
        return Colors.green;
      case 'available':
        return Colors.blue;
      case 'break':
        return Colors.orange;
      case 'offline':
        return Colors.grey;
      default:
        return Colors.grey;
    }
  }

  Color _getWorkloadColor(double workload) {
    if (workload >= 80) return Colors.red;
    if (workload >= 60) return Colors.orange;
    return Colors.green;
  }
}
