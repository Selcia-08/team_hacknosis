/**
 * Driver Dashboard Page
 */

'use client';

import { FairnessScore } from '@/components/driver/FairnessScore';
import { AssignmentCard } from '@/components/driver/AssignmentCard';
import { ExplanationPanel } from '@/components/driver/ExplanationPanel';
import { WorkloadChart } from '@/components/driver/WorkloadChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { mockFairnessMetrics, mockAssignments, mockJobs, mockWorkloadHistory } from '@/utils/mockData';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function DriverDashboard({ params }: PageProps) {
  // In a real app, we'd fetch data based on params.id
  const driverData = mockFairnessMetrics;
  const assignments = mockAssignments;
  const jobs = mockJobs;
  
  // Mock workload data
  const driverWorkload = {
    deliveries: driverData.deliveries_today,
    packages: 30,
    distance: 65.1,
    difficulty: driverData.avg_difficulty_today,
  };
  
  const teamAverage = {
    deliveries: driverData.team_avg_deliveries,
    packages: 40,
    distance: 80.5,
    difficulty: driverData.team_avg_difficulty,
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Driver Dashboard
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Welcome back, {driverData.driver_name}!
        </p>
      </div>
      
      {/* Fairness Score */}
      <FairnessScore
        score={driverData.fairness_score}
        status={driverData.status}
        deviation={driverData.deviation_from_average}
        trend="stable"
      />
      
      {/* Today's Assignments */}
      <div>
        <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">
          Today's Assignments
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {assignments.map((assignment) => {
            const job = jobs.find(j => j.id === assignment.job_id);
            if (!job) return null;
            return (
              <AssignmentCard
                key={assignment.job_id}
                assignment={assignment}
                job={job}
              />
            );
          })}
        </div>
      </div>
      
      {/* Assignment Explanation */}
      {assignments[0]?.explanation && (
        <ExplanationPanel explanation={assignments[0].explanation} />
      )}
      
      {/* Workload Comparison */}
      <WorkloadChart
        driverData={driverWorkload}
        teamAverage={teamAverage}
      />
      
      {/* Workload History */}
      <Card>
        <CardHeader>
          <CardTitle>This Week's Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockWorkloadHistory.map((day) => (
              <div key={day.date} className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                <div className="flex-1">
                  <p className="font-medium">{new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                </div>
                <div className="flex gap-6 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Deliveries:</span>
                    <span className="ml-2 font-bold">{day.deliveries}</span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Packages:</span>
                    <span className="ml-2 font-bold">{day.packages}</span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Distance:</span>
                    <span className="ml-2 font-bold">{day.distance.toFixed(1)} km</span>
                  </div>
                  <div>
                    <Badge variant={day.difficulty > 0.7 ? 'error' : day.difficulty > 0.5 ? 'warning' : 'success'}>
                      {(day.difficulty * 100).toFixed(0)}% Difficulty
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      {/* Status Indicators */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Deliveries</p>
              <p className="text-3xl font-bold">{driverData.deliveries_this_week}</p>
              <p className="text-xs text-gray-500">This Week</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Catch-up Mode</p>
              <p className="text-3xl font-bold">
                {driverData.needs_catchup ? '🎯' : '✓'}
              </p>
              <p className="text-xs text-gray-500">
                {driverData.needs_catchup ? 'Active' : 'Not Needed'}
              </p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Recovery Mode</p>
              <p className="text-3xl font-bold">
                {driverData.needs_recovery ? '🔄' : '✓'}
              </p>
              <p className="text-xs text-gray-500">
                {driverData.needs_recovery ? 'Not Needed' : 'Active'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
