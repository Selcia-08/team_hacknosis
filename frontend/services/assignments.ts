/**
 * Assignment-related API services
 */

import apiClient from './api';
import { Assignment, AssignmentRequest, AssignmentResponse, Job } from '@/types/assignment';

export const assignmentService = {
  /**
   * Calculate optimal assignments
   */
  async calculateAssignments(request: AssignmentRequest): Promise<AssignmentResponse> {
    const response = await apiClient.post('/api/v1/assignments/calculate', request);
    return response.data;
  },

  /**
   * Batch assign all pending jobs
   */
  async batchAssign(useHungarian: boolean = false, includeWeather: boolean = true) {
    const response = await apiClient.post('/api/v1/assignments/batch', {
      use_hungarian: useHungarian,
      include_weather: includeWeather,
    });
    return response.data;
  },

  /**
   * Get all jobs
   */
  async getJobs(): Promise<Job[]> {
    const response = await apiClient.get('/api/v1/jobs');
    return response.data;
  },

  /**
   * Get pending jobs
   */
  async getPendingJobs(): Promise<Job[]> {
    const response = await apiClient.get('/api/v1/jobs', {
      params: { status: 'pending' }
    });
    return response.data;
  },

  /**
   * Get assignments for a driver
   */
  async getDriverAssignments(driverId: string, days: number = 1): Promise<Assignment[]> {
    const response = await apiClient.get(`/api/v1/drivers/${driverId}/assignments`, {
      params: { days }
    });
    return response.data;
  },
};
