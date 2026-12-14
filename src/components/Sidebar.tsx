import React from 'react';
import {
  BookOpen,
  Compass,
  Grid2x2,
  LayoutDashboard,
  Lightbulb,
  Palette,
  Presentation,
  Rocket,
  X,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import type { WorkspaceView } from '../types/startup';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_GROUPS: Array<{
  label: string;
  items: Array<{ id: WorkspaceView; label: string; icon: React.ComponentType<{ className?: string }> }>;
}> = [
  {
    label: 'Workspace',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'idea-generator', label: 'Idea Generator', icon: Lightbulb },
      { id: 'prompt-library', label: 'Prompt Library', icon: BookOpen },
    ],
  },
  {
    label: 'Venture Builder',
    items: [
      { id: 'branding', label: 'Brand Identity', icon: Palette },
      { id: 'market-research', label: 'Market Research', icon: Compass },
      { id: 'business-canvas', label: 'Business Canvas', icon: Grid2x2 },
      { id: 'launch-planner', label: 'Launch Planner', icon: Rocket },
      { id: 'presentation', label: 'Pitch Deck', icon: Presentation },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeView, setActiveView, activeProject } = useStudio();

  const handleNav = (id: WorkspaceView) => {
    setActiveView(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-14 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white dark:bg-blue-600">
            A
          </span>
          <span className="font-display text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-100">
            AI Startup Studio
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <div className="space-y-6">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-3 text-xs font-medium text-slate-400 dark:text-slate-500">
                {group.label}
              </p>
              <nav className="mt-2 space-y-1" aria-label={group.label}>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <p className="text-xs text-slate-500 dark:text-slate-400">Active Venture</p>
        <p className="mt-0.5 truncate text-sm font-medium text-slate-900 dark:text-slate-100">
          {activeProject ? activeProject.name : 'No project selected'}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-60 shrink-0 lg:block">{navContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-64 max-w-[80vw]">{navContent}</aside>
        </div>
      )}
    </>
  );
};
