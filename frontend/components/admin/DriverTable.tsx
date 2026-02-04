/**
 * Enhanced Driver Table Component with Actions
 */
"use client"

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Eye, RefreshCw, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { DriverDetail } from '@/types/admin';

interface DriverTableProps {
  data: DriverDetail[];
  showTeamView?: boolean;
}

export function DriverTable({ data, showTeamView = false }: DriverTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredData = data.filter((driver) => {
    const matchesSearch = 
      driver.driver_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.employee_id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = 
      filterStatus === 'all' || driver.fairness_status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  const getBurnoutRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getFairnessStatusVariant = (status: string): "default" | "success" | "warning" | "error" => {
    switch (status) {
      case 'balanced': return 'success';
      case 'heavy': return 'warning';
      case 'light': return 'default';
      default: return 'default';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
    >
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Driver Details</CardTitle>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Comprehensive driver workload and fairness information
              </p>
            </div>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900"
              >
                <option value="all">All Status</option>
                <option value="balanced">Balanced</option>
                <option value="heavy">Heavy</option>
                <option value="light">Light</option>
              </select>
              <Button variant="outline" size="sm" className="hidden sm:flex">
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
            </div>
          </div>

          {/* Table - Responsive Design */}
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="px-3 sm:px-4 py-3 text-left text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">
                    Driver
                  </th>
                  <th className="px-3 sm:px-4 py-3 text-left text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">
                    Packages
                  </th>
                  <th className="px-3 sm:px-4 py-3 text-left text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">
                    Workload
                  </th>
                  <th className="px-3 sm:px-4 py-3 text-left text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">
                    Risk
                  </th>
                  <th className="px-3 sm:px-4 py-3 text-left text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      No drivers found matching your criteria
                    </td>
                  </tr>
                ) : (
                  filteredData.map((driver, index) => (
                    <motion.tr
                      key={driver.driver_id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b border-gray-100 transition-colors hover:bg-gray-50 dark:border-gray-900 dark:hover:bg-gray-900"
                    >
                      <td className="px-3 sm:px-4 py-3 sm:py-4">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="flex h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm sm:text-base text-blue-600 dark:bg-blue-950">
                            {driver.driver_name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-sm sm:text-base truncate">{driver.driver_name}</p>
                            <p className="text-xs text-gray-500 truncate">{driver.employee_id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 sm:px-4 py-3 sm:py-4">
                        <div className="text-center">
                          <p className="font-semibold text-base sm:text-lg">{driver.package_count}</p>
                          <p className="text-xs text-gray-500">packages</p>
                        </div>
                      </td>
                      <td className="px-3 sm:px-4 py-3 sm:py-4">
                        <div className="space-y-1 min-w-[80px]">
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className="font-medium">{driver.workload_score}</span>
                            <span className="text-xs text-gray-500">/ 100</span>
                          </div>
                          <Progress value={driver.workload_score} className="h-1.5 sm:h-2" />
                        </div>
                      </td>
                      <td className="px-3 sm:px-4 py-3 sm:py-4">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <div className={`h-2 w-2 flex-shrink-0 rounded-full ${getBurnoutRiskColor(driver.burnout_risk)}`} />
                          <span className="text-xs sm:text-sm capitalize truncate">{driver.burnout_risk}</span>
                        </div>
                      </td>
                      <td className="px-3 sm:px-4 py-3 sm:py-4">
                        <Badge variant={getFairnessStatusVariant(driver.fairness_status)} className="capitalize text-xs">
                          {driver.fairness_status}
                        </Badge>
                      </td>
                    </motion.tr>
                  ))
                )}
                ))}
              </tbody>
            </table>
          </div>

          {/* Team Summary Footer - Mobile Friendly */}
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex flex-wrap items-center gap-4">
              <p>Showing <span className="font-semibold text-gray-900 dark:text-white">{filteredData.length}</span> of <span className="font-semibold text-gray-900 dark:text-white">{data.length}</span> drivers</p>
              <div className="hidden sm:flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                  Low Risk: {data.filter(d => d.burnout_risk === 'low').length}
                </span>
                <span className="flex items-center gap-1">
                  <div className="h-2 w-2 rounded-full bg-yellow-500" />
                  Medium: {data.filter(d => d.burnout_risk === 'medium').length}
                </span>
                <span className="flex items-center gap-1">
                  <div className="h-2 w-2 rounded-full bg-red-500" />
                  High: {data.filter(d => d.burnout_risk === 'high').length}
                </span>
              </div>
            </div>
          </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
