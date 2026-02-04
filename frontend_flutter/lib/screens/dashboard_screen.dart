import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import '../providers/auth_provider.dart';
import '../providers/data_provider.dart';
import '../widgets/metrics_card.dart';
import '../widgets/driver_list.dart';
import '../widgets/workload_chart.dart';
import '../widgets/alerts_panel.dart';
import '../widgets/app_drawer.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<DataProvider>().loadAllData();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Dashboard'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: () {
              context.read<DataProvider>().loadAllData();
            },
          ),
          IconButton(
            icon: const Icon(Icons.calculate),
            onPressed: () => context.go('/calculator'),
          ),
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () {
              context.read<AuthProvider>().logout();
              context.go('/login');
            },
          ),
        ],
      ),
      drawer: const AppDrawer(),
      body: Consumer<DataProvider>(
        builder: (context, dataProvider, child) {
          if (dataProvider.isLoading && dataProvider.drivers.isEmpty) {
            return const Center(child: CircularProgressIndicator());
          }

          return RefreshIndicator(
            onRefresh: () => dataProvider.loadAllData(),
            child: SingleChildScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Metrics Cards
                  _buildMetricsSection(dataProvider),
                  const SizedBox(height: 24),
                  
                  // Charts and Driver List
                  LayoutBuilder(
                    builder: (context, constraints) {
                      if (constraints.maxWidth > 900) {
                        return Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Expanded(
                              flex: 2,
                              child: Column(
                                children: [
                                  WorkloadChart(drivers: dataProvider.drivers),
                                  const SizedBox(height: 16),
                                  DriverList(drivers: dataProvider.drivers),
                                ],
                              ),
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              flex: 1,
                              child: AlertsPanel(alerts: dataProvider.alerts),
                            ),
                          ],
                        );
                      } else {
                        return Column(
                          children: [
                            WorkloadChart(drivers: dataProvider.drivers),
                            const SizedBox(height: 16),
                            AlertsPanel(alerts: dataProvider.alerts),
                            const SizedBox(height: 16),
                            DriverList(drivers: dataProvider.drivers),
                          ],
                        );
                      }
                    },
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildMetricsSection(DataProvider dataProvider) {
    final metrics = dataProvider.teamMetrics;
    
    return LayoutBuilder(
      builder: (context, constraints) {
        final crossAxisCount = constraints.maxWidth > 1200 ? 4 : 
                               constraints.maxWidth > 600 ? 2 : 1;
        
        return GridView.count(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          crossAxisCount: crossAxisCount,
          mainAxisSpacing: 16,
          crossAxisSpacing: 16,
          childAspectRatio: 2.5,
          children: [
            MetricsCard(
              title: 'Total Drivers',
              value: '${metrics?.totalDrivers ?? 0}',
              subtitle: '${metrics?.activeDrivers ?? 0} active',
              icon: Icons.people,
              color: Colors.blue,
            ),
            MetricsCard(
              title: 'Total Jobs',
              value: '${metrics?.totalJobs ?? 0}',
              subtitle: '${metrics?.pendingJobs ?? 0} pending',
              icon: Icons.work,
              color: Colors.orange,
            ),
            MetricsCard(
              title: 'Avg Workload',
              value: '${(metrics?.averageWorkload ?? 0).toStringAsFixed(1)}%',
              subtitle: 'Team average',
              icon: Icons.speed,
              color: Colors.green,
            ),
            MetricsCard(
              title: 'Utilization',
              value: '${((metrics?.utilizationRate ?? 0) * 100).toStringAsFixed(0)}%',
              subtitle: 'Resource usage',
              icon: Icons.analytics,
              color: Colors.purple,
            ),
          ],
        );
      },
    );
  }
}
