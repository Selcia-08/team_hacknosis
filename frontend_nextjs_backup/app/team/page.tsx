/**
 * Team Fairness Dashboard Page
 */

'use client';

import { FairnessMetrics } from '@/components/team/FairnessMetrics';
import { DistributionChart } from '@/components/team/DistributionChart';
import { DriverTable } from '@/components/team/DriverTable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { mockFairnessReport, mockTeamDistribution } from '@/utils/mockData';

export default function TeamDashboard() {
  const report = mockFairnessReport;
  const teamData = mockTeamDistribution;
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Team Fairness Dashboard
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Monitor team-wide fairness metrics and workload distribution
        </p>
      </div>
      
      {/* Fairness Metrics Header */}
      <FairnessMetrics
        giniCoefficient={report.gini_coefficient}
        stdDeviation={report.std_deviation}
        coefficientOfVariation={report.coefficient_of_variation}
        maxMinRatio={report.max_min_ratio}
        overallScore={report.overall_fairness_score}
      />
      
      {/* Interpretation Card */}
      <Card className="border-l-4 border-l-green-500 bg-green-50 dark:bg-green-950">
        <CardContent className="pt-6">
          <div className="flex items-start">
            <span className="text-4xl mr-4">✓</span>
            <div>
              <h3 className="text-lg font-semibold text-green-900 dark:text-green-100">
                {report.interpretation}
              </h3>
              <p className="mt-1 text-sm text-green-800 dark:text-green-200">
                The Gini coefficient of {report.gini_coefficient.toFixed(3)} indicates excellent workload balance across the team.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Distribution Chart */}
      <DistributionChart data={teamData} />
      
      {/* Recovery & Catch-up Tracking */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Drivers in Recovery Mode</CardTitle>
          </CardHeader>
          <CardContent>
            {report.drivers_in_recovery.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">
                No drivers currently in recovery mode
              </p>
            ) : (
              <div className="space-y-2">
                {report.drivers_in_recovery.map((driver) => (
                  <div
                    key={driver.driver_id}
                    className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                  >
                    <span className="font-medium">{driver.driver_name}</span>
                    <Badge variant="error">
                      {driver.deliveries} deliveries (+{driver.deviation_from_average.toFixed(0)}%)
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Drivers in Catch-up Mode</CardTitle>
          </CardHeader>
          <CardContent>
            {report.drivers_in_catchup.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">
                No drivers currently in catch-up mode
              </p>
            ) : (
              <div className="space-y-2">
                {report.drivers_in_catchup.map((driver) => (
                  <div
                    key={driver.driver_id}
                    className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                  >
                    <span className="font-medium">{driver.driver_name}</span>
                    <Badge variant="warning">
                      {driver.deliveries} deliveries ({driver.deviation_from_average.toFixed(0)}%)
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* Driver Comparison Table */}
      <DriverTable data={teamData} />
      
      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Drivers</p>
              <p className="text-3xl font-bold">{teamData.length}</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Deliveries</p>
              <p className="text-3xl font-bold">
                {(teamData.reduce((sum, d) => sum + d.deliveries, 0) / teamData.length).toFixed(1)}
              </p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Balanced Drivers</p>
              <p className="text-3xl font-bold text-green-600">
                {teamData.filter(d => d.status === 'average').length}
              </p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Fairness Target</p>
              <p className="text-3xl font-bold">
                {report.gini_coefficient < 0.3 ? '✓' : '✗'}
              </p>
              <p className="text-xs text-gray-500">Gini &lt; 0.3</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
