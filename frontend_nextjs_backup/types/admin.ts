/**
 * Admin Dashboard Type Definitions
 */

export interface FairnessSummary {
  overall_score: number;
  gini_coefficient: number;
  status: 'fair' | 'needs_review' | 'unfair';
  description: string;
  timestamp: string;
}

export interface KPIMetrics {
  total_drivers: number;
  active_drivers: number;
  active_routes: number;
  pending_routes: number;
  avg_packages_per_driver: number;
  package_trend: number; // percentage change
  burnout_risk_count: number;
}

export interface WorkloadDistribution {
  driver_id: string;
  driver_name: string;
  workload_score: number;
  status: 'light' | 'normal' | 'heavy' | 'overload';
  package_count: number;
}

export interface DriverDetail {
  driver_id: string;
  driver_name: string;
  employee_id: string;
  avatar_url?: string;
  assigned_route?: string;
  package_count: number;
  workload_score: number;
  burnout_risk: 'low' | 'medium' | 'high';
  fairness_status: 'balanced' | 'heavy' | 'light';
}

export interface Alert {
  id: string;
  type: 'warning' | 'info' | 'critical' | 'success';
  title: string;
  message: string;
  timestamp: string;
  actionable: boolean;
  read: boolean;
}

export interface SimulationParams {
  order_volume: number; // percentage: 50-200
  bad_weather: boolean;
  absent_drivers: string[];
  policy_strictness: 'strict' | 'moderate' | 'flexible';
  traffic_level: number; // 0-100
  peak_hours: boolean;
}

export interface SimulationResult {
  new_fairness_score: number;
  previous_fairness_score: number;
  drivers_at_risk: number;
  avg_workload_change: number;
  routes_need_reassignment: number;
  workload_distribution: WorkloadDistribution[];
  impact_summary: string[];
}

export interface AssignmentResult {
  total_assigned: number;
  fairness_score: number;
  computation_time: number;
  timestamp: string;
}
