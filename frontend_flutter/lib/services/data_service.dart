import 'dart:convert';
import 'package:flutter/services.dart' show rootBundle;
import 'package:http/http.dart' as http;
import '../models/delivery_models.dart';
import '../models/assignment_models.dart';
import '../models/fairness_models.dart';

/// Service for loading data from JSON files or backend API
/// Supports hybrid mode: try API first, fallback to JSON if unavailable
class DataService {
  static const String baseUrl = 'http://localhost:8000';
  static const Duration timeout = Duration(seconds: 10);

  // Data source mode
  DataSourceMode _mode = DataSourceMode.hybrid;

  DataSourceMode get mode => _mode;

  void setMode(DataSourceMode mode) {
    _mode = mode;
  }

  // ============================================================================
  // Drivers
  // ============================================================================

  Future<List<DeliveryPerson>> getDrivers() async {
    if (_mode == DataSourceMode.jsonOnly) {
      return _loadDriversFromJson();
    }

    if (_mode == DataSourceMode.apiOnly) {
      return _loadDriversFromApi();
    }

    // Hybrid mode: try API first, fallback to JSON
    try {
      return await _loadDriversFromApi();
    } catch (e) {
      print('API unavailable, loading from JSON: $e');
      return _loadDriversFromJson();
    }
  }

  Future<List<DeliveryPerson>> _loadDriversFromJson() async {
    try {
      final String jsonString =
          await rootBundle.loadString('assets/mock_data/drivers.json');
      final List<dynamic> jsonList = json.decode(jsonString);
      return jsonList.map((json) => DeliveryPerson.fromJson(json)).toList();
    } catch (e) {
      print('Error loading drivers from JSON: $e');
      return [];
    }
  }

