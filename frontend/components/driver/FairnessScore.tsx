/**
 * Fairness Score Component - Display driver's fairness score with visual indicator
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { getFairnessColor } from '@/utils/helpers';

interface FairnessScoreProps {
  score: number;
  status: string;
  deviation: number;
  trend?: 'up' | 'down' | 'stable';
}

export function FairnessScore({ score, status, deviation, trend = 'stable' }: FairnessScoreProps) {
  const color = getFairnessColor(score);
  const colorClasses: Record<string, string> = {
    green: 'text-green-600 bg-green-100 dark:bg-green-900',
    yellow: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900',
    red: 'text-red-600 bg-red-100 dark:bg-red-900',
  };
  
  const statusVariant = status === 'balanced' ? 'success' : status === 'overworked' ? 'error' : 'warning';
  
  const trendIcons: Record<string, string> = {
    up: '↑',
    down: '↓',
    stable: '→',
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal Fairness Score</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-baseline">
              <span className={`text-6xl font-bold ${colorClasses[color]}`}>
                {score}
              </span>
              <span className="ml-2 text-2xl text-gray-500">/100</span>
              <span className="ml-2 text-2xl">{trendIcons[trend]}</span>
            </div>
            <div className="mt-4 space-y-2">
              <Badge variant={statusVariant} className="text-sm">
                {status.toUpperCase()}
              </Badge>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {deviation > 0 ? '+' : ''}{deviation.toFixed(1)}% from team average
              </p>
            </div>
          </div>
          <div className={`h-32 w-32 rounded-full flex items-center justify-center ${colorClasses[color]}`}>
            <svg className="h-full w-full" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                opacity="0.2"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeDasharray={`${(score / 100) * 283} 283`}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
              />
            </svg>
          </div>
        </div>
        
        <div className="mt-6 grid grid-cols-3 gap-4 text-center">
          <div className="rounded-lg bg-gray-100 p-3 dark:bg-gray-800">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {score >= 80 ? '😊' : score >= 60 ? '😐' : '😟'}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Mood</div>
          </div>
          <div className="rounded-lg bg-gray-100 p-3 dark:bg-gray-800">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {score >= 80 ? 'A' : score >= 70 ? 'B' : score >= 60 ? 'C' : 'D'}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Grade</div>
          </div>
          <div className="rounded-lg bg-gray-100 p-3 dark:bg-gray-800">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {score >= 80 ? '🏆' : score >= 60 ? '📈' : '⚠️'}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Status</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
