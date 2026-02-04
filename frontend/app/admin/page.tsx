/**
 * Admin Dashboard - Main Page
 * Fair Dispatch - Admin Control Center
 */
"use client"

import { useState } from 'react';
import { Users, Truck, Package, AlertTriangle } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { FairnessGauge } from '@/components/admin/FairnessGauge';
import { KPICard } from '@/components/admin/KPICard';
import { WorkloadChart } from '@/components/admin/WorkloadChart';
import { AnonymousDriverList } from '@/components/admin/AnonymousDriverList';
import { RunDispatchButton } from '@/components/admin/RunDispatchButton';
import { TeamAlertsPanel } from '@/components/admin/TeamAlertsPanel';
import { SimulationPanel } from '@/components/admin/SimulationPanel';
import { ActivityTimeline } from '@/components/admin/ActivityTimeline';
import { Card } from '@/components/ui/Card';
import {
  mockFairnessSummary,
  mockKPIMetrics,
  mockWorkloadDistribution,
  mockDriverDetails,
  mockAlerts,
} from '@/utils/mockData';
import { SimulationParams, SimulationResult } from '@/types/admin';

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleRunDispatch = async () => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    return { success: true, assigned: 95 };
  };

  const handleRunSimulation = async (params: SimulationParams): Promise<SimulationResult> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock simulation results based on params
    const baseScore = 94;
    let newScore = baseScore;
    
    if (params.bad_weather) newScore -= 5;
    if (params.order_volume > 150) newScore -= 8;
    if (params.order_volume < 75) newScore += 3;
    if (params.traffic_level > 75) newScore -= 4;
    if (params.policy_strictness === 'strict') newScore += 2;
    
    const driversAtRisk = Math.max(0, Math.floor((100 - newScore) / 10));
    const workloadChange = ((params.order_volume - 100) / 100) * 20;
    
    return {
      new_fairness_score: Math.max(0, Math.min(100, newScore)),
      previous_fairness_score: baseScore,
      drivers_at_risk: driversAtRisk,
      avg_workload_change: Math.round(workloadChange),
      routes_need_reassignment: driversAtRisk * 2,
      workload_distribution: mockWorkloadDistribution,
      impact_summary: [
        params.bad_weather ? 'Weather delays expected, route times +15%' : 'Weather conditions normal',
        `Order volume ${params.order_volume > 100 ? 'increased' : params.order_volume < 100 ? 'decreased' : 'unchanged'}`,
        `${driversAtRisk} driver${driversAtRisk !== 1 ? 's' : ''} may need workload adjustment`,
      ],
    };
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex">
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-8">
          <div className="mx-auto max-w-[1600px] space-y-8">
            {/* Page Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  Admin Dashboard
                </h1>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                  Monitor fairness and manage deliveries
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-400">Last updated:</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">2 mins ago</p>
              </div>
            </div>

            {/* Section 1: Overall Fairness Status */}
            <FairnessGauge
              score={mockFairnessSummary.overall_score}
              giniCoefficient={mockFairnessSummary.gini_coefficient}
              status={mockFairnessSummary.status}
              description={mockFairnessSummary.description}
            />

            {/* Section 2: Key Metrics (KPI Cards) */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <KPICard
                icon={Users}
                label="Active Drivers"
                value={mockKPIMetrics.active_drivers}
                subtext={`${mockKPIMetrics.total_drivers - mockKPIMetrics.active_drivers} not on route`}
                delay={0.1}
              />
              <KPICard
                icon={Package}
                label="Total Deliveries"
                value={mockKPIMetrics.active_routes + mockKPIMetrics.pending_routes}
                subtext={`+${mockKPIMetrics.package_trend}% today`}
                trend="up"
                delay={0.2}
              />
              <KPICard
                icon={Truck}
                label="Efficiency Rating"
                value="94%"
                subtext="↑ 2% vs average"
                variant="success"
                delay={0.3}
              />
              <KPICard
                icon={AlertTriangle}
                label="Balance Score"
                value="87/100"
                subtext={mockKPIMetrics.burnout_risk_count > 0 ? `${mockKPIMetrics.burnout_risk_count} needs attention` : "Excellent"}
                variant={mockKPIMetrics.burnout_risk_count > 0 ? 'warning' : 'success'}
                delay={0.4}
              />
            </div>

            {/* Section 3: Workload Distribution Chart */}
            <WorkloadChart data={mockWorkloadDistribution} />

            {/* Section 4: Driver List and Team Alerts */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <AnonymousDriverList data={mockDriverDetails} />
              </div>
              <div className="space-y-6">
                <TeamAlertsPanel />
              </div>
            </div>

            {/* Section 5: What-If Simulation Panel & System Health */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-1">
                <SimulationPanel onRunSimulation={handleRunSimulation} />
              </div>
              <div className="lg:col-span-2">
                {/* System Health */}
                <Card className="p-6 mb-6">
                  <h3 className="mb-4 text-lg font-semibold">System Health</h3>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg bg-green-50 p-4 dark:bg-green-950">
                      <p className="text-sm text-gray-600 dark:text-gray-400">API Status</p>
                      <p className="mt-1 text-2xl font-bold text-green-600">●</p>
                      <p className="text-xs text-gray-500">Operational</p>
                    </div>
                    <div className="rounded-lg bg-green-50 p-4 dark:bg-green-950">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Database</p>
                      <p className="mt-1 text-2xl font-bold text-green-600">●</p>
                      <p className="text-xs text-gray-500">Connected</p>
                    </div>
                    <div className="rounded-lg bg-green-50 p-4 dark:bg-green-950">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Algorithm</p>
                      <p className="mt-1 text-2xl font-bold text-green-600">●</p>
                      <p className="text-xs text-gray-500">Ready</p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>

            {/* Section 6: Recent Activity Timeline */}
            <ActivityTimeline />
          </div>
        </main>
      </div>

      {/* Primary Action Button (Floating) */}
      <RunDispatchButton onRun={handleRunDispatch} />
    </div>
  );
}
