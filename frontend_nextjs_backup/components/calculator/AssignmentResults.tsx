/**
 * Assignment Results Component
 * Displays calculated assignment results
 */
'use client'

import { Button } from '@/components/ui/Button'
import { AssignmentCard } from './AssignmentCard'
import { CalculateAssignmentsResponse } from '@/hooks/useCalculateAssignments'

interface AssignmentResultsProps {
  results: CalculateAssignmentsResponse
  onApply: (jobId: string, driverId: string) => void
  onApplyAll: () => void
  isApplying?: boolean
}

export function AssignmentResults({ 
  results, 
  onApply, 
  onApplyAll,
  isApplying = false 
}: AssignmentResultsProps) {
  const { assignments, fairness_summary, computation_time_ms } = results

  if (!assignments || assignments.length === 0) {
    return (
      <div className="border rounded-lg p-8 text-center dark:border-gray-700">
        <p className="text-gray-500 dark:text-gray-400">No assignments calculated</p>
      </div>
    )
  }

  const fairnessScore = fairness_summary?.fairness_score || 0
  const giniCoeff = fairness_summary?.gini_coefficient || 0
  const totalAssigned = fairness_summary?.total_assigned || assignments.length
  const totalUnassigned = fairness_summary?.total_unassigned || 0

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="border rounded-lg p-6 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold dark:text-white">Assignment Results</h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Calculated in {computation_time_ms.toFixed(0)}ms
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              ✅ {totalAssigned}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Jobs Assigned</div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {totalUnassigned}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Unassigned</div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {fairnessScore}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Fairness Score</div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {giniCoeff.toFixed(2)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Gini Coefficient</div>
          </div>
        </div>

        {giniCoeff < 0.3 && (
          <div className="mt-4 bg-green-100 border border-green-300 rounded-lg p-3 text-sm text-green-800 dark:bg-green-900/20 dark:border-green-700 dark:text-green-300">
            ✅ Excellent fairness! Gini coefficient is below 0.3
          </div>
        )}
      </div>

      {/* Assignment Cards */}
      <div className="space-y-4">
        {assignments.map((assignment, index) => (
          <AssignmentCard
            key={`${assignment.job_id}-${assignment.person_id}`}
            assignment={assignment}
            index={index + 1}
            onApply={() => onApply(assignment.job_id, assignment.person_id)}
          />
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-end">
        <Button
          variant="primary"
          size="lg"
          onClick={onApplyAll}
          disabled={isApplying}
        >
          {isApplying ? 'Applying...' : `Apply All ${assignments.length} Assignments`}
        </Button>
      </div>
    </div>
  )
}
