/**
 * Driver-related type definitions
 */

export interface Driver {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  vehicle_type: string;
  capacity: number;
  current_load: number;
  experience_level: number;
  current_location: Location;
  status: 'available' | 'busy' | 'offline';
  rating?: number;
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface WorkloadHistory {
  date: string;
  deliveries: number;
  packages: number;
  distance: number;
  difficulty: number;
}

export interface FairnessMetrics {
  driver_id: string;
  driver_name: string;
  fairness_score: number;
  deliveries_today: number;
  deliveries_this_week: number;
  team_avg_deliveries: number;
  deviation_from_average: number;
  status: 'balanced' | 'overworked' | 'underworked';
  needs_recovery: boolean;
  needs_catchup: boolean;
  avg_difficulty_today: number;
  team_avg_difficulty: number;
}