  Future<List<DeliveryPerson>> _loadDriversFromApi() async {
    final response = await http
        .get(Uri.parse('$baseUrl/api/v1/drivers/available'))
        .timeout(timeout);

    if (response.statusCode == 200) {
      final List<dynamic> jsonList = json.decode(response.body);
      return jsonList.map((json) => DeliveryPerson.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load drivers from API: ${response.statusCode}');
    }
  }

  // ============================================================================
  // Jobs
  // ============================================================================

  Future<List<DeliveryJob>> getJobs() async {
    if (_mode == DataSourceMode.jsonOnly) {
      return _loadJobsFromJson();
    }

    if (_mode == DataSourceMode.apiOnly) {
      return _loadJobsFromApi();
    }

    // Hybrid mode
    try {
      return await _loadJobsFromApi();
    } catch (e) {
      print('API unavailable, loading from JSON: $e');
      return _loadJobsFromJson();
    }
  }

  Future<List<DeliveryJob>> _loadJobsFromJson() async {
    try {
      final String jsonString =
          await rootBundle.loadString('assets/mock_data/jobs.json');
      final List<dynamic> jsonList = json.decode(jsonString);
      return jsonList.map((json) => DeliveryJob.fromJson(json)).toList();
    } catch (e) {
      print('Error loading jobs from JSON: $e');
      return [];
    }
  }

  Future<List<DeliveryJob>> _loadJobsFromApi() async {
    final response = await http
        .get(Uri.parse('$baseUrl/api/v1/jobs/pending'))
        .timeout(timeout);

    if (response.statusCode == 200) {
      final List<dynamic> jsonList = json.decode(response.body);
      return jsonList.map((json) => DeliveryJob.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load jobs from API: ${response.statusCode}');
    }
  }

  // ============================================================================
  // Assignments
  // ============================================================================

  Future<List<Assignment>> getAssignments() async {
    if (_mode == DataSourceMode.jsonOnly) {
      return _loadAssignmentsFromJson();
    }

    if (_mode == DataSourceMode.apiOnly) {
      return _loadAssignmentsFromApi();
    }

    // Hybrid mode
    try {
      return await _loadAssignmentsFromApi();
    } catch (e) {
      print('API unavailable, loading from JSON: $e');
      return _loadAssignmentsFromJson();
    }
  }

  Future<List<Assignment>> _loadAssignmentsFromJson() async {
    try {
      final String jsonString =
          await rootBundle.loadString('assets/mock_data/assignments.json');
      final List<dynamic> jsonList = json.decode(jsonString);
      return jsonList.map((json) => Assignment.fromJson(json)).toList();
    } catch (e) {
      print('Error loading assignments from JSON: $e');
      return [];
    }
  }

  Future<List<Assignment>> _loadAssignmentsFromApi() async {
    final response = await http
        .get(Uri.parse('$baseUrl/api/v1/assignments'))
        .timeout(timeout);

    if (response.statusCode == 200) {
      final List<dynamic> jsonList = json.decode(response.body);
      return jsonList.map((json) => Assignment.fromJson(json)).toList();
    } else {
      throw Exception(
          'Failed to load assignments from API: ${response.statusCode}');
    }
  }

  // ============================================================================
  // Workload Metrics
  // ============================================================================

  Future<List<WorkloadEntry>> getWorkloadMetrics({String? driverId}) async {
    if (_mode == DataSourceMode.jsonOnly) {
      return _loadWorkloadFromJson(driverId);
    }

    if (_mode == DataSourceMode.apiOnly) {
      return _loadWorkloadFromApi(driverId);
    }

    // Hybrid mode
    try {
      return await _loadWorkloadFromApi(driverId);
    } catch (e) {
      print('API unavailable, loading from JSON: $e');
      return _loadWorkloadFromJson(driverId);
    }
  }

  Future<List<WorkloadEntry>> _loadWorkloadFromJson(String? driverId) async {
    try {
      final String jsonString =
          await rootBundle.loadString('assets/mock_data/workload_metrics.json');
      final List<dynamic> jsonList = json.decode(jsonString);
      final allWorkload =
          jsonList.map((json) => WorkloadEntry.fromJson(json)).toList();

      if (driverId != null) {
        return allWorkload.where((w) => w.personId == driverId).toList();
      }
      return allWorkload;
    } catch (e) {
      print('Error loading workload from JSON: $e');
      return [];
    }
  }

  Future<List<WorkloadEntry>> _loadWorkloadFromApi(String? driverId) async {
    final url = driverId != null
        ? '$baseUrl/api/v1/person/$driverId/workload'
        : '$baseUrl/api/v1/metrics/workload';

    final response = await http.get(Uri.parse(url)).timeout(timeout);

    if (response.statusCode == 200) {
      final responseData = json.decode(response.body);
      final List<dynamic> jsonList = driverId != null
          ? responseData['workload_history']
          : responseData;
      return jsonList.map((json) => WorkloadEntry.fromJson(json)).toList();
    } else {
      throw Exception(
          'Failed to load workload from API: ${response.statusCode}');
    }
  }

  // ============================================================================
  // Fairness Metrics
  // ============================================================================

  Future<TeamFairnessReport> getFairnessMetrics() async {
    if (_mode == DataSourceMode.jsonOnly) {
      return _loadFairnessFromJson();
    }

    if (_mode == DataSourceMode.apiOnly) {
      return _loadFairnessFromApi();
    }

    // Hybrid mode
    try {
      return await _loadFairnessFromApi();
    } catch (e) {
      print('API unavailable, loading from JSON: $e');
      return _loadFairnessFromJson();
    }
  }

  Future<TeamFairnessReport> _loadFairnessFromJson() async {
    try {
      final String jsonString = await rootBundle
          .loadString('assets/mock_data/fairness_metrics.json');
      final Map<String, dynamic> jsonData = json.decode(jsonString);
      return TeamFairnessReport.fromJson(jsonData);
    } catch (e) {
      print('Error loading fairness metrics from JSON: $e');
      rethrow;
    }
  }

  Future<TeamFairnessReport> _loadFairnessFromApi() async {
    final response = await http
        .get(Uri.parse('$baseUrl/api/v1/metrics/fairness'))
        .timeout(timeout);

    if (response.statusCode == 200) {
      final Map<String, dynamic> jsonData = json.decode(response.body);
      return TeamFairnessReport.fromJson(jsonData);
    } else {
      throw Exception(
          'Failed to load fairness metrics from API: ${response.statusCode}');
    }
  }

  // ============================================================================
  // Health Check
  // ============================================================================

  Future<bool> checkApiHealth() async {
    try {
      final response = await http
          .get(Uri.parse('$baseUrl/health'))
          .timeout(const Duration(seconds: 5));
      return response.statusCode == 200;
    } catch (e) {
      return false;
    }
  }
}

enum DataSourceMode {
  jsonOnly, // Only use JSON files (offline/demo mode)
  apiOnly, // Only use backend API (production mode)
  hybrid, // Try API first, fallback to JSON (recommended for development)
}
