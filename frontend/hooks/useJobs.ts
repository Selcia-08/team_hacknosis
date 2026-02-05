/**
 * Custom hook for fetching and managing jobs
 */

import { useQuery } from '@tanstack/react-query';
import apiClient from '@/services/api';
import { OFFLINE_JOBS } from '@/data/offlineData';

export interface Job {
  id: string;
  job_number: string;
  packages: number;
  destination: {
    lat: number;
    lon: number;
  };
  destination_address: string;
  property_type: 'house' | 'apartment' | 'business';
  route_distance: number;
  estimated_time: number;
  route_difficulty: number;
  priority: number;
  time_window_start?: string;
  time_window_end?: string;
  status: string;
}

interface UseJobsOptions {
  status?: 'pending' | 'assigned' | 'completed';
}

export function useJobs(options: UseJobsOptions = {}) {
  return useQuery<Job[]>({
    queryKey: ['jobs', options.status || 'pending'],
    queryFn: async () => {
      try {
        const response = await apiClient.get('/api/v1/jobs/pending');
        // Backend returns data in response.data.data or response.data.jobs
        const jobs = response.data.data || response.data.jobs || response.data || [];
        return jobs;
      } catch (error) {
        console.warn('Failed to fetch jobs from API, using offline data', error);
        return OFFLINE_JOBS;
      }
    },
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
  });
}
