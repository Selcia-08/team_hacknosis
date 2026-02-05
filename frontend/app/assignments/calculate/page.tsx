'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { JobSelector } from '@/components/calculator/JobSelector';
import { DriverSelector } from '@/components/calculator/DriverSelector';
import { WeightSliders, DEFAULT_WEIGHTS } from '@/components/calculator/WeightSliders';
import { AssignmentResults } from '@/components/calculator/AssignmentResults';
import { useCalculateAssignments } from '@/hooks/useCalculateAssignments';
import { useApplyAssignments } from '@/hooks/useApplyAssignments';

export default function AssignmentCalculator() {
  const [selectedJobs, setSelectedJobs] = useState<string[]>([]);
  const [selectedDrivers, setSelectedDrivers] = useState<string[]>([]);
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS);
  const [results, setResults] = useState<any>(null);

  const { mutate: calculate, isPending: isCalculating } = useCalculateAssignments();
  const { mutate: applyAssignments, isPending: isApplying } = useApplyAssignments();

  const handleCalculate = () => {
    if (selectedJobs.length === 0 || selectedDrivers.length === 0) {
      alert('Please select at least one job and one driver');
      return;
    }

    const total = Object.values(weights).reduce((sum, val) => sum + val, 0);
    if (total !== 100) {
      alert('Weights must total 100%');
      return;
    }

    // Convert weights from percentages to decimals
    const weightsDecimal: Record<string, number> = {};
    Object.entries(weights).forEach(([key, value]) => {
      weightsDecimal[key] = value / 100;
    });

    calculate({
      job_ids: selectedJobs,
      driver_ids: selectedDrivers,
      weights: weightsDecimal,
      optimization_method: 'greedy',
      include_weather: true,
    }, {
      onSuccess: (data) => {
        setResults(data);
      },
      onError: (error) => {
        alert(`Calculation failed: ${error.message}`);
      }
    });
  };

  const handleApplyOne = (jobId: string, driverId: string) => {
    applyAssignments({
      assignments: [{ job_id: jobId, driver_id: driverId }]
    }, {
      onSuccess: (data) => {
        alert(data.message);
      },
      onError: (error) => {
        alert(`Failed to apply assignment: ${error.message}`);
      }
    });
  };

  const handleApplyAll = () => {
    if (!results || !results.assignments) return;

    const assignments = results.assignments.map((a: any) => ({
      job_id: a.job_id,
      driver_id: a.person_id
    }));

    applyAssignments({
      assignments
    }, {
      onSuccess: (data) => {
        alert(data.message);
        // Reset after successful application
        setResults(null);
        setSelectedJobs([]);
        setSelectedDrivers([]);
      },
      onError: (error) => {
        alert(`Failed to apply assignments: ${error.message}`);
      }
    });
  };

  const handleReset = () => {
    setSelectedJobs([]);
    setSelectedDrivers([]);
    setWeights(DEFAULT_WEIGHTS);
    setResults(null);
  };

  return (
    <div className="space-y-6">
      <OfflineBanner />
      
      <div className="p-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold dark:text-white">Assignment Calculator</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Configure and calculate optimal job assignments
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleReset}>
              Reset All
            </Button>
          </div>
        </div>

      {/* Step 1: Select Jobs */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold dark:text-white">Step 1: Select Jobs</h2>
        <Card>
          <CardContent className="pt-6">
            <JobSelector 
              selectedJobs={selectedJobs}
              onSelectionChange={setSelectedJobs}
            />
          </CardContent>
        </Card>
      </section>

      {/* Step 2: Select Drivers */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold dark:text-white">Step 2: Select Available Drivers</h2>
        <Card>
          <CardContent className="pt-6">
            <DriverSelector 
              selectedDrivers={selectedDrivers}
              onSelectionChange={setSelectedDrivers}
            />
          </CardContent>
        </Card>
      </section>

      {/* Step 3: Configure Algorithm */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold dark:text-white">Step 3: Configure Algorithm</h2>
        <Card>
          <CardContent className="pt-6">
            <WeightSliders weights={weights} onChange={setWeights} />
          </CardContent>
        </Card>
      </section>

      {/* Step 4: Calculate */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold dark:text-white">Step 4: Calculate Assignments</h2>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <Button
                size="lg"
                className="px-12"
                onClick={handleCalculate}
                disabled={isCalculating || selectedJobs.length === 0 || selectedDrivers.length === 0}
              >
                {isCalculating ? '🔄 Calculating...' : '🚀 Calculate Optimal Assignments'}
              </Button>
              
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Jobs: {selectedJobs.length} selected | Drivers: {selectedDrivers.length} selected
              </div>
              
              {selectedJobs.length > 0 && selectedDrivers.length > 0 && (
                <div className="text-xs text-gray-500 dark:text-gray-500">
                  Estimated calculation time: &lt; 1 second
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Results */}
      {results && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold dark:text-white">Results</h2>
          <AssignmentResults 
            results={results}
            onApply={handleApplyOne}
            onApplyAll={handleApplyAll}
            isApplying={isApplying}
          />
        </section>
      )}
    </div>
    </div>
  );
}
