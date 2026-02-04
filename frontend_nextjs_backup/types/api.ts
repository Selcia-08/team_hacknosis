/**
 * API-related type definitions
 */

export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export interface ApiError {
  message: string;
  status: number;
  detail?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'down';
  services: {
    api: ServiceStatus;
    database: ServiceStatus;
    redis: ServiceStatus;
    weather: ServiceStatus;
  };
}

export interface ServiceStatus {
  status: 'up' | 'down';
  latency_ms?: number;
  last_check?: string;
}

export interface PerformanceMetrics {
  api_response_time: number[];
  database_query_time: number[];
  cache_hit_rate: number;
  error_rate: number;
  requests_per_minute: number;
}
