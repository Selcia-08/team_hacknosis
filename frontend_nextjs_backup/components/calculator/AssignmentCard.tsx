/**
 * Assignment Card Component
 * Displays a single assignment with details
 */
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Assignment } from '@/hooks/useCalculateAssignments'
import { ExplanationPanel } from './ExplanationPanel'

interface AssignmentCardProps {
  assignment: Assignment
  index: number
  onApply?: () => void
}

export function AssignmentCard({ assignment, index, onApply }: AssignmentCardProps) {
  const [showDetails, setShowDetails] = useState(false)

  const { score, score_breakdown, explanation } = assignment
  const scorePercentage = (score * 100).toFixed(0)

  // Get score color
  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600 dark:text-green-400'
    if (score >= 0.6) return 'text-blue-600 dark:text-blue-400'
    if (score >= 0.4) return 'text-yellow-600 dark:text-yellow-400'
    return 'text-red-600 dark:text-red-400'
  }

  return (
    <div className="border rounded-lg p-6 space-y-4 dark:border-gray-700 bg-white dark:bg-gray-800">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-bold text-gray-400 dark:text-gray-600">
            #{index}
          </span>
          <div>
            <div className="font-semibold text-lg dark:text-white">
              Job → Driver Assignment
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Job ID: {assignment.job_id.substring(0, 8)} → Driver ID: {assignment.person_id.substring(0, 8)}
            </div>
          </div>
        </div>
        
        <div className="text-right">
          <div className={`text-3xl font-bold ${getScoreColor(score)}`}>
            {scorePercentage}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Match Score</div>
        </div>
      </div>

      {/* Explanation */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <span className="text-blue-600 dark:text-blue-400 text-lg">💬</span>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
              Why this assignment?
            </p>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {explanation.primary_reason}
            </p>
          </div>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(score_breakdown).map(([key, value]) => {
          if (key === 'total_score' || key === 'weights') return null
          
          const label = key.replace(/_/g, ' ').replace('score', '').trim()
          const percentage = (value * 100).toFixed(0)
          
          return (
            <div key={key} className="bg-gray-50 dark:bg-gray-900 rounded p-2">
              <div className="text-xs text-gray-600 dark:text-gray-400 capitalize">
                {label}
              </div>
              <div className="text-lg font-semibold dark:text-white">
                {percentage}%
              </div>
            </div>
          )
        })}
      </div>

      {/* Actions */}
      <div className="flex gap-2 justify-end pt-2 border-t dark:border-gray-700">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowDetails(!showDetails)}
        >
          {showDetails ? 'Hide' : 'View'} Details
        </Button>
        {onApply && (
          <Button variant="primary" size="sm" onClick={onApply}>
            Apply Assignment
          </Button>
        )}
      </div>

      {/* Detailed Explanation Panel */}
      {showDetails && (
        <ExplanationPanel assignment={assignment} />
      )}
    </div>
  )
}
