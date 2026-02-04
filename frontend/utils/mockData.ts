/**
 * Mock data for development and testing
 */

import { Driver, FairnessMetrics, WorkloadHistory } from '@/types/driver';
import { Assignment, Job } from '@/types/assignment';
import { FairnessReport, TeamDistribution } from '@/types/fairness';
import { 
  FairnessSummary, 
  KPIMetrics, 
  WorkloadDistribution, 
  DriverDetail, 
  Alert 
} from '@/types/admin';

export const mockDrivers: Driver[] = [
  {
    id: 'driver-1',
    name: 'John Smith',
    email: 'john@example.com',
    phone: '+1-555-0101',
    vehicle_type: 'van',
    capacity: 100,
    current_load: 45,
    experience_level: 8,
    current_location: { latitude: 40.7128, longitude: -74.006, address: 'Manhattan, NY' },
    status: 'available',
    rating: 4.8,
  },
  {
    id: 'driver-2',
    name: 'Sarah Johnson',
    email: 'sarah@example.com',
    phone: '+1-555-0102',
    vehicle_type: 'truck',
    capacity: 150,
    current_load: 120,
    experience_level: 6,
    current_location: { latitude: 40.758, longitude: -73.9855, address: 'Times Square, NY' },
    status: 'busy',
    rating: 4.6,
  },
  {
    id: 'driver-3',
    name: 'Mike Davis',
    email: 'mike@example.com',
    phone: '+1-555-0103',
    vehicle_type: 'van',
    capacity: 100,
    current_load: 30,
    experience_level: 5,
    current_location: { latitude: 40.7614, longitude: -73.9776, address: 'Central Park, NY' },
    status: 'available',
    rating: 4.5,
  },
];

export const mockFairnessMetrics: FairnessMetrics = {
  driver_id: 'driver-1',
  driver_name: 'John Smith',
  fairness_score: 75,
  deliveries_today: 8,
  deliveries_this_week: 42,
  team_avg_deliveries: 10,
  deviation_from_average: -20,
  status: 'underworked',
  needs_recovery: false,
  needs_catchup: true,
  avg_difficulty_today: 0.6,
  team_avg_difficulty: 0.7,
};

export const mockWorkloadHistory: WorkloadHistory[] = [
  { date: '2024-02-01', deliveries: 12, packages: 45, distance: 85.5, difficulty: 0.7 },
  { date: '2024-02-02', deliveries: 10, packages: 38, distance: 72.3, difficulty: 0.6 },
  { date: '2024-02-03', deliveries: 14, packages: 52, distance: 95.2, difficulty: 0.8 },
  { date: '2024-02-04', deliveries: 8, packages: 30, distance: 65.1, difficulty: 0.5 },
];

export const mockJobs: Job[] = [
  {
    id: 'job-1',
    destination: { latitude: 40.7580, longitude: -73.9855, address: '123 Main St, New York, NY' },
    packages: 15,
    priority: 'high',
    difficulty: 0.7,
    property_type: 'apartment',
    estimated_time: 45,
  },
  {
    id: 'job-2',
    destination: { latitude: 40.7489, longitude: -73.9680, address: '456 Park Ave, New York, NY' },
    packages: 8,
    priority: 'medium',
    difficulty: 0.5,
    property_type: 'house',
    estimated_time: 30,
  },
];

export const mockAssignments: Assignment[] = [
  {
    job_id: 'job-1',
    person_id: 'driver-1',
    score: 85.5,
    score_breakdown: {
      capacity_score: 90,
      distance_score: 85,
      experience_score: 80,
      fairness_score: 88,
      burnout_score: 92,
      efficiency_score: 78,
      weather_score: 85,
      property_fit_score: 82,
    },
    assigned_at: new Date().toISOString(),
    status: 'pending',
    explanation: {
      primary_reason: 'Best capacity and location match',
      contributing_factors: [
        'Low current workload (underworked status)',
        'Closest driver to destination',
        'High experience with apartment deliveries',
      ],
      fairness_context: 'You have 20% fewer deliveries than team average today',
      driver_benefit: 'This helps balance your workload and catch up with the team',
    },
  },
];

export const mockFairnessReport: FairnessReport = {
  timestamp: new Date().toISOString(),
  gini_coefficient: 0.25,
  std_deviation: 2.3,
  coefficient_of_variation: 0.23,
  max_min_ratio: 1.5,
  overall_fairness_score: 82,
  drivers_in_recovery: [],
  drivers_in_catchup: [
    {
      driver_id: 'driver-1',
      driver_name: 'John Smith',
      deliveries: 8,
      deviation_from_average: -20,
      status: 'catch-up',
    },
  ],
  interpretation: 'Good - Team workload is well balanced',
};

