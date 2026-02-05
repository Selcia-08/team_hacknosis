/**
 * KPI Card Component - Consistent Design System
 * Team-level metrics with standardized styling
 */
"use client"

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';

interface KPICardProps {
  icon: LucideIcon;
  label: string;
  value: number | string;
  subtext: string;
  trend?: 'up' | 'down' | 'neutral';
  variant?: 'default' | 'warning' | 'success' | 'danger';
  delay?: number;
}

export function KPICard({ 
  icon: Icon, 
  label, 
  value, 
  subtext, 
  trend,
  variant = 'default',
  delay = 0 
}: KPICardProps) {
  const getVariantColors = () => {
    switch (variant) {
      case 'warning':
        return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950';
      case 'success':
        return 'text-green-600 bg-green-50 dark:bg-green-950';
      case 'danger':
        return 'text-red-600 bg-red-50 dark:bg-red-950';
      default:
        return 'text-blue-600 bg-blue-50 dark:bg-blue-950';
    }
  };

  const getTrendIcon = () => {
    if (trend === 'up') return '▲';
    if (trend === 'down') return '▼';
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <Card className="overflow-hidden transition-all duration-200 hover:shadow-md border border-gray-200 dark:border-gray-800">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {label}
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {value}
                </p>
                {getTrendIcon() && (
                  <span className={`text-sm font-medium ${
                    trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {getTrendIcon()}
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-500">
                {subtext}
              </p>
            </div>
            <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg ${getVariantColors()}`}>
              <Icon className="h-6 w-6" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
