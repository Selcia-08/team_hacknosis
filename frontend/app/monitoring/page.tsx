/**
 * System Monitoring Page
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function MonitoringDashboard() {
  const services = [
    { name: 'API Server', status: 'up', latency: 45 },
    { name: 'Database', status: 'up', latency: 12 },
    { name: 'Redis Cache', status: 'up', latency: 3 },
    { name: 'Weather API', status: 'up', latency: 156 },
  ];
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          System Monitoring
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Track system health and performance metrics
        </p>
      </div>
      
      {/* Service Health */}
      <Card>
        <CardHeader>
          <CardTitle>Service Health</CardTitle>
          <CardDescription>
            Status of all system services
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {services.map((service) => (
              <div 
                key={service.name}
                className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700"
              >
                <div>
                  <h4 className="font-medium">{service.name}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Latency: {service.latency}ms
                  </p>
                </div>
                <Badge variant={service.status === 'up' ? 'success' : 'error'}>
                  {service.status.toUpperCase()}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      {/* Performance Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">API Response</p>
              <p className="text-3xl font-bold">245ms</p>
              <p className="text-xs text-green-600 mt-1">↓ 12% from yesterday</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Cache Hit Rate</p>
              <p className="text-3xl font-bold text-green-600">94%</p>
              <p className="text-xs text-green-600 mt-1">↑ 3% from yesterday</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Error Rate</p>
              <p className="text-3xl font-bold text-green-600">0.2%</p>
              <p className="text-xs text-green-600 mt-1">↓ 0.1% from yesterday</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">Requests/min</p>
              <p className="text-3xl font-bold">42</p>
              <p className="text-xs text-gray-500 mt-1">Average</p>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* System Resources */}
      <Card>
        <CardHeader>
          <CardTitle>System Resources</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">CPU Usage</span>
                <span className="text-sm text-gray-600 dark:text-gray-400">35%</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700">
                <div className="h-2 bg-blue-600 rounded-full" style={{ width: '35%' }} />
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">Memory Usage</span>
                <span className="text-sm text-gray-600 dark:text-gray-400">62%</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700">
                <div className="h-2 bg-green-600 rounded-full" style={{ width: '62%' }} />
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">Disk Usage</span>
                <span className="text-sm text-gray-600 dark:text-gray-400">45%</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700">
                <div className="h-2 bg-yellow-600 rounded-full" style={{ width: '45%' }} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[
              { time: '2 minutes ago', event: 'Assignment calculation completed', status: 'success' },
              { time: '5 minutes ago', event: 'Database backup completed', status: 'success' },
              { time: '12 minutes ago', event: 'Cache cleared', status: 'info' },
              { time: '1 hour ago', event: 'System health check', status: 'success' },
            ].map((activity, i) => (
              <div 
                key={i}
                className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700"
              >
                <div>
                  <p className="font-medium">{activity.event}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{activity.time}</p>
                </div>
                <Badge variant={activity.status === 'success' ? 'success' : 'info'}>
                  {activity.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
