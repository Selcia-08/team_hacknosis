/**
 * Workload Chart Component - Team Distribution View
 */
"use client"

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { WorkloadDistribution } from '@/types/admin';

interface WorkloadChartProps {
  data: WorkloadDistribution[];
}

export function WorkloadChart({ data }: WorkloadChartProps) {
  const getBarColor = (status: string) => {
    switch (status) {
      case 'light':
        return '#3B82F6'; // Blue
      case 'normal':
        return '#10B981'; // Green
      case 'heavy':
        return '#F59E0B'; // Yellow/Orange
      case 'overload':
        return '#EF4444'; // Red
      default:
        return '#6B7280'; // Gray
    }
  };

  // Handle empty data
  const averageWorkload = data.length > 0 
    ? data.reduce((sum, d) => sum + d.workload_score, 0) / data.length 
    : 0;

  // Calculate distribution data efficiently
  const lightDrivers = data.filter(d => d.status === 'light');
  const normalDrivers = data.filter(d => d.status === 'normal');
  const heavyDrivers = data.filter(d => d.status === 'heavy' || d.status === 'overload');
  
  const totalDrivers = data.length || 1; // Avoid division by zero

  const distributionData = [
    {
      name: 'Light Load',
      count: lightDrivers.length,
      percentage: Math.round((lightDrivers.length / totalDrivers) * 100),
      color: '#3B82F6',
    },
    {
      name: 'Balanced',
      count: normalDrivers.length,
      percentage: Math.round((normalDrivers.length / totalDrivers) * 100),
      color: '#10B981',
    },
    {
      name: 'Heavy Load',
      count: heavyDrivers.length,
      percentage: Math.round((heavyDrivers.length / totalDrivers) * 100),
      color: '#F59E0B',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Team Workload Distribution</CardTitle>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Overall team workload balance across all drivers
          </p>
        </CardHeader>
        <CardContent>
          {/* Distribution Bars */}
          <div className="space-y-6">
            {distributionData.map((item, index) => (
              <div key={item.name} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-700 dark:text-gray-300">{item.name}</span>
                  <span className="text-gray-600 dark:text-gray-400">
                    {item.count} drivers ({item.percentage}%)
                  </span>
                </div>
                <div className="h-8 w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.percentage}%` }}
                    transition={{ delay: 0.5 + index * 0.1, duration: 0.8, ease: 'easeOut' }}
                    className="h-full"
                    style={{ backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Team Summary */}
          <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Team Average Workload</p>
                <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                  {averageWorkload.toFixed(1)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-400">Distribution Status</p>
                <p className="mt-1 text-lg font-semibold text-green-600">
                  {distributionData[1].percentage > 50 ? 'Well Balanced' : 'Needs Review'}
                </p>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-6 flex flex-wrap gap-4 justify-center text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-blue-600" />
              <span>Light (0-39)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-green-600" />
              <span>Balanced (40-70)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-yellow-600" />
              <span>Heavy (71-100)</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
