/**
 * Distribution Chart Component - Bar chart showing team workload distribution
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TeamDistribution } from '@/types/fairness';

interface DistributionChartProps {
  data: TeamDistribution[];
}

export function DistributionChart({ data }: DistributionChartProps) {
  // Calculate average
  const average = data.reduce((sum, d) => sum + d.deliveries, 0) / data.length;
  
  // Prepare chart data with colors
  const chartData = data.map(d => ({
    name: d.driver_name,
    deliveries: d.deliveries,
    fill: d.status === 'over_average' ? '#ef4444' : d.status === 'under_average' ? '#facc15' : '#22c55e',
  }));
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Team Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <ReferenceLine y={average} stroke="#666" strokeDasharray="3 3" label="Average" />
            <Bar dataKey="deliveries" />
          </BarChart>
        </ResponsiveContainer>
        
        <div className="mt-4 flex items-center justify-center gap-6 text-sm">
          <div className="flex items-center">
            <div className="h-3 w-3 rounded bg-green-500 mr-2"></div>
            <span>Balanced</span>
          </div>
          <div className="flex items-center">
            <div className="h-3 w-3 rounded bg-yellow-500 mr-2"></div>
            <span>Under Average</span>
          </div>
          <div className="flex items-center">
            <div className="h-3 w-3 rounded bg-red-500 mr-2"></div>
            <span>Over Average</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
