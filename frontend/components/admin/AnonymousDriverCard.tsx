/**
 * Anonymous Driver Card Component
 * Privacy-first: Shows driver with anonymized ID and minimal information
 * NO driver names, NO specific package counts, NO burnout scores
 */
"use client"

import { motion } from 'framer-motion';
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
        return { emoji: '🟢', label: 'Available', color: 'text-green-600', bgColor: 'bg-green-50 dark:bg-green-950' };
      case 'busy':
        return { emoji: '🟡', label: 'On Route', color: 'text-yellow-600', bgColor: 'bg-yellow-50 dark:bg-yellow-950' };
      case 'offline':
        return { emoji: '🔴', label: 'Offline', color: 'text-red-600', bgColor: 'bg-red-50 dark:bg-red-950' };
    }
  };

  const getLoadLevelLabel = () => {
    switch (loadLevel) {
      case 'light':
        return 'Light';
      case 'balanced':
        return 'Balanced';
      case 'heavy':
        return 'Heavy';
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
      <div className="h-[100px] rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
        <div className="flex h-full items-center justify-between gap-4">
          {/* Left section: Icon + ID + Status */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950">
              <User className="h-5 w-5 text-blue-600" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="font-semibold text-gray-900 dark:text-white truncate">
                  👤 {anonymizedId}
                </p>
                <span className="text-base flex-shrink-0">{statusConfig.emoji}</span>
                <span className={`text-sm font-medium flex-shrink-0 ${statusConfig.color}`}>
                  {statusConfig.label}
                </span>
              </div>
              <div className="space-y-0.5 text-xs text-gray-500 dark:text-gray-400">
                <p>Status: {statusText}</p>
                <p>Load Level: <span className="font-medium capitalize">{getLoadLevelLabel()}</span></p>
              </div>
            </div>
          </div>

          {/* Right section: Action button */}
          <Link href={`/admin/drivers/${driverId}`}>
            <Button variant="ghost" size="sm" className="flex-shrink-0">
              View Full Details →
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
