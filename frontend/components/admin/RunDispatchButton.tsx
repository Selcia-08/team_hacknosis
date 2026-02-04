/**
 * Run Dispatch Button Component - Primary Action
 */
"use client"

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Loader2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/Dialog';

interface RunDispatchButtonProps {
  onRun: () => Promise<{ success: boolean; assigned: number }>;
}

export function RunDispatchButton({ onRun }: RunDispatchButtonProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [result, setResult] = useState<{ assigned: number } | null>(null);

  const handleRun = async () => {
    setIsRunning(true);
    try {
      const res = await onRun();
      if (res.success) {
        setResult({ assigned: res.assigned });
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      }
    } catch (error) {
      console.error('Failed to run dispatch:', error);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="fixed bottom-8 right-8 z-30"
      >
        <Button
          onClick={handleRun}
          disabled={isRunning}
          size="lg"
          className="h-14 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 px-8 text-lg font-semibold shadow-xl transition-all hover:scale-105 hover:shadow-2xl disabled:opacity-70"
        >
          {isRunning ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Calculating...
            </>
          ) : (
            <>
              <Play className="mr-2 h-5 w-5" />
              Run Fair Dispatch
            </>
          )}
        </Button>

        {!isRunning && (
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-green-500"
          />
        )}
      </motion.div>

      {/* Success Dialog */}
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-950">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <DialogTitle>Dispatch Complete!</DialogTitle>
                <DialogDescription>
                  Routes have been assigned fairly
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="mt-4">
            <div className="rounded-lg bg-green-50 p-4 dark:bg-green-950">
              <p className="text-center text-2xl font-bold text-green-600">
                ✅ {result?.assigned || 0} routes assigned
              </p>
              <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
                All assignments maintain fairness standards
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
