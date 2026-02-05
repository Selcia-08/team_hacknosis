import 'package:flutter/material.dart';
import '../models/delivery_models.dart';
import '../models/assignment_models.dart';
import '../models/fairness_models.dart';
import '../services/data_service.dart';
import '../widgets/fairness_ring_widget.dart';
import '../widgets/stat_card_widget.dart';
import '../widgets/workload_chart_widget.dart';
import '../widgets/driver_list_widget.dart';
import '../widgets/job_list_widget.dart';
import '../widgets/assignment_card_widget.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen>
    with SingleTickerProviderStateMixin {
  final DataService _dataService = DataService();

  late TabController _tabController;

  // Data
  List<DeliveryPerson> _drivers = [];
  List<DeliveryJob> _jobs = [];
  List<Assignment> _assignments = [];
  TeamFairnessReport? _fairnessReport;
  bool _isLoading = true;
  String? _error;
  DataSourceMode _dataMode = DataSourceMode.hybrid;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    _loadData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      _dataService.setMode(_dataMode);

      // Load all data in parallel
      final results = await Future.wait([
        _dataService.getDrivers(),
        _dataService.getJobs(),
        _dataService.getAssignments(),
        _dataService.getFairnessMetrics(),
      ]);

      setState(() {
        _drivers = results[0] as List<DeliveryPerson>;
        _jobs = results[1] as List<DeliveryJob>;
        _assignments = results[2] as List<Assignment>;
        _fairnessReport = results[3] as TeamFairnessReport;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _error = 'Failed to load data: $e';
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Fair Dispatch Dashboard'),
        actions: [
          // Data source selector
          PopupMenuButton<DataSourceMode>(
            icon: Icon(
              _dataMode == DataSourceMode.jsonOnly
                  ? Icons.folder
                  : _dataMode == DataSourceMode.apiOnly
                      ? Icons.cloud
                      : Icons.sync,
            ),
            tooltip: 'Data Source',
            onSelected: (mode) {
              setState(() {
                _dataMode = mode;
              });
              _loadData();
            },
            itemBuilder: (context) => [
              PopupMenuItem(
                value: DataSourceMode.hybrid,
                child: Row(
                  children: const [
                    Icon(Icons.sync, size: 20),
                    SizedBox(width: 8),
                    Text('Hybrid (API + JSON)'),
                  ],
                ),
              ),
              PopupMenuItem(
                value: DataSourceMode.apiOnly,
                child: Row(
                  children: const [
                    Icon(Icons.cloud, size: 20),
                    SizedBox(width: 8),
                    Text('API Only'),
                  ],
                ),
              ),
              PopupMenuItem(
                value: DataSourceMode.jsonOnly,
                child: Row(
                  children: const [
                    Icon(Icons.folder, size: 20),
                    SizedBox(width: 8),
                    Text('JSON Only (Demo)'),
                  ],
                ),
              ),
            ],
          ),
          IconButton(
            icon: const Icon(Icons.refresh),
            tooltip: 'Refresh',
            onPressed: _loadData,
          ),
        ],
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(icon: Icon(Icons.dashboard), text: 'Overview'),
            Tab(icon: Icon(Icons.people), text: 'Drivers'),
            Tab(icon: Icon(Icons.local_shipping), text: 'Jobs'),
            Tab(icon: Icon(Icons.assignment), text: 'Assignments'),
          ],
        ),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.error_outline,
                          size: 64, color: Colors.red[300]),
                      const SizedBox(height: 16),
                      Text(_error!,
                          style: const TextStyle(fontSize: 16),
                          textAlign: TextAlign.center),
                      const SizedBox(height: 16),
                      ElevatedButton.icon(
                        onPressed: _loadData,
                        icon: const Icon(Icons.refresh),
                        label: const Text('Retry'),
                      ),
                    ],
                  ),
                )
              : TabBarView(
                  controller: _tabController,
                  children: [
                    _buildOverviewTab(),
                    _buildDriversTab(),
                    _buildJobsTab(),
                    _buildAssignmentsTab(),
                  ],
                ),
    );
  }

  Widget _buildOverviewTab() {
    if (_fairnessReport == null) {
      return const Center(child: Text('No fairness data available'));
    }

    final totalPackages = _jobs.fold<int>(0, (sum, job) => sum + job.packages);
    final pendingJobs = _jobs.where((j) => j.status == 'pending').length;
    final assignedJobs = _assignments.length;

    return RefreshIndicator(
      onRefresh: _loadData,
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Fairness Ring
            Card(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: FairnessRingWidget(
                  giniCoefficient: _fairnessReport!.giniCoefficient,
                  size: 200,
                ),
              ),
            ),
            const SizedBox(height: 16),

            // KPI Cards
            GridView.count(
              crossAxisCount: _getGridCrossAxisCount(context),
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: 16,
              crossAxisSpacing: 16,
              childAspectRatio: 1.5,
              children: [
                StatCardWidget(
                  icon: Icons.people,
                  label: 'Active Drivers',
                  value: '${_drivers.where((d) => d.isAvailable).length}/${_drivers.length}',
                  color: Colors.blue,
                ),
                StatCardWidget(
                  icon: Icons.inventory_2,
                  label: 'Total Packages',
                  value: totalPackages.toString(),
                  color: Colors.orange,
                ),
                StatCardWidget(
                  icon: Icons.pending_actions,
                  label: 'Pending Jobs',
                  value: pendingJobs.toString(),
                  color: Colors.red,
                ),
                StatCardWidget(
                  icon: Icons.assignment_turned_in,
                  label: 'Assigned Today',
                  value: assignedJobs.toString(),
                  color: Colors.green,
                ),
              ],
            ),
            const SizedBox(height: 24),

            // Workload Distribution Chart
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Workload Distribution',
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                    const SizedBox(height: 16),
                    WorkloadChartWidget(
                      fairnessMetrics: _fairnessReport!.fairnessMetrics,
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 24),

            // Alerts
            if (_fairnessReport!.alerts.isNotEmpty) ...[
              Text(
                'System Alerts',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 8),
              ..._fairnessReport!.alerts.map((alert) => Card(
                    color: _getAlertColor(alert),
                    child: ListTile(
                      leading: Icon(_getAlertIcon(alert), color: Colors.white),
                      title: Text(
                        alert,
                        style: const TextStyle(color: Colors.white),
                      ),
                    ),
                  )),
              const SizedBox(height: 16),
            ],

            // Recommendations
            if (_fairnessReport!.recommendations.isNotEmpty) ...[
              Text(
                'Recommendations',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 8),
              ..._fairnessReport!.recommendations.map((rec) => Card(
                    child: ListTile(
                      leading: const Icon(Icons.lightbulb_outline,
                          color: Colors.amber),
                      title: Text(rec),
                    ),
                  )),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildDriversTab() {
    return DriverListWidget(
      drivers: _drivers,
      fairnessMetrics:
          _fairnessReport?.fairnessMetrics.fold<Map<String, FairnessMetrics>>(
                {},
                (map, metric) {
                  map[metric.driverId] = metric;
                  return map;
                },
              ) ??
              {},
    );
  }

  Widget _buildJobsTab() {
    return JobListWidget(jobs: _jobs);
  }

  Widget _buildAssignmentsTab() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _assignments.length,
      itemBuilder: (context, index) {
        final assignment = _assignments[index];
        final driver = _drivers.firstWhere(
          (d) => d.id == assignment.personId,
          orElse: () => _drivers.first,
        );
        final job = _jobs.firstWhere(
          (j) => j.id == assignment.jobId,
          orElse: () => _jobs.first,
        );
        return AssignmentCardWidget(
          assignment: assignment,
          driver: driver,
          job: job,
        );
      },
    );
  }

  int _getGridCrossAxisCount(BuildContext context) {
    final width = MediaQuery.of(context).size.width;
    if (width > 1200) return 4;
    if (width > 800) return 2;
    return 2;
  }

  Color _getAlertColor(String alert) {
    if (alert.startsWith('⚠️')) return Colors.orange;
    if (alert.startsWith('✅')) return Colors.green;
    if (alert.startsWith('❌')) return Colors.red;
    return Colors.blue;
  }

  IconData _getAlertIcon(String alert) {
    if (alert.startsWith('⚠️')) return Icons.warning;
    if (alert.startsWith('✅')) return Icons.check_circle;
    if (alert.startsWith('❌')) return Icons.error;
    return Icons.info;
  }
}
