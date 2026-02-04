/**
 * Assignment Card Component
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Assignment, Job } from '@/types/assignment';
import { getPriorityColor, getStatusColor } from '@/utils/helpers';
import { formatDistance, formatDuration } from '@/utils/formatters';

interface AssignmentCardProps {
  assignment: Assignment;
  job: Job;
}

export function AssignmentCard({ assignment, job }: AssignmentCardProps) {
  const priorityColor = getPriorityColor(job.priority);
  const statusColor = getStatusColor(assignment.status);
  
  const badgeVariant = {
    green: 'success',
    yellow: 'warning',
    red: 'error',
    blue: 'info',
    gray: 'default',
  }[priorityColor] as 'success' | 'warning' | 'error' | 'info' | 'default';
  
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{job.destination.address}</CardTitle>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Job ID: {job.id}
            </p>
          </div>
          <Badge variant={badgeVariant}>
            {job.priority.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Packages</p>
            <p className="text-2xl font-bold">{job.packages}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Est. Time</p>
            <p className="text-2xl font-bold">{formatDuration(job.estimated_time)}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Difficulty</p>
            <p className="text-2xl font-bold">{(job.difficulty * 100).toFixed(0)}%</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Property</p>
            <p className="text-lg font-semibold capitalize">{job.property_type}</p>
          </div>
        </div>
        
        <div className="mt-4 flex items-center justify-between">
          <Badge variant={statusColor === 'green' ? 'success' : statusColor === 'yellow' ? 'warning' : 'info'}>
            {assignment.status.replace('_', ' ').toUpperCase()}
          </Badge>
          <span className="text-sm font-medium text-blue-600">
            Score: {assignment.score.toFixed(1)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
