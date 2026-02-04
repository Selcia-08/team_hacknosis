/**
 * Explanation Panel Component - Natural language explanation display
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { AssignmentExplanation } from '@/types/assignment';

interface ExplanationPanelProps {
  explanation: AssignmentExplanation;
}

export function ExplanationPanel({ explanation }: ExplanationPanelProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Why Did I Get This Assignment?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Primary Reason */}
        <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-950">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-blue-900 dark:text-blue-100">
            Primary Reason
          </h4>
          <p className="mt-2 text-lg font-bold text-blue-900 dark:text-blue-100">
            {explanation.primary_reason}
          </p>
        </div>
        
        {/* Contributing Factors */}
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-300">
            Contributing Factors
          </h4>
          <ul className="mt-2 space-y-2">
            {explanation.contributing_factors.map((factor, index) => (
              <li key={index} className="flex items-start">
                <span className="mr-2 mt-1 text-green-600">✓</span>
                <span className="text-gray-700 dark:text-gray-300">{factor}</span>
              </li>
            ))}
          </ul>
        </div>
        
        {/* Fairness Context */}
        <div className="rounded-lg bg-green-50 p-4 dark:bg-green-950">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-green-900 dark:text-green-100">
            Fairness Context
          </h4>
          <p className="mt-2 text-green-900 dark:text-green-100">
            {explanation.fairness_context}
          </p>
        </div>
        
        {/* Driver Benefit */}
        <div className="rounded-lg border-2 border-yellow-300 bg-yellow-50 p-4 dark:border-yellow-700 dark:bg-yellow-950">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-yellow-900 dark:text-yellow-100">
            How This Benefits You
          </h4>
          <p className="mt-2 text-yellow-900 dark:text-yellow-100">
            {explanation.driver_benefit}
          </p>
        </div>
        
        {/* Alternatives Considered */}
        {explanation.alternatives_considered && explanation.alternatives_considered.length > 0 && (
          <details className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <summary className="cursor-pointer font-semibold text-gray-700 dark:text-gray-300">
              View Alternatives Considered ({explanation.alternatives_considered.length})
            </summary>
            <div className="mt-4 space-y-2">
              {explanation.alternatives_considered.map((alt, index) => (
                <div key={index} className="rounded border border-gray-200 p-3 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{alt.driver_name}</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Score: {alt.score.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    {alt.reason_not_selected}
                  </p>
                </div>
              ))}
            </div>
          </details>
        )}
      </CardContent>
    </Card>
  );
}
