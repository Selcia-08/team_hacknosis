/**
 * Activity Timeline Component
 * Team-focused Recent Activity - NO individual driver names
 * Shows system-level events and team metrics only
 */
"use client"

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { formatDistanceToNow } from 'date-fns';
import { 
  CheckCircle, 
  TrendingUp, 
  UserPlus, 
  AlertCircle, 
  Package,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';

interface Activity {
  id: string;
  type: 'assignment_completed' | 'fairness_updated' | 'new_assignment' | 'alert_resolved' | 'batch_dispatch';
  title: string;
  description: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

interface ActivityTimelineProps {
  activities?: Activity[];
}

const defaultActivities: Activity[] = [
  {
    id: '1',
    type: 'assignment_completed',
    title: 'Route assignment completed (R-2345)',
    description: '18 packages delivered | Route difficulty: 0.65',
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  },
  {
    id: '2',
    type: 'fairness_updated',
    title: 'Team fairness score updated: 87 (+3 points)',
    description: 'Gini coefficient improved to 0.24 - excellent balance',
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: '3',
    type: 'new_assignment',
    title: 'New route assignment created (R-2344)',
    description: 'Assigned for workload balancing - catch-up mode activated',
    timestamp: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
  },
  {
    id: '4',
    type: 'alert_resolved',
    title: 'Team workload alert resolved',
    description: 'Workload rebalanced - recovery mode applied',
    timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: '5',
    type: 'batch_dispatch',
    title: 'Batch dispatch completed: 15 jobs assigned',
    description: 'Average assignment score: 0.84 | Team balance maintained',
    timestamp: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
  },
];

const getActivityConfig = (type: Activity['type']) => {
  switch (type) {
    case 'assignment_completed':
      return { Icon: CheckCircle, color: 'text-green-600', dotColor: 'bg-green-600' };
    case 'fairness_updated':
      return { Icon: TrendingUp, color: 'text-blue-600', dotColor: 'bg-blue-600' };
    case 'new_assignment':
      return { Icon: UserPlus, color: 'text-purple-600', dotColor: 'bg-purple-600' };
    case 'alert_resolved':
      return { Icon: AlertCircle, color: 'text-yellow-600', dotColor: 'bg-yellow-600' };
    case 'batch_dispatch':
      return { Icon: Package, color: 'text-indigo-600', dotColor: 'bg-indigo-600' };
    default:
      return { Icon: CheckCircle, color: 'text-gray-600', dotColor: 'bg-gray-600' };
  }
};

export function ActivityTimeline({ activities = defaultActivities }: ActivityTimelineProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.5 }}
    >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              📜 Recent Activity
            </CardTitle>
            <Link 
              href="/admin/activity" 
              className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="relative space-y-6">
            {/* Timeline Line */}
            <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gray-200 dark:bg-gray-800" />

            {activities.map((activity, index) => {
              const config = getActivityConfig(activity.type);
              const Icon = config.Icon;

              return (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                  className="relative flex gap-4"
                >
                  {/* Timeline Dot */}
                  <div className={`relative z-10 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full ${config.dotColor} shadow-md`}>
                    <Icon className="h-3 w-3 text-white" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 pb-2">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {activity.title}
                        </p>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                          {activity.description}
                        </p>
                      </div>
                      <span className="flex-shrink-0 text-xs text-gray-500 dark:text-gray-500">
                        {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}