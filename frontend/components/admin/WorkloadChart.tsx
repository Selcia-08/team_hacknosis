/**
 * Workload Chart Component - Interactive Bar Chart
 */
"use client"

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';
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

  const averageWorkload = data.reduce((sum, d) => sum + d.workload_score, 0) / data.length;

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-800 dark:bg-gray-950">
          <p className="font-semibold">{data.driver_name}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Workload: {data.workload_score}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Packages: {data.package_count}
          </p>
          <p className="text-sm">
            Status: <span className="font-medium capitalize">{data.status}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Driver Workload Comparison</CardTitle>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Real-time workload distribution across all drivers
          </p>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                <XAxis
                  dataKey="driver_id"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  className="text-xs"
                />
                <YAxis
                  label={{ value: 'Workload Score', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine
                  y={averageWorkload}
                  stroke="#6B7280"
                  strokeDasharray="5 5"
                  label={{ value: `Avg: ${averageWorkload.toFixed(1)}`, position: 'right' }}
                />
                <Bar dataKey="workload_score" radius={[8, 8, 0, 0]}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getBarColor(entry.status)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="mt-4 flex flex-wrap gap-4 justify-center text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-blue-600" />
              <span>Light (0-39)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-green-600" />
              <span>Normal (40-70)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-yellow-600" />
              <span>Heavy (71-85)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-red-600" />
              <span>Overload (86-100)</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
