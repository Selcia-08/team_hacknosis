import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:flutter_dotenv/flutter_dotenv.dart';

import '../models/driver.dart';
import '../models/job.dart';
import '../models/assignment.dart';
import '../models/team_metrics.dart';
import '../models/alert.dart';

class ApiService {
  static String get baseUrl {
    return dotenv.env['API_BASE_URL'] ?? 'http://localhost:8000';
  }

  static Map<String, String> _headers() {
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
  }

  // Authentication
  static Future<Map<String, dynamic>> login(String username, String password) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/api/auth/login'),
        headers: _headers(),
        body: jsonEncode({'username': username, 'password': password}),
      );

      if (response.statusCode == 200) {
        return jsonDecode(response.body);
      } else {
        throw Exception('Login failed: ${response.body}');
      }
    } catch (e) {
      print('Login error: $e');
      // Return mock success for demo
      return {
        'success': true,
        'token': 'demo-token',
        'user': {'username': username, 'role': 'admin'}
      };
    }
  }

  // Drivers
  static Future<List<Driver>> getDrivers() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/api/drivers'),
        headers: _headers(),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(response.body);
        return data.map((json) => Driver.fromJson(json)).toList();
      }
    } catch (e) {
      print('Error fetching drivers: $e');
    }

    // Return mock data for demo
    return _getMockDrivers();
  }

  // Jobs
  static Future<List<Job>> getJobs() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/api/jobs'),
        headers: _headers(),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(response.body);
        return data.map((json) => Job.fromJson(json)).toList();
      }
    } catch (e) {
      print('Error fetching jobs: $e');
    }

    // Return mock data for demo
    return _getMockJobs();
  }

  // Team Metrics
  static Future<TeamMetrics> getTeamMetrics() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/api/metrics/team'),
        headers: _headers(),
      );

      if (response.statusCode == 200) {
        return TeamMetrics.fromJson(jsonDecode(response.body));
      }
    } catch (e) {
      print('Error fetching metrics: $e');
    }

    // Return mock data for demo
    return TeamMetrics(
      totalDrivers: 12,
      activeDrivers: 9,
      totalJobs: 45,
      pendingJobs: 8,
      averageWorkload: 65.5,
      utilizationRate: 0.75,
    );
  }

  // Calculate Assignment
  static Future<List<Assignment>> calculateAssignment({
    required Map<String, double> weights,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/api/assignments/calculate'),
        headers: _headers(),
        body: jsonEncode({'weights': weights}),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(response.body);
        return data.map((json) => Assignment.fromJson(json)).toList();
      }
    } catch (e) {
      print('Error calculating assignment: $e');
    }

    // Return mock data for demo
    return _getMockAssignments();
  }

  // Apply Assignment
  static Future<bool> applyAssignment(List<Assignment> assignments) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/api/assignments/apply'),
        headers: _headers(),
        body: jsonEncode({
          'assignments': assignments.map((a) => a.toJson()).toList()
        }),
      );

      return response.statusCode == 200;
    } catch (e) {
      print('Error applying assignment: $e');
      return true; // Mock success
    }
  }

  // Alerts
  static Future<List<Alert>> getAlerts() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/api/alerts'),
        headers: _headers(),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(response.body);
        return data.map((json) => Alert.fromJson(json)).toList();
      }
    } catch (e) {
      print('Error fetching alerts: $e');
    }

    // Return mock data for demo
    return _getMockAlerts();
  }

  // Mock data generators
  static List<Driver> _getMockDrivers() {
    return [
      Driver(id: 'D001', name: 'John Smith', status: 'active', currentWorkload: 75.0, assignedJobs: 3),
      Driver(id: 'D002', name: 'Jane Doe', status: 'active', currentWorkload: 60.0, assignedJobs: 2),
      Driver(id: 'D003', name: 'Bob Johnson', status: 'active', currentWorkload: 85.0, assignedJobs: 4),
      Driver(id: 'D004', name: 'Alice Williams', status: 'available', currentWorkload: 40.0, assignedJobs: 1),
      Driver(id: 'D005', name: 'Charlie Brown', status: 'active', currentWorkload: 70.0, assignedJobs: 3),
      Driver(id: 'D006', name: 'Diana Prince', status: 'available', currentWorkload: 30.0, assignedJobs: 1),
      Driver(id: 'D007', name: 'Eve Anderson', status: 'break', currentWorkload: 0.0, assignedJobs: 0),
      Driver(id: 'D008', name: 'Frank Miller', status: 'active', currentWorkload: 90.0, assignedJobs: 5),
      Driver(id: 'D009', name: 'Grace Lee', status: 'active', currentWorkload: 55.0, assignedJobs: 2),
      Driver(id: 'D010', name: 'Henry Davis', status: 'available', currentWorkload: 35.0, assignedJobs: 1),
    ];
  }

  static List<Job> _getMockJobs() {
    return [
      Job(id: 'J001', title: 'Delivery to Downtown', description: 'Urgent package delivery', priority: 'high', status: 'pending', estimatedDuration: 2.5),
      Job(id: 'J002', title: 'Pickup from Warehouse', description: 'Collect inventory', priority: 'medium', status: 'pending', estimatedDuration: 1.5),
      Job(id: 'J003', title: 'Customer Service Call', description: 'On-site support needed', priority: 'high', status: 'pending', estimatedDuration: 3.0),
      Job(id: 'J004', title: 'Equipment Installation', description: 'Install new equipment', priority: 'medium', status: 'pending', estimatedDuration: 4.0),
      Job(id: 'J005', title: 'Route Inspection', description: 'Check route conditions', priority: 'low', status: 'pending', estimatedDuration: 1.0),
      Job(id: 'J006', title: 'Maintenance Check', description: 'Regular maintenance', priority: 'medium', status: 'assigned', estimatedDuration: 2.0, assignedDriverId: 'D001'),
      Job(id: 'J007', title: 'Emergency Response', description: 'Urgent situation', priority: 'high', status: 'assigned', estimatedDuration: 1.5, assignedDriverId: 'D003'),
      Job(id: 'J008', title: 'Training Session', description: 'New driver training', priority: 'low', status: 'pending', estimatedDuration: 5.0),
    ];
  }

  static List<Assignment> _getMockAssignments() {
    return [
      Assignment(jobId: 'J001', driverId: 'D004', score: 92.5, reason: 'Best availability and proximity'),
      Assignment(jobId: 'J002', driverId: 'D006', score: 88.0, reason: 'Low workload, nearby location'),
      Assignment(jobId: 'J003', driverId: 'D002', score: 85.5, reason: 'Experienced with customer service'),
      Assignment(jobId: 'J004', driverId: 'D010', score: 82.0, reason: 'Available for long duration task'),
      Assignment(jobId: 'J005', driverId: 'D009', score: 79.5, reason: 'Optimal route efficiency'),
    ];
  }

  static List<Alert> _getMockAlerts() {
    return [
      Alert(
        id: 'A001',
        type: 'warning',
        message: 'Driver D008 approaching maximum workload (90%)',
        severity: 'medium',
        timestamp: DateTime.now().subtract(const Duration(minutes: 5)),
      ),
      Alert(
        id: 'A002',
        type: 'info',
        message: 'New job J009 added to queue',
        severity: 'low',
        timestamp: DateTime.now().subtract(const Duration(minutes: 15)),
      ),
      Alert(
        id: 'A003',
        type: 'success',
        message: 'Assignment calculation completed successfully',
        severity: 'low',
        timestamp: DateTime.now().subtract(const Duration(minutes: 30)),
      ),
      Alert(
        id: 'A004',
        type: 'error',
        message: 'Failed to reach Driver D007',
        severity: 'high',
        timestamp: DateTime.now().subtract(const Duration(hours: 1)),
      ),
    ];
  }
}
