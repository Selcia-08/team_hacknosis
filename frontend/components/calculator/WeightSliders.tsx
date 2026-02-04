/**
 * Weight Sliders Component
 * Allows configuring algorithm weights
 */
'use client'

import { useState, useEffect } from 'react'
import { Slider } from '@/components/ui/Slider'
import { Button } from '@/components/ui/Button'

const DEFAULT_WEIGHTS = {
  capacity: 15,
  distance: 15,
  experience: 10,
  workload_fairness: 20,
  burnout: 15,
  efficiency: 10,
  weather_adaptation: 8,
  property_type_fit: 7
}

const WEIGHT_LABELS: Record<string, string> = {
  capacity: 'Capacity',
  distance: 'Distance',
  experience: 'Experience',
  workload_fairness: 'Fairness',
  burnout: 'Burnout Prevention',
  efficiency: 'Efficiency',
  weather_adaptation: 'Weather Adaptation',
  property_type_fit: 'Property Type Fit'
}

interface WeightSlidersProps {
  weights: typeof DEFAULT_WEIGHTS
  onChange: (weights: typeof DEFAULT_WEIGHTS) => void
}

export function WeightSliders({ weights, onChange }: WeightSlidersProps) {
  const [localWeights, setLocalWeights] = useState(weights)

  useEffect(() => {
    setLocalWeights(weights)
  }, [weights])

  const total = Object.values(localWeights).reduce((sum, val) => sum + val, 0)

  const handleWeightChange = (key: string, value: number) => {
    const newWeights = { ...localWeights, [key]: value }
    setLocalWeights(newWeights)
    onChange(newWeights)
  }

  const handleReset = () => {
    setLocalWeights(DEFAULT_WEIGHTS)
    onChange(DEFAULT_WEIGHTS)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold dark:text-white">Algorithm Weights</h3>
        <div className="flex items-center gap-4">
          <span className={`text-sm font-medium ${total !== 100 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
            Total: {total}%
          </span>
          <Button variant="outline" size="sm" onClick={handleReset}>
            Reset to Defaults
          </Button>
        </div>
      </div>

      {total !== 100 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-700 dark:text-yellow-300">
          ⚠️ Weights must total 100%. Current total: {total}%
        </div>
      )}

      <div className="space-y-4">
        {Object.entries(localWeights).map(([key, value]) => (
          <div key={key} className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium dark:text-white">
                {WEIGHT_LABELS[key] || key}
              </label>
              <span className="text-sm text-gray-600 dark:text-gray-400">{value}%</span>
            </div>
            
            <Slider
              value={[value]}
              onValueChange={([newValue]) => handleWeightChange(key, newValue)}
              min={0}
              max={50}
              step={1}
              className="w-full"
            />
          </div>
        ))}
      </div>

      <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
        <p><strong>Tip:</strong> Adjust weights to prioritize different factors:</p>
        <ul className="list-disc list-inside space-y-0.5 ml-2">
          <li><strong>Fairness:</strong> Higher for balanced workload distribution</li>
          <li><strong>Burnout:</strong> Higher to protect overworked drivers</li>
          <li><strong>Distance:</strong> Higher for fuel efficiency</li>
          <li><strong>Experience:</strong> Higher to match skill with difficulty</li>
        </ul>
      </div>
    </div>
  )
}

export { DEFAULT_WEIGHTS }
