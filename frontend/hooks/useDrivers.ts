/**
 * Custom hook for fetching and managing drivers
 */

import { useQuery } from '@tanstack/react-query';
import apiClient from '@/services/api';
import { OFFLINE_DRIVERS } from '@/data/offlineData';

export interface Driver {
  id: string;
  employee_id: string;
  name: string;
  experience_level: number;
  max_capacity: number;
  current_packages: number;
  status: 'available' | 'unavailable';
  current_location: {
    lat: number;
    lon: number;
  };
  completed_deliveries_today: number;
  burnout_score: number;
  performance_rating: number;
}

interface UseDriversOptions {
  status?: 'available' | 'all';
}

export function useDrivers(options: UseDriversOptions = {}) {
  return useQuery<Driver[]>({
    queryKey: ['drivers', options.status || 'available'],
    queryFn: async () => {
      try {
        const response = await apiClient.get('/api/v1/drivers/available');
        // Backend returns data in response.data.data or response.data.drivers
        const drivers = response.data.data || response.data.drivers || response.data || [];
        
        // Filter by status if specified
        if (options.status === 'available') {
          return drivers.filter((d: Driver) => d.status === 'available');
        }
        
        return drivers;
      } catch (error) {
        console.warn('Failed to fetch drivers from API, using offline data', error);
        const drivers = OFFLINE_DRIVERS;
        
        // Filter by status if specified
        if (options.status === 'available') {
          return drivers.filter((d: Driver) => d.status === 'available');
        }
        
        return drivers;
      }
    },
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
  });
}
