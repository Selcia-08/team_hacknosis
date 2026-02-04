/**
 * Assignment Calculator Page
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useState } from 'react';

export default function AssignmentCalculator() {
  const [calculating, setCalculating] = useState(false);
  
  const handleCalculate = () => {
    setCalculating(true);
    setTimeout(() => setCalculating(false), 2000);
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Assignment Calculator
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Calculate optimal assignments for jobs and drivers
        </p>
      </div>
      
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Jobs */}
        <Card>
          <CardHeader>
            <CardTitle>Pending Jobs</CardTitle>
            <CardDescription>
              Select jobs to assign
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {['Job #1234', 'Job #1235', 'Job #1236'].map((job) => (
                <label 
                  key={job}
                  className="flex items-center space-x-3 rounded-lg border border-gray-200 p-3 cursor-pointer hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                >
                  <input type="checkbox" className="h-4 w-4" defaultChecked />
                  <div className="flex-1">
                    <p className="font-medium">{job}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      15 packages • High priority
                    </p>
                  </div>
                  <Badge variant="error">HIGH</Badge>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>
        
        {/* Available Drivers */}
        <Card>
          <CardHeader>
            <CardTitle>Available Drivers</CardTitle>
            <CardDescription>
              Drivers ready for assignment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {['John Smith', 'Sarah Johnson', 'Mike Davis'].map((driver) => (
                <div 
                  key={driver}
                  className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                >
                  <div>
                    <p className="font-medium">{driver}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      8 deliveries today
                    </p>
                  </div>
                  <Badge variant="success">AVAILABLE</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Algorithm Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Algorithm Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-2">
                Optimization Method
              </label>
              <select className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-900">
                <option>Greedy Algorithm</option>
                <option>Hungarian Algorithm</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">
                Fairness Strategy
              </label>
              <select className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-900">
                <option>Balanced Distribution</option>
                <option>Recovery Mode Priority</option>
                <option>Catch-up Mode Priority</option>
              </select>
            </div>
          </div>
          
          <div className="mt-6">
            <Button 
              variant="primary" 
              className="w-full"
              onClick={handleCalculate}
              disabled={calculating}
            >
              {calculating ? 'Calculating...' : 'Calculate Optimal Assignments'}
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Results Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Assignment Preview</CardTitle>
          <CardDescription>
            Calculated assignments will appear here
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <p className="text-lg">Click "Calculate Optimal Assignments" to generate results</p>
            <p className="text-sm mt-2">Results will show assignment scores and fairness impact</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
