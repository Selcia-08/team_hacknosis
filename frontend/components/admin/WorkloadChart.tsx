/**
 * Workload Chart Component - Team Distribution View
 * Privacy-first: NO individual driver names, only aggregated team data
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
        return '#F59E0B'; // Yellow
      case 'normal':
        return '#10B981'; // Green (Balanced)
      case 'heavy':
        return '#EF4444'; // Red
      case 'overload':
        return '#DC2626'; // Dark Red
      default:
        return '#6B7280'; // Gray
    }
  };

  // Handle empty data
  const averageWorkload = data.length > 0 
    ? data.reduce((sum, d) => sum + d.workload_score, 0) / data.length 
    : 0;

  // Calculate distribution data efficiently - NO NAMES
  const lightDrivers = data.filter(d => d.status === 'light');
  const normalDrivers = data.filter(d => d.status === 'normal');
  const heavyDrivers = data.filter(d => d.status === 'heavy' || d.status === 'overload');
  
  const totalDrivers = data.length || 1; // Avoid division by zero

  const distributionData = [
    {
      name: 'Light Load',
      count: lightDrivers.length,
      percentage: Math.round((lightDrivers.length / totalDrivers) * 100),
      color: '#F59E0B',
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
      color: '#EF4444',
    },
  ];

  // Calculate standard deviation for better balance assessment
  const stdDev = data.length > 0 
    ? Math.sqrt(data.reduce((sum, d) => sum + Math.pow(d.workload_score - averageWorkload, 2), 0) / data.length)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
    >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Team Workload Distribution</CardTitle>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Overall team balance across all drivers - no individual names shown
              </p>
            </div>
          </div>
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
                    className="h-full flex items-center justify-start px-3 text-white text-xs font-semibold"
                    style={{ backgroundColor: item.color }}
                  >
                    {/* Only show percentage label if bar is wide enough */}
                    {item.percentage > 10 && `${item.percentage}%`}
                  </motion.div>
                </div>
              </div>
            ))}
          </div>

          {/* Team Summary */}
          <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Team Average</p>
                <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                  {averageWorkload.toFixed(1)}
                </p>
                <p className="text-xs text-gray-500">packages per driver</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Distribution Status</p>
                <p className="mt-1 text-lg font-semibold text-green-600">
                  {distributionData[1].percentage > 50 ? 'Well Balanced ✓' : 'Needs Review'}
                </p>
                <p className="text-xs text-gray-500">
                  {distributionData[1].percentage > 50 ? 'Excellent distribution' : 'Rebalancing recommended'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Standard Deviation</p>
                <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                  {stdDev.toFixed(1)}
                </p>
                <p className="text-xs text-gray-500">
                  {stdDev < 3 ? 'Low variance' : stdDev < 5 ? 'Medium variance' : 'High variance'}
                </p>
              </div>
            </div>
          </div>

          {/* Scale Reference */}
          <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4 text-xs text-gray-500 dark:border-gray-800">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
