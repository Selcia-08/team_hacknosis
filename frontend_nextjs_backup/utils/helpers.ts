/**
 * Helper functions for various utilities
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combine Tailwind CSS classes with proper merge handling
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Get color based on fairness score
 */
export function getFairnessColor(score: number): string {
  if (score >= 80) return 'green';
  if (score >= 60) return 'yellow';
  return 'red';
}

/**
 * Get status color
 */
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    completed: 'green',
    in_progress: 'blue',
    pending: 'yellow',
    failed: 'red',
    available: 'green',
    busy: 'yellow',
    offline: 'gray',
  };
  return colors[status] || 'gray';
}

/**
 * Get priority color
 */
export function getPriorityColor(priority: 'low' | 'medium' | 'high'): string {
  const colors = {
    low: 'green',
    medium: 'yellow',
    high: 'red',
  };
  return colors[priority];
}

/**
 * Calculate deviation percentage
 */
export function calculateDeviation(actual: number, average: number): number {
  if (average === 0) return 0;
  return ((actual - average) / average) * 100;
}

/**
 * Get deviation status
 */
export function getDeviationStatus(deviation: number): 'under' | 'normal' | 'over' {
  if (deviation < -15) return 'under';
  if (deviation > 15) return 'over';
  return 'normal';
}

/**
 * Generate a random ID
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Sleep utility
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Get initials from name
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
