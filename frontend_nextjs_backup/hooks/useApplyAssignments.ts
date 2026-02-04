/**
 * Custom hook for applying assignments
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/services/api';

export interface ApplyAssignmentsRequest {
  assignments: Array<{
    job_id: string;
    driver_id: string;
  }>;
}

export interface ApplyAssignmentsResponse {
  success: boolean;
  applied_count: number;
  message: string;
}

export function useApplyAssignments() {
  const queryClient = useQueryClient();
  
  return useMutation<ApplyAssignmentsResponse, Error, ApplyAssignmentsRequest>({
    mutationFn: async (data) => {
      const response = await apiClient.post('/api/v1/assignments/apply', data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch jobs and drivers
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
    },
  });
}
