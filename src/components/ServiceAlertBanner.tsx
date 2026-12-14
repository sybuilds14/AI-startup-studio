import React from 'react';
import { AlertCircle, KeyRound, RefreshCw, WifiOff } from 'lucide-react';
import { AIClientError } from '../services/aiClient';

interface ServiceAlertBannerProps {
  error: unknown;
  onRetry?: () => void;
}

export const ServiceAlertBanner: React.FC<ServiceAlertBannerProps> = ({ error, onRetry }) => {
  if (!error) return null;

  const isClientErr = error instanceof AIClientError;
  const message = error instanceof Error ? error.message : String(error);
  const isMissingKey = isClientErr && error.isMissingKey;
  const isOffline = isClientErr && error.isOffline;

  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50/80 p-4 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-100"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {isOffline ? (
            <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          ) : isMissingKey ? (
            <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
          )}
          <div className="space-y-1.5">
            <p className="font-semibold">
              {isOffline
                ? 'Offline Mode — AI Generation Unavailable'
                : isMissingKey
                ? 'Gemini API Key Configuration Required'
                : 'AI Generation Issue'}
            </p>
            <p className="text-slate-700 dark:text-slate-300">{message}</p>
            {isMissingKey && (
              <div className="mt-2 rounded-lg border border-red-200 bg-white/90 p-3 text-xs text-slate-700 dark:border-red-900/50 dark:bg-slate-900/80 dark:text-slate-300">
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  Server Environment Setup:
                </p>
                <ol className="mt-1 list-decimal space-y-1 pl-4">
                  <li>
                    In AI Studio, open <strong>Settings &gt; Secrets</strong> and add{' '}
                    <code className="font-mono">GEMINI_API_KEY</code>.
                  </li>
                  <li>
                    For local or Vercel deployments, set <code className="font-mono">GEMINI_API_KEY</code>{' '}
                    in <code className="font-mono">.env</code> or Vercel Project Environment Variables.
                  </li>
                </ol>
              </div>
            )}
          </div>
        </div>

        {onRetry && !isOffline && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-50 dark:border-red-800 dark:bg-slate-900 dark:text-red-200 dark:hover:bg-red-950"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        )}
      </div>
    </div>
  );
};
