/**
 * Alert Feed Component
 */
"use client"

import { motion } from 'framer-motion';
import { AlertCircle, Info, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/types/admin';
import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';

interface AlertFeedProps {
  alerts: Alert[];
  onDismiss?: (id: string) => void;
}

export function AlertFeed({ alerts, onDismiss }: AlertFeedProps) {
  const [visibleAlerts, setVisibleAlerts] = useState<Set<string>>(
    new Set(alerts.map(a => a.id))
  );

  const handleDismiss = (id: string) => {
    setVisibleAlerts(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    onDismiss?.(id);
  };

  const getAlertConfig = (type: Alert['type']) => {
    switch (type) {
      case 'critical':
        return {
          icon: AlertCircle,
          bgColor: 'bg-red-50 dark:bg-red-950',
          borderColor: 'border-l-red-500',
          iconColor: 'text-red-600',
          textColor: 'text-red-900 dark:text-red-100',
        };
      case 'warning':
        return {
          icon: AlertTriangle,
          bgColor: 'bg-orange-50 dark:bg-orange-950',
          borderColor: 'border-l-orange-500',
          iconColor: 'text-orange-600',
          textColor: 'text-orange-900 dark:text-orange-100',
        };
      case 'info':
        return {
          icon: Info,
          bgColor: 'bg-blue-50 dark:bg-blue-950',
          borderColor: 'border-l-blue-500',
          iconColor: 'text-blue-600',
          textColor: 'text-blue-900 dark:text-blue-100',
        };
      case 'success':
        return {
          icon: CheckCircle,
          bgColor: 'bg-green-50 dark:bg-green-950',
          borderColor: 'border-l-green-500',
          iconColor: 'text-green-600',
          textColor: 'text-green-900 dark:text-green-100',
        };
    }
  };

  const filteredAlerts = alerts.filter(a => visibleAlerts.has(a.id));

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Alerts & Notifications</CardTitle>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {filteredAlerts.filter(a => !a.read).length} unread
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {filteredAlerts.length === 0 ? (
            <div className="py-8 text-center text-gray-500">
              <CheckCircle className="mx-auto mb-2 h-12 w-12 text-gray-300" />
              <p>No alerts at this time</p>
              <p className="text-sm">All systems operating normally</p>
            </div>
          ) : (
            filteredAlerts.map((alert, index) => {
              const config = getAlertConfig(alert.type);
              const Icon = config.icon;

              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                  className={`relative overflow-hidden rounded-lg border-l-4 ${config.borderColor} ${config.bgColor} p-4`}
                >
                  {alert.type === 'critical' && (
                    <motion.div
                      animate={{ opacity: [1, 0.5, 1] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="absolute inset-0 bg-red-500/5"
                    />
                  )}

                  <div className="relative flex items-start gap-3">
                    <Icon className={`h-5 w-5 flex-shrink-0 ${config.iconColor}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <p className={`font-semibold ${config.textColor}`}>
                            {alert.title}
                          </p>
                          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            {alert.message}
                          </p>
                          <p className="mt-2 text-xs text-gray-500">
                            {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDismiss(alert.id)}
                          className="flex-shrink-0"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      {alert.actionable && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-3"
                        >
                          View Details
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
