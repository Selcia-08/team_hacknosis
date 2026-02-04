import 'package:flutter/material.dart';
import '../models/driver.dart';
import '../models/job.dart';
import '../models/assignment.dart';
import '../models/team_metrics.dart';
import '../models/alert.dart';
import '../services/api_service.dart';

class DataProvider extends ChangeNotifier {
  List<Driver> _drivers = [];
  List<Job> _jobs = [];
  List<Assignment> _assignments = [];
  TeamMetrics? _teamMetrics;
  List<Alert> _alerts = [];
  bool _isLoading = false;

  List<Driver> get drivers => _drivers;
  List<Job> get jobs => _jobs;
  List<Assignment> get assignments => _assignments;
  TeamMetrics? get teamMetrics => _teamMetrics;
  List<Alert> get alerts => _alerts;
  bool get isLoading => _isLoading;

  Future<void> loadDrivers() async {
    _isLoading = true;
    notifyListeners();

    try {
      _drivers = await ApiService.getDrivers();
    } catch (e) {
      print('Error loading drivers: $e');
    }

    _isLoading = false;
    notifyListeners();
  }

  Future<void> loadJobs() async {
    _isLoading = true;
    notifyListeners();

    try {
      _jobs = await ApiService.getJobs();
    } catch (e) {
      print('Error loading jobs: $e');
    }

    _isLoading = false;
    notifyListeners();
  }

  Future<void> loadTeamMetrics() async {
    try {
      _teamMetrics = await ApiService.getTeamMetrics();
      notifyListeners();
    } catch (e) {
      print('Error loading team metrics: $e');
    }
  }

  Future<void> loadAlerts() async {
    try {
      _alerts = await ApiService.getAlerts();
      notifyListeners();
    } catch (e) {
      print('Error loading alerts: $e');
    }
  }

  Future<void> calculateAssignment(Map<String, double> weights) async {
    _isLoading = true;
    notifyListeners();

    try {
      _assignments = await ApiService.calculateAssignment(weights: weights);
    } catch (e) {
      print('Error calculating assignment: $e');
    }

    _isLoading = false;
    notifyListeners();
  }

  Future<bool> applyAssignment() async {
    try {
      final success = await ApiService.applyAssignment(_assignments);
      if (success) {
        // Reload data after applying
        await Future.wait([
          loadDrivers(),
          loadJobs(),
          loadTeamMetrics(),
        ]);
      }
      return success;
    } catch (e) {
      print('Error applying assignment: $e');
      return false;
    }
  }

  Future<void> loadAllData() async {
    await Future.wait([
      loadDrivers(),
      loadJobs(),
      loadTeamMetrics(),
      loadAlerts(),
    ]);
  }
}