export const mockTeamDistribution: TeamDistribution[] = [
  {
    driver_id: 'driver-1',
    driver_name: 'John Smith',
    deliveries: 8,
    packages: 30,
    distance: 65.1,
    difficulty: 0.5,
    fairness_score: 75,
    status: 'under_average',
  },
  {
    driver_id: 'driver-2',
    driver_name: 'Sarah Johnson',
    deliveries: 12,
    packages: 48,
    distance: 95.2,
    difficulty: 0.8,
    fairness_score: 85,
    status: 'over_average',
  },
  {
    driver_id: 'driver-3',
    driver_name: 'Mike Davis',
    deliveries: 10,
    packages: 40,
    distance: 80.5,
    difficulty: 0.7,
    fairness_score: 90,
    status: 'average',
  },
];

// Admin Dashboard Mock Data
export const mockFairnessSummary: FairnessSummary = {
  overall_score: 94,
  gini_coefficient: 0.24,
  status: 'fair',
  description: 'All driver workloads are within acceptable deviation limits.',
  timestamp: new Date().toISOString(),
};

export const mockKPIMetrics: KPIMetrics = {
  total_drivers: 120,
  active_drivers: 18,
  active_routes: 95,
  pending_routes: 12,
  avg_packages_per_driver: 42,
  package_trend: 8,
  burnout_risk_count: 7,
};

export const mockWorkloadDistribution: WorkloadDistribution[] = [
  { driver_id: 'D1', driver_name: 'Sarah Johnson', workload_score: 62, status: 'normal', package_count: 42 },
  { driver_id: 'D2', driver_name: 'Mike Chen', workload_score: 45, status: 'normal', package_count: 35 },
  { driver_id: 'D3', driver_name: 'Lisa Brown', workload_score: 88, status: 'heavy', package_count: 58 },
  { driver_id: 'D4', driver_name: 'David Martinez', workload_score: 35, status: 'light', package_count: 28 },
  { driver_id: 'D5', driver_name: 'Emily Davis', workload_score: 71, status: 'heavy', package_count: 48 },
  { driver_id: 'D6', driver_name: 'James Wilson', workload_score: 52, status: 'normal', package_count: 40 },
  { driver_id: 'D7', driver_name: 'Anna Taylor', workload_score: 65, status: 'normal', package_count: 44 },
  { driver_id: 'D8', driver_name: 'Robert Moore', workload_score: 42, status: 'normal', package_count: 34 },
  { driver_id: 'D9', driver_name: 'Jennifer Lee', workload_score: 78, status: 'heavy', package_count: 52 },
  { driver_id: 'D10', driver_name: 'William Garcia', workload_score: 38, status: 'light', package_count: 30 },
];

export const mockDriverDetails: DriverDetail[] = [
  {
    driver_id: 'D1',
    driver_name: 'Sarah Johnson',
    employee_id: 'EMP-001',
    assigned_route: 'R23',
    package_count: 42,
    workload_score: 62,
    burnout_risk: 'low',
    fairness_status: 'balanced',
  },
  {
    driver_id: 'D2',
    driver_name: 'Mike Chen',
    employee_id: 'EMP-002',
    assigned_route: 'R45',
    package_count: 35,
    workload_score: 45,
    burnout_risk: 'low',
    fairness_status: 'light',
  },
  {
    driver_id: 'D3',
    driver_name: 'Lisa Brown',
    employee_id: 'EMP-003',
    assigned_route: 'R18',
    package_count: 58,
    workload_score: 88,
    burnout_risk: 'high',
    fairness_status: 'heavy',
  },
  {
    driver_id: 'D4',
    driver_name: 'David Martinez',
    employee_id: 'EMP-004',
    assigned_route: 'R67',
    package_count: 28,
    workload_score: 35,
    burnout_risk: 'low',
    fairness_status: 'light',
  },
  {
    driver_id: 'D5',
    driver_name: 'Emily Davis',
    employee_id: 'EMP-005',
    assigned_route: 'R89',
    package_count: 48,
    workload_score: 71,
    burnout_risk: 'medium',
    fairness_status: 'heavy',
  },
];

export const mockAlerts: Alert[] = [
  {
    id: 'alert-1',
    type: 'warning',
    title: 'Driver Nearing Burnout',
    message: 'Driver D3 (Lisa Brown) is nearing burnout with 85% workload',
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    actionable: true,
    read: false,
  },
  {
    id: 'alert-2',
    type: 'info',
    title: 'Fairness Stable',
    message: 'Overall fairness score maintained at 94% today',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    actionable: false,
    read: false,
  },
  {
    id: 'alert-3',
    type: 'critical',
    title: 'Emergency Reassignment Needed',
    message: '3 drivers exceeded maximum hours, immediate reassignment required',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    actionable: true,
    read: false,
  },
  {
    id: 'alert-4',
    type: 'success',
    title: 'Fairness Improved',
    message: 'Team fairness improved from 87% to 94% after last assignment',
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    actionable: false,
    read: true,
  },
];
