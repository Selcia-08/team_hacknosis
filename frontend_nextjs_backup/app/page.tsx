import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function Home() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl">
          Fair Dispatch System
        </h1>
        <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
          AI-Powered Fair Delivery Route Assignment with Explainable AI
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Driver Dashboard</CardTitle>
            <CardDescription>
              View personal assignments, fairness scores, and workload comparison
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/driver/driver-1">
              <Button variant="primary" className="w-full">
                View Driver Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Admin Dashboard</CardTitle>
            <CardDescription>
              Interactive operations dashboard with real-time fairness metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/admin">
              <Button variant="primary" className="w-full">
                Open Admin Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Team Dashboard</CardTitle>
            <CardDescription>
              Monitor team-wide fairness metrics and workload distribution
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/team">
              <Button variant="primary" className="w-full">
                View Team Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Assignment Calculator</CardTitle>
            <CardDescription>
              Calculate optimal assignments for jobs and drivers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/assignments/calculate">
              <Button variant="primary" className="w-full">
                Open Calculator
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Analytics</CardTitle>
            <CardDescription>
              Deep insights and historical performance analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/analytics">
              <Button variant="primary" className="w-full">
                View Analytics
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Monitoring</CardTitle>
            <CardDescription>
              Track system health and performance metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/monitoring">
              <Button variant="primary" className="w-full">
                View Monitoring
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Documentation</CardTitle>
            <CardDescription>
              Learn about the Fair Dispatch System and its features
            </CardDescription>
          </CardHeader>
          <CardContent>
            <a href="https://github.com/hariharan1610T/fair-dispatch" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="w-full">
                View Documentation
              </Button>
            </a>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-blue-50 dark:bg-blue-950">
        <CardHeader>
          <CardTitle>Key Features</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 md:grid-cols-2">
            <li className="flex items-start">
              <span className="mr-2">✅</span>
              <span>Multi-Factor Scoring with 8 factors</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">✅</span>
              <span>Fairness Tracking (Gini coefficient &lt; 0.3)</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">✅</span>
              <span>Explainable AI for transparency</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">✅</span>
              <span>Burnout Prevention & Recovery Mode</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">✅</span>
              <span>Real-time Dashboard Updates</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">✅</span>
              <span>Assignment Contest System</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

