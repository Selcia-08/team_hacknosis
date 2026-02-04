/**
 * What-If Simulation Panel Component
 */
"use client"

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Sun, Cloud, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { Switch } from '@/components/ui/Switch';
import { SimulationParams, SimulationResult } from '@/types/admin';

interface SimulationPanelProps {
  onRunSimulation: (params: SimulationParams) => Promise<SimulationResult>;
}

export function SimulationPanel({ onRunSimulation }: SimulationPanelProps) {
  const [params, setParams] = useState<SimulationParams>({
    order_volume: 100,
    bad_weather: false,
    absent_drivers: [],
    policy_strictness: 'moderate',
    traffic_level: 50,
    peak_hours: false,
  });

  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const handleRunSimulation = async () => {
    setIsRunning(true);
    try {
      const res = await onRunSimulation(params);
      setResult(res);
    } catch (error) {
      console.error('Simulation failed:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const volumeChange = params.order_volume - 100;
  const volumeText = volumeChange > 0 
    ? `+${volumeChange}% more orders` 
    : volumeChange < 0 
    ? `${volumeChange}% fewer orders` 
    : 'Normal volume';

  return (
    <Card>
      <CardHeader>
        <CardTitle>What-If Simulation</CardTitle>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Test scenarios before applying changes
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Order Volume Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Order Volume</label>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {params.order_volume}%
            </span>
          </div>
          <Slider
            value={[params.order_volume]}
            onValueChange={([value]) => setParams({ ...params, order_volume: value })}
            min={50}
            max={200}
            step={10}
          />
          <p className="text-xs text-gray-500">{volumeText}</p>
        </div>

        {/* Weather Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {params.bad_weather ? (
              <Cloud className="h-5 w-5 text-gray-600" />
            ) : (
              <Sun className="h-5 w-5 text-yellow-500" />
            )}
            <label className="text-sm font-medium">Bad Weather Conditions</label>
          </div>
          <Switch
            checked={params.bad_weather}
            onCheckedChange={(checked) => setParams({ ...params, bad_weather: checked })}
          />
        </div>
        {params.bad_weather && (
          <p className="text-xs text-orange-600 dark:text-orange-400">
            ⚠️ Routes ~15% less efficient in bad weather
          </p>
        )}

        {/* Traffic Level Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Traffic Level</label>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {params.traffic_level}%
            </span>
          </div>
          <Slider
            value={[params.traffic_level]}
            onValueChange={([value]) => setParams({ ...params, traffic_level: value })}
            min={0}
            max={100}
            step={5}
          />
        </div>

        {/* Peak Hours Toggle */}
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Peak Hours Mode</label>
          <Switch
            checked={params.peak_hours}
            onCheckedChange={(checked) => setParams({ ...params, peak_hours: checked })}
          />
        </div>

        {/* Policy Strictness Dropdown */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Policy Strictness</label>
          <select
            value={params.policy_strictness}
            onChange={(e) => setParams({ ...params, policy_strictness: e.target.value as any })}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900"
          >
            <option value="flexible">Flexible</option>
            <option value="moderate">Moderate</option>
            <option value="strict">Strict</option>
          </select>
        </div>

        {/* Run Simulation Button */}
        <Button
          onClick={handleRunSimulation}
          disabled={isRunning}
          className="w-full"
        >
          {isRunning ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              >
                <Play className="mr-2 h-4 w-4" />
              </motion.div>
              Running Simulation...
            </>
          ) : (
            <>
              <Play className="mr-2 h-4 w-4" />
              Run Simulation
            </>
          )}
        </Button>

        {/* Simulation Results */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900"
          >
            <h4 className="font-semibold">Simulation Results</h4>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Fairness Score</span>
                <span className="font-medium">
                  {result.previous_fairness_score}% → {result.new_fairness_score}%
                  {result.new_fairness_score > result.previous_fairness_score ? (
                    <span className="ml-1 text-green-600">↑</span>
                  ) : (
                    <span className="ml-1 text-red-600">↓</span>
                  )}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Drivers at Risk</span>
                <span className="font-medium text-orange-600">
                  {result.drivers_at_risk}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Avg Workload Change</span>
                <span className="font-medium">
                  {result.avg_workload_change > 0 ? '+' : ''}
                  {result.avg_workload_change}%
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Routes Need Reassignment</span>
                <span className="font-medium">{result.routes_need_reassignment}</span>
              </div>
            </div>

            <div className="mt-3 border-t border-gray-200 pt-3 dark:border-gray-800">
              <p className="text-xs font-medium text-gray-700 dark:text-gray-300">Impact Summary:</p>
              <ul className="mt-2 space-y-1">
                {result.impact_summary.map((impact, i) => (
                  <li key={i} className="text-xs text-gray-600 dark:text-gray-400">
                    • {impact}
                  </li>
                ))}
              </ul>
            </div>

            <Button variant="outline" className="w-full">
              Apply Changes
            </Button>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
