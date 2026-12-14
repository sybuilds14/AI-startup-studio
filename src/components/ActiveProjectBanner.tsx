import React from 'react';
import { ArrowRight, FolderKanban, Sparkles } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

interface ActiveProjectBannerProps {
  moduleTitle: string;
}

export const ActiveProjectBanner: React.FC<ActiveProjectBannerProps> = ({ moduleTitle }) => {
  const { projects, activeProject, setActiveProjectId, setActiveView } = useStudio();

  if (activeProject) {
    return (
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Active Startup</span>
            <span aria-hidden="true">·</span>
            <span>{activeProject.industry}</span>
          </div>
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {activeProject.name}
          </p>
        </div>

        {projects.length > 1 && (
          <div className="flex items-center gap-2">
            <label
              htmlFor="project-switcher"
              className="text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Switch Project
            </label>
            <select
              id="project-switcher"
              value={activeProject.id}
              onChange={(e) => setActiveProjectId(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
        <FolderKanban className="h-5 w-5" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
        Select or Create a Startup Project First
      </h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
        {moduleTitle} works on an active startup concept. Generate ideas with Gemini AI or create a project from the Dashboard.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setActiveView('idea-generator')}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Sparkles className="h-4 w-4" />
          Generate Startup Idea
        </button>
        <button
          type="button"
          onClick={() => setActiveView('dashboard')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Go to Dashboard
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
