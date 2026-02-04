/**
 * Anonymous Driver List Component
 * Privacy-first: Shows anonymized driver cards with NO personal information
 * Only shows: Driver IDs, status indicators, load levels
 */
"use client"

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { AnonymousDriverCard } from './AnonymousDriverCard';
import { DriverDetail } from '@/types/admin';

interface AnonymousDriverListProps {
  data: DriverDetail[];
}

export function AnonymousDriverList({ data }: AnonymousDriverListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Map driver data to anonymized format - NO NAMES, NO SPECIFIC COUNTS
  const anonymizedDrivers = data.map((driver, index) => {
    let status: 'available' | 'busy' | 'offline';
    
    // Map fairness_status to driver availability status
    switch (driver.fairness_status) {
      case 'heavy':
        status = 'busy';
        break;
      case 'balanced':
      case 'light':
      default:
        status = 'available';
        break;
    }

    return {
      driverId: driver.driver_id,
      anonymizedId: `Driver #${driver.driver_id}`,
      status,
      statusText: driver.assigned_route ? 'Delivering' : status === 'available' ? 'Ready for Assignment' : 'Available',
      loadLevel: driver.fairness_status as 'light' | 'balanced' | 'heavy',
    };
  });

  const filteredDrivers = anonymizedDrivers.filter((driver) => {
    const matchesSearch = 
      driver.anonymizedId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.driverId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = 
      filterStatus === 'all' || driver.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.5 }}
    >
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-xl">Driver Fleet Status ({filteredDrivers.length} drivers)</CardTitle>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Anonymized driver overview - click "View Full Details" for individual information
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by driver ID..."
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
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="offline">Offline</option>
              </select>
            </div>
          </div>

          {/* Driver Cards */}
          <div className="space-y-3">
            {filteredDrivers.length === 0 ? (
              <div className="py-12 text-center text-gray-500">
                <p className="text-lg font-medium">No drivers found</p>
                <p className="mt-1 text-sm">Try adjusting your search or filters</p>
              </div>
            ) : (
              filteredDrivers.slice(0, 10).map((driver, index) => (
                <AnonymousDriverCard
                  key={driver.driverId}
                  {...driver}
                  index={index}
                />
              ))
            )}
          </div>

          {/* Footer */}
          {filteredDrivers.length > 10 && (
            <div className="mt-6 text-center">
              <Button variant="outline">
                View All Drivers ({filteredDrivers.length}) →
              </Button>
            </div>
          )}

          {/* Summary - Team-level stats only */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 pt-4 text-sm text-gray-600 dark:border-gray-800 dark:text-gray-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-2">
                <span className="text-lg">🟢</span>
                <span>Available: {anonymizedDrivers.filter(d => d.status === 'available').length}</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="text-lg">🟡</span>
                <span>On Route: {anonymizedDrivers.filter(d => d.status === 'busy').length}</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="text-lg">⚫</span>
                <span>Offline: {anonymizedDrivers.filter(d => d.status === 'offline').length}</span>
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
