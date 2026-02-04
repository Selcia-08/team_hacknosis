import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import '../providers/data_provider.dart';
import '../widgets/app_drawer.dart';
import '../widgets/assignment_results.dart';

class CalculatorScreen extends StatefulWidget {
  const CalculatorScreen({super.key});

  @override
  State<CalculatorScreen> createState() => _CalculatorScreenState();
}

class _CalculatorScreenState extends State<CalculatorScreen> {
  final Map<String, double> _weights = {
    'workload': 0.4,
    'proximity': 0.3,
    'skill': 0.2,
    'priority': 0.1,
  };

  bool _isCalculating = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final dataProvider = context.read<DataProvider>();
      if (dataProvider.drivers.isEmpty || dataProvider.jobs.isEmpty) {
        dataProvider.loadAllData();
      }
    });
  }

  Future<void> _calculateAssignment() async {
    setState(() => _isCalculating = true);

    await context.read<DataProvider>().calculateAssignment(_weights);

    setState(() => _isCalculating = false);

    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Assignment calculation completed!'),
          backgroundColor: Colors.green,
        ),
      );
    }
  }

  Future<void> _applyAssignment() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Confirm Assignment'),
        content: const Text(
          'Are you sure you want to apply these assignments? This will update driver workloads and job statuses.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Apply'),
          ),
        ],
      ),
    );

    if (confirmed == true) {
      final success = await context.read<DataProvider>().applyAssignment();

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              success
                  ? 'Assignments applied successfully!'
                  : 'Failed to apply assignments',
            ),
            backgroundColor: success ? Colors.green : Colors.red,
          ),
        );

        if (success) {
          context.go('/dashboard');
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Assignment Calculator'),
        actions: [
          IconButton(
            icon: const Icon(Icons.dashboard),
            onPressed: () => context.go('/dashboard'),
          ),
        ],
      ),
      drawer: const AppDrawer(),
      body: Consumer<DataProvider>(
        builder: (context, dataProvider, child) {
          return SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Header
                Text(
                  'Configure Assignment Weights',
                  style: Theme.of(context).textTheme.headlineSmall,
                ),
                const SizedBox(height: 8),
                Text(
                  'Adjust the weights below to control how jobs are assigned to drivers',
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                        color: Colors.grey[600],
                      ),
                ),
                const SizedBox(height: 24),

                // Weights Configuration
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Assignment Factors',
                          style: Theme.of(context).textTheme.titleLarge,
                        ),
                        const SizedBox(height: 16),
                        ..._weights.entries.map((entry) {
                          return _buildWeightSlider(
                            entry.key,
                            entry.value,
                            (value) {
                              setState(() => _weights[entry.key] = value);
                            },
                          );
                        }).toList(),
                        const SizedBox(height: 16),
                        _buildTotalWeight(),
                        const SizedBox(height: 24),
                        Row(
                          children: [
                            Expanded(
                              child: ElevatedButton.icon(
                                onPressed: _isCalculating ? null : _calculateAssignment,
                                icon: _isCalculating
                                    ? const SizedBox(
                                        width: 20,
                                        height: 20,
                                        child: CircularProgressIndicator(
                                          strokeWidth: 2,
                                          color: Colors.white,
                                        ),
                                      )
                                    : const Icon(Icons.calculate),
                                label: Text(_isCalculating ? 'Calculating...' : 'Calculate Assignments'),
                                style: ElevatedButton.styleFrom(
                                  padding: const EdgeInsets.symmetric(vertical: 16),
                                ),
                              ),
                            ),
                            if (dataProvider.assignments.isNotEmpty) ...[
                              const SizedBox(width: 16),
                              ElevatedButton.icon(
                                onPressed: _applyAssignment,
                                icon: const Icon(Icons.check),
                                label: const Text('Apply'),
                                style: ElevatedButton.styleFrom(
                                  padding: const EdgeInsets.symmetric(
                                    vertical: 16,
                                    horizontal: 24,
                                  ),
                                  backgroundColor: Colors.green,
                                  foregroundColor: Colors.white,
                                ),
                              ),
                            ],
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 24),

                // Results
                if (dataProvider.assignments.isNotEmpty)
                  AssignmentResults(
                    assignments: dataProvider.assignments,
                    drivers: dataProvider.drivers,
                    jobs: dataProvider.jobs,
                  ),

                // What-if Simulation Panel
                const SizedBox(height: 24),
                _buildWhatIfPanel(),
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _buildWeightSlider(String label, double value, ValueChanged<double> onChanged) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                _getLabelText(label),
                style: const TextStyle(fontWeight: FontWeight.w500),
              ),
              Text(
                '${(value * 100).toStringAsFixed(0)}%',
                style: TextStyle(
                  color: Theme.of(context).colorScheme.primary,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Slider(
            value: value,
            min: 0,
            max: 1,
            divisions: 20,
            onChanged: onChanged,
          ),
          Text(
            _getHelpText(label),
            style: TextStyle(
              fontSize: 12,
              color: Colors.grey[600],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTotalWeight() {
    final total = _weights.values.fold(0.0, (sum, value) => sum + value);
    final isValid = (total - 1.0).abs() < 0.01;

    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: isValid ? Colors.green[50] : Colors.orange[50],
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: isValid ? Colors.green : Colors.orange,
        ),
      ),
      child: Row(
        children: [
          Icon(
            isValid ? Icons.check_circle : Icons.warning,
            color: isValid ? Colors.green : Colors.orange,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Total Weight: ${(total * 100).toStringAsFixed(0)}%',
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
                Text(
                  isValid
                      ? 'Weights are balanced correctly'
                      : 'Weights should sum to 100%',
                  style: TextStyle(
                    fontSize: 12,
                    color: Colors.grey[700],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildWhatIfPanel() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  Icons.lightbulb_outline,
                  color: Theme.of(context).colorScheme.primary,
                ),
                const SizedBox(width: 8),
                Text(
                  'What-If Simulation',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
              ],
            ),
            const SizedBox(height: 16),
            Text(
              'Try different weight combinations to see how they affect assignments:',
              style: TextStyle(color: Colors.grey[700]),
            ),
            const SizedBox(height: 16),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                _buildPresetButton('Balanced', {
                  'workload': 0.25,
                  'proximity': 0.25,
                  'skill': 0.25,
                  'priority': 0.25,
                }),
                _buildPresetButton('Workload Focus', {
                  'workload': 0.5,
                  'proximity': 0.2,
                  'skill': 0.2,
                  'priority': 0.1,
                }),
                _buildPresetButton('Proximity Focus', {
                  'workload': 0.2,
                  'proximity': 0.5,
                  'skill': 0.2,
                  'priority': 0.1,
                }),
                _buildPresetButton('Skill Focus', {
                  'workload': 0.2,
                  'proximity': 0.2,
                  'skill': 0.5,
                  'priority': 0.1,
                }),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPresetButton(String label, Map<String, double> preset) {
    return OutlinedButton(
      onPressed: () {
        setState(() {
          _weights.addAll(preset);
        });
      },
      child: Text(label),
    );
  }

  String _getLabelText(String key) {
    switch (key) {
      case 'workload':
        return 'Workload Balance';
      case 'proximity':
        return 'Location Proximity';
      case 'skill':
        return 'Skill Match';
      case 'priority':
        return 'Job Priority';
      default:
        return key;
    }
  }

  String _getHelpText(String key) {
    switch (key) {
      case 'workload':
        return 'Higher weight assigns to drivers with lower current workload';
      case 'proximity':
        return 'Higher weight assigns to drivers closer to job location';
      case 'skill':
        return 'Higher weight assigns to drivers with matching skills';
      case 'priority':
        return 'Higher weight prioritizes urgent jobs';
      default:
        return '';
    }
  }
}
