/**
 * Individual Driver Detail Page
 * Shows full driver details including name, stats, and performance metrics
 */
"use client"

import { useState, use } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, User, Package, TrendingUp, AlertTriangle, MapPin } from 'lucide-react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { mockDriverDetails } from '@/utils/mockData';

interface Props {
  params: Promise<{ id: string }>;
}

// Helper function to get driver status display
function getDriverStatusDisplay(fairnessStatus: string): string {
  switch (fairnessStatus) {
    case 'balanced':
      return '🟢 Available';
    case 'heavy':
      return '🟡 Busy';
    case 'light':
      return '🟢 Available';
    default:
      return '🟢 Available';
  }
}

export default function DriverDetailPage({ params }: Props) {
  const resolvedParams = use(params);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Find the driver from mock data
  const driver = mockDriverDetails.find(d => d.driver_id === resolvedParams.id);

  if (!driver) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <div className="flex">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <main className="flex-1 p-6 lg:p-8">
            <div className="mx-auto max-w-[1200px]">
              <Link href="/admin">
                <Button variant="ghost" className="mb-6">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Dashboard
                </Button>
              </Link>
              <Card className="p-12 text-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Driver Not Found</h2>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                  The requested driver could not be found.
                </p>
              </Card>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const getBurnoutRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getBurnoutRiskBg = (risk: string) => {
    switch (risk) {
      case 'high': return 'bg-red-50 dark:bg-red-950';
      case 'medium': return 'bg-yellow-50 dark:bg-yellow-950';
      case 'low': return 'bg-green-50 dark:bg-green-950';
      default: return 'bg-gray-50 dark:bg-gray-950';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 p-6 lg:p-8">
          <div className="mx-auto max-w-[1200px] space-y-6">
            {/* Back Button */}
            <Link href="/admin">
              <Button variant="ghost">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>

            {/* Driver Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card>
                <CardContent className="p-8">
                  <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-600 dark:bg-blue-950">
                        {driver.driver_name.charAt(0)}
                      </div>
                      <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                          {driver.driver_name}
                        </h1>
                        <p className="mt-1 text-gray-600 dark:text-gray-400">
                          {driver.employee_id} • Driver #{driver.driver_id}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="default" className="px-4 py-2 text-base">
                        {getDriverStatusDisplay(driver.fairness_status)}
                      </Badge>
                      {driver.assigned_route && (
                        <Badge variant="info" className="px-4 py-2 text-base">
                          Route: {driver.assigned_route}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Key Metrics */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.5 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                          Packages Today
                        </p>
                        <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                          {driver.package_count}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Current deliveries
                        </p>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950">
                        <Package className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                          Workload Score
                        </p>
                        <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                          {driver.workload_score}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Out of 100
                        </p>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-50 dark:bg-green-950">
                        <TrendingUp className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                          Burnout Risk
                        </p>
                        <p className={`mt-2 text-3xl font-bold capitalize ${getBurnoutRiskColor(driver.burnout_risk)}`}>
                          {driver.burnout_risk}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Risk level
                        </p>
                      </div>
                      <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${getBurnoutRiskBg(driver.burnout_risk)}`}>
                        <AlertTriangle className={`h-6 w-6 ${getBurnoutRiskColor(driver.burnout_risk)}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                          Status
                        </p>
                        <p className="mt-2 text-2xl font-bold capitalize text-gray-900 dark:text-white">
                          {driver.fairness_status}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Load status
                        </p>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-50 dark:bg-purple-950">
                        <User className="h-6 w-6 text-purple-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Detailed Information */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Workload Details */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Workload Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">Current Workload</span>
                        <span className="text-gray-600 dark:text-gray-400">
                          {driver.workload_score}/100
                        </span>
                      </div>
                      <Progress value={driver.workload_score} className="mt-2 h-3" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 rounded-lg border border-gray-200 p-4 dark:border-gray-800">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Packages</p>
                        <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                          {driver.package_count}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Status</p>
                        <p className="mt-1 text-lg font-semibold capitalize text-gray-900 dark:text-white">
                          {driver.fairness_status}
                        </p>
                      </div>
                    </div>

                    <div className={`rounded-lg p-4 ${getBurnoutRiskBg(driver.burnout_risk)}`}>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Burnout Risk Level
                      </p>
                      <p className={`mt-1 text-xl font-bold capitalize ${getBurnoutRiskColor(driver.burnout_risk)}`}>
                        {driver.burnout_risk}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Current Assignment */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Current Assignment</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {driver.assigned_route ? (
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 dark:border-gray-800">
                          <MapPin className="h-5 w-5 text-blue-600" />
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Route ID
                            </p>
                            <p className="mt-0.5 text-lg font-semibold text-gray-900 dark:text-white">
                              {driver.assigned_route}
                            </p>
                          </div>
                        </div>
                        
                        <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-950">
                          <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                            Active Route in Progress
                          </p>
                          <p className="mt-1 text-xs text-blue-700 dark:text-blue-300">
                            Driver is currently delivering packages on this route
                          </p>
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Estimated Completion</span>
                            <span className="font-medium text-gray-900 dark:text-white">2.5 hours</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Remaining Stops</span>
                            <span className="font-medium text-gray-900 dark:text-white">{Math.floor(driver.package_count / 3)}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="py-12 text-center text-gray-500">
                        <MapPin className="mx-auto mb-3 h-12 w-12 text-gray-300" />
                        <p className="font-medium">No Active Assignment</p>
                        <p className="mt-1 text-sm">This driver is currently available</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Performance History Placeholder */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Performance History</CardTitle>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Historical performance metrics and trends
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="py-12 text-center text-gray-500">
                    <TrendingUp className="mx-auto mb-3 h-12 w-12 text-gray-300" />
                    <p className="font-medium">Performance Charts Coming Soon</p>
                    <p className="mt-1 text-sm">
                      Detailed performance charts and history will be available here
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}
