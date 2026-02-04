/**
 * Explanation Panel Component
 * Shows detailed explanation for an assignment
 */
'use client'

import { Assignment } from '@/hooks/useCalculateAssignments'

interface ExplanationPanelProps {
  assignment: Assignment
}

export function ExplanationPanel({ assignment }: ExplanationPanelProps) {
  const { explanation, score_breakdown } = assignment

  return (
    <div className="border-t pt-4 space-y-4 dark:border-gray-700">
      {/* Contributing Factors */}
      <div>
        <h4 className="font-semibold text-sm mb-2 dark:text-white">
          Contributing Factors:
        </h4>
        <ul className="space-y-1">
          {explanation.contributing_factors.map((factor, idx) => (
            <li key={idx} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
              <span className="text-green-600 dark:text-green-400">✓</span>
              <span>{factor}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Fairness Context */}
      <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3">
        <h4 className="font-semibold text-sm mb-2 text-purple-900 dark:text-purple-300">
          Fairness Context:
        </h4>
        <p className="text-sm text-purple-800 dark:text-purple-200">
          {explanation.fairness_context}
        </p>
      </div>

      {/* Driver Benefit */}
      <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
        <h4 className="font-semibold text-sm mb-2 text-green-900 dark:text-green-300">
          Driver Benefit:
        </h4>
        <p className="text-sm text-green-800 dark:text-green-200">
          {explanation.driver_benefit}
        </p>
      </div>

      {/* Team Impact */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
        <h4 className="font-semibold text-sm mb-2 text-blue-900 dark:text-blue-300">
          Team Impact:
        </h4>
        <p className="text-sm text-blue-800 dark:text-blue-200">
          {explanation.team_impact}
        </p>
      </div>

      {/* Alternatives Considered */}
      {explanation.alternatives_considered && explanation.alternatives_considered.length > 0 && (
        <div>
          <h4 className="font-semibold text-sm mb-2 dark:text-white">
            Alternatives Considered:
          </h4>
          <div className="space-y-2">
            {explanation.alternatives_considered.map((alt, idx) => (
              <div key={idx} className="bg-gray-50 dark:bg-gray-900 rounded p-3 text-sm">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium dark:text-white">{alt.person_name}</span>
                  <span className="text-gray-600 dark:text-gray-400">
                    Score: {(alt.score * 100).toFixed(0)}%
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-xs">
                  {alt.reason_not_chosen}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Score Breakdown */}
      <div>
        <h4 className="font-semibold text-sm mb-3 dark:text-white">
          Detailed Score Breakdown:
        </h4>
        <div className="space-y-2">
          {Object.entries(score_breakdown).map(([key, value]) => {
            if (key === 'total_score' || key === 'weights') return null
            
            const label = key.replace(/_/g, ' ').replace('score', '').trim()
            const percentage = (value * 100).toFixed(1)
            const barWidth = `${value * 100}%`
            
            return (
              <div key={key}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="capitalize dark:text-gray-400">{label}</span>
                  <span className="font-medium dark:text-white">{percentage}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all"
                    style={{ width: barWidth }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
