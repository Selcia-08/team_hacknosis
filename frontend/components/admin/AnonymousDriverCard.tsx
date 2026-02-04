/**
 * Anonymous Driver Card Component
 * Shows driver with anonymized ID and minimal information
 */
"use client"

import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { User, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface AnonymousDriverCardProps {
  driverId: string;
  anonymizedId: string;
  status: 'available' | 'busy' | 'offline';
  statusText: string;
  loadLevel: 'light' | 'balanced' | 'heavy';
  index?: number;
}

export function AnonymousDriverCard({
  driverId,
  anonymizedId,
  status,
  statusText,
  loadLevel,
  index = 0,
}: AnonymousDriverCardProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'available':
        return { emoji: '🟢', color: 'text-green-600', bgColor: 'bg-green-50 dark:bg-green-950' };
      case 'busy':
        return { emoji: '🟡', color: 'text-yellow-600', bgColor: 'bg-yellow-50 dark:bg-yellow-950' };
      case 'offline':
        return { emoji: '🔴', color: 'text-red-600', bgColor: 'bg-red-50 dark:bg-red-950' };
    }
  };

  const getLoadLevelVariant = (): "default" | "success" | "warning" | "error" => {
    switch (loadLevel) {
      case 'light':
        return 'default';
      case 'balanced':
        return 'success';
      case 'heavy':
        return 'warning';
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
    >
      <div className="h-20 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
        <div className="flex h-full items-center justify-between gap-4">
          {/* Left section: Icon + ID + Status */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950">
              <User className="h-5 w-5 text-blue-600" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-gray-900 dark:text-white truncate">
                  {anonymizedId}
                </p>
                <span className="text-lg flex-shrink-0">{statusConfig.emoji}</span>
                <span className={`text-sm font-medium capitalize flex-shrink-0 ${statusConfig.color}`}>
                  {status}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                <span>Status: {statusText}</span>
                <span>•</span>
                <span>Load: <span className="capitalize font-medium">{loadLevel}</span></span>
              </div>
            </div>
          </div>

          {/* Right section: Action button */}
          <Link href={`/admin/drivers/${driverId}`}>
            <Button variant="ghost" size="sm" className="flex-shrink-0">
              View Details
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
