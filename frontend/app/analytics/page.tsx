/**
 * Analytics Dashboard Page
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function AnalyticsDashboard() {
  // Mock performance data
  const performanceData = [
    { date: 'Mon', avgScore: 85, completionRate: 95, fairness: 0.25 },
    { date: 'Tue', avgScore: 87, completionRate: 97, fairness: 0.23 },
    { date: 'Wed', avgScore: 84, completionRate: 94, fairness: 0.26 },
    { date: 'Thu', avgScore: 88, completionRate: 98, fairness: 0.22 },
    { date: 'Fri', avgScore: 86, completionRate: 96, fairness: 0.24 },
  ];
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Analytics Dashboard
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Deep insights and historical performance analysis
        </p>
      </div>
      
      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Trends</CardTitle>
          <CardDescription>
            Average assignment scores and completion rates over time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="avgScore" stroke="#3b82f6" name="Avg Score" />
              <Line type="monotone" dataKey="completionRate" stroke="#10b981" name="Completion %" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      
      {/* Fairness Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Fairness Trends</CardTitle>
          <CardDescription>
            Gini coefficient tracking over time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 0.5]} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="fairness" stroke="#f59e0b" name="Gini Coefficient" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      
      {/* Key Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Response Time</p>
              <p className="text-3xl font-bold">245ms</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Assignments</p>
              <p className="text-3xl font-bold">1,247</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Success Rate</p>
              <p className="text-3xl font-bold text-green-600">96.5%</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Contested</p>
              <p className="text-3xl font-bold">12</p>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Algorithm Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Algorithm Factor Influence</CardTitle>
          <CardDescription>
            Which factors have the most impact on assignments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { factor: 'Fairness', weight: 20, influence: 92 },
              { factor: 'Burnout Prevention', weight: 15, influence: 85 },
              { factor: 'Capacity Match', weight: 15, influence: 88 },
              { factor: 'Distance Optimization', weight: 15, influence: 78 },
              { factor: 'Experience Level', weight: 10, influence: 72 },
            ].map((item) => (
              <div key={item.factor}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{item.factor}</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Weight: {item.weight}% | Influence: {item.influence}%
                  </span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700">
                  <div 
                    className="h-2 bg-blue-600 rounded-full"
                    style={{ width: `${item.influence}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
