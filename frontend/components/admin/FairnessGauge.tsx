/**
 * Fairness Gauge Component - Circular Progress Indicator
 */
"use client"

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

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
    if (score >= 81) return '#10B981'; // Green
    if (score >= 61) return '#F59E0B'; // Yellow/Orange
    return '#EF4444'; // Red
  };

  const getStatusConfig = () => {
    switch (status) {
      case 'fair':
        return { emoji: '🟢', label: 'Fair', color: 'text-green-600' };
      case 'needs_review':
        return { emoji: '🟡', label: 'Needs Review', color: 'text-yellow-600' };
      case 'unfair':
        return { emoji: '🔴', label: 'Unfair', color: 'text-red-600' };
    }
  };

  const statusConfig = getStatusConfig();
  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-8">
      {/* Circular Gauge */}
      <div className="relative h-64 w-64">
        <svg className="h-full w-full -rotate-90 transform">
          {/* Background Circle */}
          <circle
            cx="128"
            cy="128"
            r="90"
            stroke="currentColor"
            strokeWidth="20"
            fill="none"
            className="text-gray-200 dark:text-gray-800"
          />
          {/* Progress Circle */}
          <motion.circle
            cx="128"
            cy="128"
            r="90"
            stroke={getColor()}
            strokeWidth="20"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="text-center"
          >
            <div className="text-5xl font-bold" style={{ color: getColor() }}>
              {animatedScore}%
            </div>
            <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Fairness Score
            </div>
          </motion.div>
        </div>
      </div>

      {/* Status Indicator */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.5 }}
        className="mt-6 text-center"
      >
        <div className={`text-2xl font-semibold ${statusConfig.color}`}>
          {statusConfig.emoji} {statusConfig.label}
        </div>
        <p className="mt-3 max-w-md text-sm text-gray-600 dark:text-gray-400">
          {description}
        </p>
        <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          Gini Coefficient: {giniCoefficient.toFixed(3)}
        </p>
      </motion.div>
    </div>
  );
}
