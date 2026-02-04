/**
 * Driver Table Component - Sortable table with all drivers
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { TeamDistribution } from '@/types/fairness';
import { useState } from 'react';

interface DriverTableProps {
  data: TeamDistribution[];
}

export function DriverTable({ data }: DriverTableProps) {
  const [sortBy, setSortBy] = useState<keyof TeamDistribution>('deliveries');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  const handleSort = (key: keyof TeamDistribution) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortOrder('desc');
    }
  };
  
  const sortedData = [...data].sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    }
    return 0;
  });
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Driver Comparison</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="pb-2 text-left font-medium text-gray-700 dark:text-gray-300">
                  Name
                </th>
                <th 
                  className="pb-2 text-right font-medium text-gray-700 dark:text-gray-300 cursor-pointer hover:text-blue-600"
                  onClick={() => handleSort('deliveries')}
                >
                  Deliveries {sortBy === 'deliveries' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="pb-2 text-right font-medium text-gray-700 dark:text-gray-300 cursor-pointer hover:text-blue-600"
                  onClick={() => handleSort('packages')}
                >
                  Packages {sortBy === 'packages' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="pb-2 text-right font-medium text-gray-700 dark:text-gray-300 cursor-pointer hover:text-blue-600"
                  onClick={() => handleSort('distance')}
                >
                  Distance {sortBy === 'distance' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="pb-2 text-right font-medium text-gray-700 dark:text-gray-300 cursor-pointer hover:text-blue-600"
                  onClick={() => handleSort('difficulty')}
                >
                  Difficulty {sortBy === 'difficulty' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="pb-2 text-right font-medium text-gray-700 dark:text-gray-300 cursor-pointer hover:text-blue-600"
                  onClick={() => handleSort('fairness_score')}
                >
                  Fairness {sortBy === 'fairness_score' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th className="pb-2 text-center font-medium text-gray-700 dark:text-gray-300">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedData.map((driver) => (
                <tr 
                  key={driver.driver_id}
                  className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <td className="py-3 font-medium">{driver.driver_name}</td>
                  <td className="py-3 text-right">{driver.deliveries}</td>
                  <td className="py-3 text-right">{driver.packages}</td>
                  <td className="py-3 text-right">{driver.distance.toFixed(1)} km</td>
                  <td className="py-3 text-right">{(driver.difficulty * 100).toFixed(0)}%</td>
                  <td className="py-3 text-right">
                    <span className={`font-bold ${driver.fairness_score >= 80 ? 'text-green-600' : driver.fairness_score >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {driver.fairness_score}
                    </span>
                  </td>
                  <td className="py-3 text-center">
                    <Badge 
                      variant={
                        driver.status === 'average' ? 'success' : 
                        driver.status === 'under_average' ? 'warning' : 
                        'error'
                      }
                    >
                      {driver.status.replace('_', ' ')}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
