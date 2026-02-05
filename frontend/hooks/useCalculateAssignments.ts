/**
 * Custom hook for calculating assignments
 */

import { useMutation } from '@tanstack/react-query';
import apiClient from '@/services/api';
import { OFFLINE_CALCULATION_RESULT } from '@/data/offlineData';

export interface CalculateAssignmentsRequest {
  job_ids: string[];
  driver_ids: string[];
  weights: Record<string, number>;
  optimization_method?: 'greedy' | 'hungarian';
  include_weather?: boolean;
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
  total_score: number;
  weights: Record<string, number>;
}

export interface AssignmentExplanation {
  primary_reason: string;
  contributing_factors: string[];
  fairness_context: string;
  alternatives_considered: Array<{
    person_id: string;
    person_name: string;
    score: number;
    reason_not_chosen: string;
  }>;
  driver_benefit: string;
  team_impact: string;
}

export interface Assignment {
  job_id: string;
  person_id: string;
  score: number;
  score_breakdown: ScoreBreakdown;
  explanation: AssignmentExplanation;
  status: string;
  assigned_at: string;
}

export interface CalculateAssignmentsResponse {
  assignments: Assignment[];
  unassigned_jobs: string[];
  computation_time_ms: number;
  fairness_summary?: {
    gini_coefficient: number;
    std_deviation: number;
    drivers_in_recovery: number;
    drivers_in_catchup: number;
    fairness_score: number;
    total_assigned: number;
    total_unassigned: number;
  };
}

export function useCalculateAssignments() {
  return useMutation<CalculateAssignmentsResponse, Error, CalculateAssignmentsRequest>({
    mutationFn: async (data) => {
      try {
        const response = await apiClient.post('/api/v1/assignments/calculate-from-ids', data);
        return response.data;
      } catch (error) {
        console.warn('Failed to calculate assignments from API, using offline data', error);
        // Return offline data as fallback
        return OFFLINE_CALCULATION_RESULT;
      }
    },
  });
}
