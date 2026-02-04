/**
 * Assignment-related type definitions
 */

import { Location } from './driver';

export interface Job {
  id: string;
  destination: Location;
  packages: number;
  priority: 'low' | 'medium' | 'high';
  time_window_start?: string;
  time_window_end?: string;
  difficulty: number;
  property_type: 'house' | 'apartment' | 'business';
  special_requirements?: string[];
  estimated_time: number;
}

export interface Assignment {
  job_id: string;
  person_id: string;
  score: number;
  score_breakdown: ScoreBreakdown;
  assigned_at: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  explanation?: AssignmentExplanation;
}

export interface ScoreBreakdown {
  capacity_score: number;
  distance_score: number;
  experience_score: number;
  fairness_score: number;
  burnout_score: number;
  efficiency_score: number;
  weather_score: number;
  property_fit_score: number;
}

export interface AssignmentExplanation {
  primary_reason: string;
  contributing_factors: string[];
  fairness_context: string;
  alternatives_considered?: AlternativeOption[];
  driver_benefit: string;
}

export interface AlternativeOption {
  driver_id: string;
  driver_name: string;
  score: number;
  reason_not_selected: string;
}

export interface AssignmentRequest {
  jobs: Job[];
  persons: string[];
  use_hungarian?: boolean;
  fairness_weight_boost?: number;
  include_weather?: boolean;
}

export interface AssignmentResponse {
  assignments: Assignment[];
  unassigned_jobs: string[];
  computation_time_ms: number;
  fairness_summary?: FairnessSummary;
}

export interface FairnessSummary {
  gini_coefficient: number;
  std_deviation: number;
  drivers_in_recovery: number;
  drivers_in_catchup: number;
}
