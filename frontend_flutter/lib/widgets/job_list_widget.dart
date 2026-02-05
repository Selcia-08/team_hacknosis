import 'package:flutter/material.dart';
import '../models/delivery_models.dart';

class JobListWidget extends StatefulWidget {
  final List<DeliveryJob> jobs;

  const JobListWidget({
    super.key,
    required this.jobs,
  });

  @override
  State<JobListWidget> createState() => _JobListWidgetState();
}

class _JobListWidgetState extends State<JobListWidget> {
  String _filterStatus = 'all';
  String _sortBy = 'priority';

  @override
  Widget build(BuildContext context) {
    var filteredJobs = widget.jobs;

    // Filter
    if (_filterStatus != 'all') {
      filteredJobs =
          filteredJobs.where((j) => j.status == _filterStatus).toList();
    }

    // Sort
    filteredJobs.sort((a, b) {
      switch (_sortBy) {
        case 'priority':
          return b.priority.compareTo(a.priority);
        case 'difficulty':
          return b.routeDifficulty.compareTo(a.routeDifficulty);
        case 'packages':
          return b.packages.compareTo(a.packages);
        case 'distance':
          return b.routeDistance.compareTo(a.routeDistance);
        default:
          return 0;
      }
    });

    return Column(
      children: [
        // Filter and Sort Bar
        Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              Expanded(
                child: DropdownButtonFormField<String>(
                  value: _filterStatus,
                  decoration: const InputDecoration(
                    labelText: 'Status',
                    border: OutlineInputBorder(),
                    contentPadding:
                        EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  ),
                  items: const [
                    DropdownMenuItem(value: 'all', child: Text('All')),
                    DropdownMenuItem(value: 'pending', child: Text('Pending')),
                    DropdownMenuItem(value: 'assigned', child: Text('Assigned')),
                    DropdownMenuItem(
                        value: 'in_progress', child: Text('In Progress')),
                    DropdownMenuItem(
                        value: 'completed', child: Text('Completed')),
                  ],
                  onChanged: (value) {
                    setState(() {
                      _filterStatus = value!;
                    });
                  },
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: DropdownButtonFormField<String>(
                  value: _sortBy,
                  decoration: const InputDecoration(
                    labelText: 'Sort By',
                    border: OutlineInputBorder(),
                    contentPadding:
                        EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  ),
                  items: const [
                    DropdownMenuItem(value: 'priority', child: Text('Priority')),
                    DropdownMenuItem(
                        value: 'difficulty', child: Text('Difficulty')),
                    DropdownMenuItem(value: 'packages', child: Text('Packages')),
                    DropdownMenuItem(value: 'distance', child: Text('Distance')),
                  ],
                  onChanged: (value) {
                    setState(() {
                      _sortBy = value!;
                    });
                  },
                ),
              ),
            ],
          ),
        ),

        // Jobs List
        Expanded(
          child: filteredJobs.isEmpty
              ? const Center(child: Text('No jobs found'))
              : ListView.builder(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  itemCount: filteredJobs.length,
                  itemBuilder: (context, index) {
                    final job = filteredJobs[index];
                    return _buildJobCard(job);
                  },
                ),
        ),
      ],
    );
  }

  Widget _buildJobCard(DeliveryJob job) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: ExpansionTile(
        leading: _buildPriorityIndicator(job.priority),
        title: Text(
          'Job ${job.id}',
          style: const TextStyle(fontWeight: FontWeight.bold),
        ),
        subtitle: Text(
          '${job.packages} packages • ${job.routeDistance.toStringAsFixed(1)} km • ${job.propertyType}',
        ),
        trailing: Chip(
          label: Text(job.status),
          backgroundColor: _getStatusColor(job.status),
          labelStyle: const TextStyle(color: Colors.white, fontSize: 12),
        ),
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildInfoRow('Destination', job.destination.address ?? 'N/A'),
                _buildInfoRow('Property Type', job.propertyType),
                _buildInfoRow('Packages', job.packages.toString()),
                _buildInfoRow('Distance', '${job.routeDistance} km'),
                _buildInfoRow('Est. Time', '${job.estimatedTime} min'),
                _buildInfoRow('Difficulty', job.difficultyText),
                _buildInfoRow('Priority', job.priorityText),
                if (job.specialRequirements.isNotEmpty) ...[
                  const SizedBox(height: 8),
                  const Text(
                    'Special Requirements:',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 4),
                  Wrap(
                    spacing: 4,
                    runSpacing: 4,
                    children: job.specialRequirements
                        .map((req) => Chip(
                              label: Text(req),
                              backgroundColor: Colors.blue[100],
                              labelStyle: const TextStyle(fontSize: 11),
                            ))
                        .toList(),
                  ),
                ],
                if (job.timeWindowStart != null) ...[
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      const Icon(Icons.access_time, size: 16),
                      const SizedBox(width: 4),
                      Text(
                        'Time Window: ${_formatTime(job.timeWindowStart!)} - ${_formatTime(job.timeWindowEnd!)}',
                        style: const TextStyle(fontSize: 12),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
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

  Widget _buildPriorityIndicator(int priority) {
    Color color;
    IconData icon;
    
    if (priority >= 4) {
      color = Colors.red;
      icon = Icons.priority_high;
    } else if (priority == 3) {
      color = Colors.orange;
      icon = Icons.circle;
    } else {
      color = Colors.green;
      icon = Icons.arrow_downward;
    }

    return Container(
      width: 40,
      height: 40,
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        shape: BoxShape.circle,
        border: Border.all(color: color, width: 2),
      ),
      child: Center(
        child: Icon(icon, color: color, size: 20),
      ),
    );
  }

  Color _getStatusColor(String status) {
    switch (status) {
      case 'pending':
        return Colors.orange;
      case 'assigned':
        return Colors.blue;
      case 'in_progress':
        return Colors.purple;
      case 'completed':
        return Colors.green;
      default:
        return Colors.grey;
    }
  }

  String _formatTime(String isoString) {
    try {
      final dt = DateTime.parse(isoString);
      return '${dt.hour.toString().padLeft(2, '0')}:${dt.minute.toString().padLeft(2, '0')}';
    } catch (e) {
      return isoString;
    }
  }
}
