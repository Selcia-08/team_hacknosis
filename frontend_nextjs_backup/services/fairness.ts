/**
 * Fairness and team metrics API services
 */

import apiClient from './api';
import { FairnessReport, DashboardAlert, Recommendation } from '@/types/fairness';

export const fairnessService = {
  /**
   * Get team fairness dashboard data
   */
  async getTeamDashboard() {
    const response = await apiClient.get('/api/v1/transparency/team/fairness-dashboard');
    return response.data;
  },

  /**
   * Get fairness metrics
   */
  async getFairnessMetrics() {
    const response = await apiClient.get('/api/v1/metrics/fairness');
    return response.data;
  },

  /**
   * Get inequality metrics
   */
  async getInequalityMetrics() {
    const response = await apiClient.get('/api/v1/transparency/team/inequality-metrics');
    return response.data;
  },

  /**
   * Get daily metrics
   */
  async getDailyMetrics(days: number = 30) {
    const response = await apiClient.get('/api/v1/admin/metrics/daily', {
      params: { days }
    });
    return response.data;
  },
};
