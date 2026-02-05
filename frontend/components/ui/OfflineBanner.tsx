/**
 * Offline Mode Banner Component
 * Shows when the app is operating in offline mode
 */

'use client';

import { AlertCircle } from 'lucide-react';

interface OfflineBannerProps {
  show?: boolean;
  message?: string;
}

export function OfflineBanner({ 
  show = true, 
  message = 'Operating in offline mode with sample data. Data will sync when connection is restored.' 
}: OfflineBannerProps) {
  if (!show) return null;

  return (
    <div className="w-full bg-amber-50 border-l-4 border-amber-400 p-4 dark:bg-amber-900/20 dark:border-amber-700">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-semibold text-amber-800 dark:text-amber-300">Offline Mode</h3>
          <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}
