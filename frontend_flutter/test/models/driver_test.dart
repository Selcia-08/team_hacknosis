import 'package:flutter_test/flutter_test.dart';
import 'package:fair_dispatch_flutter/models/driver.dart';

void main() {
  group('Driver Model Tests', () {
    test('Driver.fromJson should parse JSON correctly', () {
      final json = {
        'id': 'D001',
        'name': 'John Doe',
        'status': 'active',
        'current_workload': 75.0,
        'assigned_jobs': 3,
      };

      final driver = Driver.fromJson(json);

      expect(driver.id, 'D001');
      expect(driver.name, 'John Doe');
      expect(driver.status, 'active');
      expect(driver.currentWorkload, 75.0);
      expect(driver.assignedJobs, 3);
    });

    test('Driver.toJson should serialize correctly', () {
      final driver = Driver(
        id: 'D001',
        name: 'John Doe',
        status: 'active',
        currentWorkload: 75.0,
        assignedJobs: 3,
      );

      final json = driver.toJson();

      expect(json['id'], 'D001');
      expect(json['name'], 'John Doe');
      expect(json['status'], 'active');
      expect(json['current_workload'], 75.0);
      expect(json['assigned_jobs'], 3);
    });
  });
}
