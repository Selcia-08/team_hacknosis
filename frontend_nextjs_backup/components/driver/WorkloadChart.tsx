/**
 * Workload Chart Component - Bar chart comparing driver to team average
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface WorkloadChartProps {
  driverData: {
    deliveries: number;
    packages: number;
    distance: number;
    difficulty: number;
  };
  teamAverage: {
    deliveries: number;
    packages: number;
    distance: number;
    difficulty: number;
  };
}

export function WorkloadChart({ driverData, teamAverage }: WorkloadChartProps) {
  const data = [
    {
      metric: 'Deliveries',
      You: driverData.deliveries,
      'Team Avg': teamAverage.deliveries,
    },
    {
      metric: 'Packages',
      You: driverData.packages,
      'Team Avg': teamAverage.packages,
    },
    {
      metric: 'Distance (km)',
      You: Math.round(driverData.distance),
      'Team Avg': Math.round(teamAverage.distance),
    },
    {
      metric: 'Difficulty',
      You: Math.round(driverData.difficulty * 100),
      'Team Avg': Math.round(teamAverage.difficulty * 100),
    },
  ];
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Workload Comparison</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="metric" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="You" fill="#3b82f6" />
            <Bar dataKey="Team Avg" fill="#94a3b8" />
          </BarChart>
        </ResponsiveContainer>
        
        <div className="mt-4 grid grid-cols-2 gap-4">
          {Object.entries(driverData).map(([key, value]) => {
            const teamValue = teamAverage[key as keyof typeof teamAverage];
            const deviation = ((value - teamValue) / teamValue) * 100;
            const isGood = Math.abs(deviation) < 15;
            
            return (
              <div key={key} className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">{key}</p>
                <p className={`text-lg font-bold ${isGood ? 'text-green-600' : deviation < 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {deviation > 0 ? '+' : ''}{deviation.toFixed(1)}%
                </p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
