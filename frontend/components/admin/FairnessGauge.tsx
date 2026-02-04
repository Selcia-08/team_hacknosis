/**
 * Fairness Gauge Component - Team Performance Overview
 * Shows team-level fairness score with visual gauge
 */
"use client"

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { TrendingUp, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

interface FairnessGaugeProps {
  score: number; // 0-100
  giniCoefficient: number;
  status: 'fair' | 'needs_review' | 'unfair';
  description: string;
}

export function FairnessGauge({ score, giniCoefficient, status, description }: FairnessGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 100);
    return () => clearTimeout(timer);
  }, [score]);

  const getColor = () => {
    if (score >= 85) return '#10B981'; // Green - Excellent
    if (score >= 70) return '#F59E0B'; // Yellow - Needs Review
    return '#EF4444'; // Red - Unfair
  };

  const getStatusConfig = () => {
    if (score >= 85) {
      return { 
        emoji: '✓', 
        label: 'EXCELLENT', 
        color: 'text-green-600',
        bgColor: 'bg-green-100',
        Icon: CheckCircle,
        message: "Your team is operating at peak fairness and balance"
      };
    }
    if (score >= 70) {
      return { 
        emoji: '⚠', 
        label: 'NEEDS REVIEW', 
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-100',
        Icon: AlertTriangle,
        message: "Some workload imbalances detected in team distribution"
      };
    }
    return { 
      emoji: '✗', 
      label: 'ACTION REQUIRED', 
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      Icon: XCircle,
      message: "Significant workload imbalance detected. Team rebalancing required."
    };
  };

  const statusConfig = getStatusConfig();
  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  // Calculate standard deviation (placeholder - should be calculated from actual data)
  // TODO: Replace with actual standard deviation calculation from driver workload data
  const standardDeviation = (giniCoefficient * 10).toFixed(1);

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 p-8 text-white shadow-xl">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
          backgroundSize: '32px 32px'
        }}></div>
      </div>

      {/* Content */}
      <div className="relative">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold tracking-wide">TEAM PERFORMANCE OVERVIEW</h2>
        </div>

        <div className="flex flex-col items-center justify-center gap-8 md:flex-row md:gap-12">
          {/* Circular Gauge - Team Score */}
          <div className="relative h-52 w-52 flex-shrink-0">
            <svg className="h-full w-full -rotate-90 transform">
              {/* Background Circle */}
              <circle
                cx="104"
                cy="104"
                r="90"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="20"
                fill="none"
              />
              {/* Progress Circle */}
              <motion.circle
                cx="104"
                cy="104"
                r="90"
                stroke={getColor()}
                strokeWidth="20"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
              />
            </svg>

            {/* Center Content - Team Score */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="text-center"
              >
                <div className="text-xs font-medium text-white/70 mb-1">Team Score</div>
                <div className="text-5xl font-bold" style={{ color: getColor() }}>
                  {animatedScore}
                </div>
                <div className="mt-1 text-sm font-medium text-white/80">
                  / 100
                </div>
              </motion.div>
            </div>
          </div>

          {/* Status Information - Team Fairness */}
          <div className="flex-1 space-y-4 text-center md:text-left">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              <div className="mb-2 text-sm font-medium uppercase tracking-wider text-white/70">
                Team Fairness Score
              </div>
              <div className="mb-4 flex items-center justify-center gap-3 md:justify-start">
                <div className="text-3xl font-bold">
                  {animatedScore}/100
                </div>
                <div 
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-lg font-bold"
                  style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}
                >
                  <statusConfig.Icon className="h-5 w-5" />
                  <span>{statusConfig.label}</span>
                </div>
              </div>

              <p className="mb-4 text-base leading-relaxed text-white/90">
                {statusConfig.message}
              </p>

              <div className="mb-6 space-y-2">
                <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur-sm">
                  <span className="text-white/70">Gini Coefficient:</span>
                  <span className="font-mono font-bold">{giniCoefficient.toFixed(2)}</span>
                  <span className="text-white/70">| Standard Deviation:</span>
                  <span className="font-mono font-bold">{standardDeviation}</span>
                </div>
              </div>

              <Link href="/team">
                <Button
                  variant="outline"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:border-white/50 backdrop-blur-sm"
                >
                  <TrendingUp className="mr-2 h-4 w-4" />
                  View Detailed Team Analytics
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
