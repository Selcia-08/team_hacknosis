/**
 * Driver-related API services
 */

import apiClient from './api';
import { Driver, FairnessMetrics, WorkloadHistory } from '@/types/driver';

export const driverService = {
  /**
   * Get all drivers
   */
  async getDrivers(): Promise<Driver[]> {
    const response = await apiClient.get('/api/v1/drivers');
    return response.data;
  },

  /**
   * Get a specific driver by ID
   */
  async getDriver(driverId: string): Promise<Driver> {
    const response = await apiClient.get(`/api/v1/drivers/${driverId}`);
    return response.data;
  },

  /**
   * Get driver's fairness score
   */
  async getFairnessScore(driverId: string): Promise<FairnessMetrics> {
    const response = await apiClient.get(`/api/v1/transparency/driver/${driverId}/fairness-score`);
    return response.data;
  },

  /**
   * Get driver's assignment explanation
   */
  async getExplanation(driverId: string, assignmentId?: string) {
    const params = assignmentId ? { assignment_id: assignmentId } : {};
    const response = await apiClient.get(
      `/api/v1/transparency/driver/${driverId}/explanation`,
      { params }
    );
    return response.data;
  },

  /**
   * Get driver's workload history
   */
  async getWorkloadHistory(driverId: string, days: number = 7): Promise<WorkloadHistory[]> {
    const response = await apiClient.get(`/api/v1/person/${driverId}/workload`, {
      params: { days }
    });
    return response.data.workload_history || [];
  },

  /**
   * Contest an assignment
   */
  async contestAssignment(driverId: string, assignmentId: string, reason: string) {
    const response = await apiClient.post(
      `/api/v1/transparency/driver/${driverId}/contest-assignment`,
      {
        driver_id: driverId,
        assignment_id: assignmentId,
        reason,
      }
    );
    return response.data;
  },
};
