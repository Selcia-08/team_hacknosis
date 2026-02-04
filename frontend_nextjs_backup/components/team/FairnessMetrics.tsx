/**
 * Fairness Metrics Header Component
 */

'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface FairnessMetricsProps {
  giniCoefficient: number;
  stdDeviation: number;
  coefficientOfVariation: number;
  maxMinRatio: number;
  overallScore: number;
}

export function FairnessMetrics({
  giniCoefficient,
  stdDeviation,
  coefficientOfVariation,
  maxMinRatio,
  overallScore,
}: FairnessMetricsProps) {
  const getGiniStatus = (gini: number) => {
    if (gini < 0.3) return { label: 'Excellent', variant: 'success' as const };
    if (gini < 0.5) return { label: 'Good', variant: 'warning' as const };
    return { label: 'Needs Improvement', variant: 'error' as const };
  };
  
  const giniStatus = getGiniStatus(giniCoefficient);
  
  return (
    <div className="grid gap-4 md:grid-cols-5">
      <Card className="border-2 border-blue-500">
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Gini Coefficient
            </p>
            <p className="mt-2 text-4xl font-bold text-blue-600">{giniCoefficient.toFixed(3)}</p>
            <Badge variant={giniStatus.variant} className="mt-2">
              {giniStatus.label}
            </Badge>
            <p className="mt-2 text-xs text-gray-500">Target: &lt; 0.300</p>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Std Deviation
            </p>
            <p className="mt-2 text-4xl font-bold text-gray-900 dark:text-white">
              {stdDeviation.toFixed(2)}
            </p>
            <p className="mt-2 text-xs text-gray-500">Deliveries</p>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Coeff. of Variation
            </p>
            <p className="mt-2 text-4xl font-bold text-gray-900 dark:text-white">
              {coefficientOfVariation.toFixed(2)}
            </p>
            <p className="mt-2 text-xs text-gray-500">Ratio</p>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Max/Min Ratio
            </p>
            <p className="mt-2 text-4xl font-bold text-gray-900 dark:text-white">
              {maxMinRatio.toFixed(2)}
            </p>
            <p className="mt-2 text-xs text-gray-500">Times</p>
          </div>
        </CardContent>
      </Card>
      
      <Card className="bg-green-50 dark:bg-green-950">
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-sm font-medium text-green-900 dark:text-green-100">
              Overall Score
            </p>
            <p className="mt-2 text-4xl font-bold text-green-700 dark:text-green-300">
              {overallScore}
            </p>
            <p className="mt-2 text-xs text-green-600 dark:text-green-400">/100</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
