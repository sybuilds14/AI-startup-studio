import React, { useState } from 'react';
import { Check, Copy, Download, Globe, Link2, Server, X } from 'lucide-react';
import {
  createServerShareLink,
  encodeProjectShareUrl,
  exportProjectAsJson,
} from '../services/shareService';
import type { StartupProject } from '../types/startup';

interface ShareModalProps {
  project: StartupProject;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ project, onClose }) => {
  const [compressedUrl] = useState(() => encodeProjectShareUrl(project));
  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'url' | 'server' | null>(null);

  const copyText = async (text: string, kind: 'url' | 'server') => {
    await navigator.clipboard.writeText(text);
    setCopiedType(kind);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleServerShare = async () => {
    setPublishing(true);
    setPublishError(null);
    try {
      const result = await createServerShareLink(project);
      setServerUrl(result.url);
    } catch (err) {
      setPublishError(
        err instanceof Error ? err.message : 'Unable to create server snapshot link.'
      );
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Share Startup Plan
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {project.name} · Read-only snapshot options
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-slate-100">
              <Globe className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              Self-Contained Portable Link
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Encodes the entire project snapshot directly into the URL using LZ compression so anyone can open a read-only view across devices without a central database.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={compressedUrl}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              />
              <button
                type="button"
                onClick={() => void copyText(compressedUrl, 'url')}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
              >
                {copiedType === 'url' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Link
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-slate-100">
                <Server className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                Short Server Snapshot Link
              </div>
              {!serverUrl && (
                <button
                  type="button"
                  disabled={publishing}
                  onClick={() => void handleServerShare()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  {publishing ? 'Publishing...' : 'Generate Short Link'}
                </button>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Saves a read-only JSON snapshot on the active Express server instance. Note: if deployed to stateless serverless hosting without an external database, prefer the Portable Link or JSON export below.
            </p>
            {publishError && (
              <p className="mt-2 text-xs text-red-600 dark:text-red-400">{publishError}</p>
            )}
            {serverUrl && (
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={serverUrl}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                />
                <button
                  type="button"
                  onClick={() => void copyText(serverUrl, 'server')}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {copiedType === 'server' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedType === 'server' ? 'Copied' : 'Copy'}
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Portable JSON Bundle
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Export and import full project data between devices or teammates.
              </p>
            </div>
            <button
              type="button"
              onClick={() => exportProjectAsJson(project)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
