/**
 * Fairness and team metrics type definitions
 */

export interface FairnessReport {
  timestamp: string;
  gini_coefficient: number;
  std_deviation: number;
  coefficient_of_variation: number;
  max_min_ratio: number;
  overall_fairness_score: number;
  drivers_in_recovery: DriverStatus[];
  drivers_in_catchup: DriverStatus[];
  interpretation: string;
}

export interface DriverStatus {
  driver_id: string;
  driver_name: string;
  deliveries: number;
  deviation_from_average: number;
  status: string;
}

export interface TeamDistribution {
  driver_id: string;
  driver_name: string;
  deliveries: number;
  packages: number;
  distance: number;
  difficulty: number;
  fairness_score: number;
  status: 'under_average' | 'average' | 'over_average';
}

export interface DifficultyMatrix {
  driver_id: string;
  driver_name: string;
  easy_routes: number;
  medium_routes: number;
  hard_routes: number;
}

export interface DashboardAlert {
  type: 'warning' | 'info' | 'success' | 'error';
  message: string;
  action?: string;
}

export interface Recommendation {
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  action: string;
}
