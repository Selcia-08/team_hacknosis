/**
 * Team Alerts Panel Component
 * Shows team-focused alerts without individual driver details
 */
"use client"

import { motion } from 'framer-motion';
import { AlertCircle, Info, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatDistanceToNow } from 'date-fns';

interface TeamAlert {
  id: string;
  type: 'warning' | 'info' | 'success';
  title: string;
  message: string;
  timestamp: string;
  actionLabel?: string;
  actionUrl?: string;
}

interface TeamAlertsPanelProps {
  alerts?: TeamAlert[];
}

const defaultAlerts: TeamAlert[] = [
  {
    id: '1',
    type: 'warning',
    title: '2 drivers approaching high workload threshold',
    message: 'Recommended: Enable recovery mode for optimal team balance',
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    actionLabel: 'Take Action',
  },
  {
    id: '2',
    type: 'success',
    title: 'Team fairness improved by 5% today',
    message: 'Current Gini: 0.22 (Excellent)',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    actionLabel: 'View Report',
  },
  {
    id: '3',
    type: 'info',
    title: '15 new routes ready for assignment',
    message: 'Estimated optimal fairness: 91/100',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    actionLabel: 'Run Dispatch',
  },
];

export function TeamAlertsPanel({ alerts = defaultAlerts }: TeamAlertsPanelProps) {
  const getAlertConfig = (type: TeamAlert['type']) => {
    switch (type) {
      case 'warning':
        return {
          icon: AlertTriangle,
          bgColor: 'bg-yellow-50 dark:bg-yellow-950',
          borderColor: 'border-l-yellow-500',
          iconColor: 'text-yellow-600',
          textColor: 'text-yellow-900 dark:text-yellow-100',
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.5 }}
    >
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-xl">Team Alerts</CardTitle>
          </div>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Important team-level notifications and recommendations
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {alerts.length === 0 ? (
              <div className="py-8 text-center text-gray-500">
                <CheckCircle className="mx-auto mb-2 h-12 w-12 text-gray-300" />
                <p>No active alerts</p>
                <p className="text-sm">Team is operating smoothly</p>
              </div>
            ) : (
              alerts.map((alert, index) => {
                const config = getAlertConfig(alert.type);
                const Icon = config.icon;

                return (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`relative overflow-hidden rounded-lg border-l-4 ${config.borderColor} ${config.bgColor} p-4`}
                  >
                    <div className="flex items-start gap-3">
                      <Icon className={`h-5 w-5 flex-shrink-0 ${config.iconColor}`} />
                      <div className="flex-1 min-w-0">
                        <p className={`font-semibold ${config.textColor}`}>
                          {alert.title}
                        </p>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                          {alert.message}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <p className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                          </p>
                          {alert.actionLabel && (
                            <Button variant="outline" size="sm">
                              {alert.actionLabel}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
