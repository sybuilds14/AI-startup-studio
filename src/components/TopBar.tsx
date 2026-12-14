import React from 'react';
import { FileDown, Menu, Moon, Plus, Share2, Sun } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { exportStartupPlanPdf } from '../services/pdfExport';
import type { WorkspaceView } from '../types/startup';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  onOpenMobileNav: () => void;
  onOpenNewStartup: () => void;
  onOpenShare: () => void;
}

const VIEW_LABELS: Record<WorkspaceView, string> = {
  dashboard: 'Dashboard',
  'idea-generator': 'AI Idea Generator',
  branding: 'AI Branding Studio',
  'market-research': 'Market Research',
  'business-canvas': 'Business Model Canvas',
  'launch-planner': 'AI Launch Planner',
  presentation: 'Presentation Mode',
  'prompt-library': 'Prompt Library',
  'shared-view': 'Shared Project View',
};

export const TopBar: React.FC<TopBarProps> = ({
  onOpenMobileNav,
  onOpenNewStartup,
  onOpenShare,
}) => {
  const { activeView, activeProject, theme, toggleTheme } = useStudio();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 lg:px-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden font-medium text-slate-500 sm:inline dark:text-slate-400">
            Studio
          </span>
          <span className="hidden text-slate-300 sm:inline dark:text-slate-600">/</span>
          <h1 className="truncate font-semibold text-slate-900 dark:text-slate-100">
            {VIEW_LABELS[activeView]}
          </h1>
          {activeProject && activeView !== 'dashboard' && activeView !== 'shared-view' && (
            <>
              <span className="hidden text-slate-300 md:inline dark:text-slate-600">/</span>
              <span className="hidden max-w-[180px] truncate text-slate-500 md:inline dark:text-slate-400">
                {activeProject.name}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <PWAInstallButton />

        {activeProject && activeView !== 'shared-view' && (
          <>
            <button
              type="button"
              onClick={onOpenShare}
              className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:inline-flex whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share
            </button>

            <button
              type="button"
              onClick={() => exportStartupPlanPdf(activeProject)}
              className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 md:inline-flex whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <FileDown className="h-3.5 w-3.5" />
              Export PDF
            </button>
          </>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onOpenNewStartup}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          New Startup
        </button>
      </div>
    </header>
  );
};
