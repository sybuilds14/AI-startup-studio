import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Copy,
  FileDown,
  Grid2x2,
  Lightbulb,
  Palette,
  Pencil,
  Plus,
  Presentation,
  Rocket,
  Search,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { exportStartupPlanPdf } from '../services/pdfExport';
import { parseImportedProjectJson } from '../services/shareService';
import type { ProjectStatus, StartupProject, WorkspaceView } from '../types/startup';

interface DashboardPageProps {
  onOpenNewStartup: () => void;
  onOpenShare: (project: StartupProject) => void;
}

const STATUS_LABEL: Record<ProjectStatus, string> = {
  draft: 'Concept Draft',
  researching: 'In Research',
  model_ready: 'Model Ready',
  launch_ready: 'Launch Ready',
};

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onOpenNewStartup,
  onOpenShare,
}) => {
  const {
    projects,
    activeProject,
    recentIdeas,
    prompts,
    aiConfigured,
    setActiveProjectId,
    setActiveView,
    renameProject,
    deleteProject,
    duplicateProject,
    importProject,
    createProjectFromConcept,
  } = useStudio();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    const completedPlans = projects.filter(
      (p) => Boolean(p.branding && p.marketResearch && p.businessCanvas && p.launchPlan)
    ).length;
    const totalMilestonesCompleted = projects.reduce((acc, p) => {
      if (!p.launchPlan) return acc;
      return (
        acc +
        p.launchPlan.phases.reduce(
          (pAcc, ph) => pAcc + ph.tasks.filter((t) => t.completed).length,
          0
        )
      );
    }, 0);
    return {
      totalProjects: projects.length,
      completedPlans,
      completedMilestones: totalMilestonesCompleted,
      savedPrompts: prompts.length,
    };
  }, [projects, prompts]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.industry.toLowerCase().includes(q) ||
        p.concept.shortDescription.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [projects, searchQuery, statusFilter]);

  const handleStartRename = (project: StartupProject) => {
    setEditingId(project.id);
    setEditingName(project.name);
  };

  const handleSaveRename = (id: string) => {
    if (editingName.trim()) {
      renameProject(id, editingName.trim());
    }
    setEditingId(null);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const imported = parseImportedProjectJson(text);
      importProject(imported);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Unable to import JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  const moduleShortcuts: Array<{
    view: WorkspaceView;
    title: string;
    detail: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      view: 'idea-generator',
      title: 'Idea Generator',
      detail: 'Brainstorm structured concepts with Gemini AI',
      icon: Lightbulb,
    },
    {
      view: 'branding',
      title: 'Brand Identity',
      detail: 'Names, taglines, color palette, and SVG logos',
      icon: Palette,
    },
    {
      view: 'market-research',
      title: 'Market Research',
      detail: 'Segments, competitor table, and SWOT matrix',
      icon: Compass,
    },
    {
      view: 'business-canvas',
      title: 'Business Model Canvas',
      detail: 'Interactive 9-block strategic model',
      icon: Grid2x2,
    },
    {
      view: 'launch-planner',
      title: 'Launch Planner',
      detail: '5-phase checklist and go-to-market roadmap',
      icon: Rocket,
    },
    {
      view: 'presentation',
      title: 'Presentation Mode',
      detail: '10-slide investor deck with fullscreen view',
      icon: Presentation,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <section className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end dark:border-slate-800">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Startup Workspace · Assignment 02
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 text-balance sm:text-3xl dark:text-slate-100">
            Turn early startup ideas into structured venture plans
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Develop concepts, brand systems, market research, Business Model Canvases, and launch roadmaps backed by Google Gemini AI and offline-first local storage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={() => setActiveView('idea-generator')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Generate Ideas
          </button>
          <button
            type="button"
            onClick={onOpenNewStartup}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Create New Startup
          </button>
        </div>
      </section>

      {aiConfigured === false && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <span className="font-semibold">Gemini API Key Not Detected:</span> Add{' '}
          <code className="font-mono">GEMINI_API_KEY</code> in{' '}
          <strong>Settings &gt; Secrets</strong> (or <code className="font-mono">.env</code>) to enable live AI generation across modules. Local editing and offline viewing remain fully functional.
        </div>
      )}

      {importError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
          {importError}
        </div>
      )}

      {/* Metrics Strip */}
      <section aria-label="Workspace statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Startups Created
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
            {stats.totalProjects}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Completed Plans
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
            {stats.completedPlans}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Milestones Done
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
            {stats.completedMilestones}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Prompt Templates
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
            {stats.savedPrompts}
          </p>
        </div>
      </section>

      {/* Saved Projects Workspace */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Saved Startup Projects
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Open, rename, export, or continue developing your saved ventures.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                className="rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
              {(
                [
                  ['all', 'All'],
                  ['draft', 'Draft'],
                  ['researching', 'Research'],
                  ['model_ready', 'Model'],
                  ['launch_ready', 'Launch'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    statusFilter === key
                      ? 'bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              No startup projects yet
            </h4>
            <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-500 dark:text-slate-400">
              Create your first startup manually or use the AI Idea Generator to produce structured startup concepts with Gemini.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setActiveView('idea-generator')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                Launch AI Idea Generator
              </button>
              <button
                type="button"
                onClick={onOpenNewStartup}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Blank Startup
              </button>
            </div>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            No projects match your current search or filter.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredProjects.map((project) => {
              const isSelected = activeProject?.id === project.id;
              const modulesDone = [
                Boolean(project.branding),
                Boolean(project.marketResearch),
                Boolean(project.businessCanvas),
                Boolean(project.launchPlan),
              ].filter(Boolean).length;

              return (
                <article
                  key={project.id}
                  className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition-colors dark:bg-slate-900 ${
                    isSelected
                      ? 'border-blue-500 dark:border-blue-500'
                      : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        {editingId === project.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveRename(project.id);
                                if (e.key === 'Escape') setEditingId(null);
                              }}
                              className="w-full rounded-lg border border-blue-500 bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 focus:outline-none dark:bg-slate-800 dark:text-slate-100"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveRename(project.id)}
                              aria-label="Confirm rename"
                              className="rounded-lg bg-blue-600 p-1.5 text-white hover:bg-blue-700"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <h4 className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">
                            {project.name}
                          </h4>
                        )}

                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          <span>{project.industry}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {STATUS_LABEL[project.status]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{modulesDone}/4 modules</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {new Date(project.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                      {project.concept.shortDescription}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveProjectId(project.id);
                          setActiveView(project.branding ? 'business-canvas' : 'branding');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
                      >
                        {isSelected ? 'Continue' : 'Open'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => exportStartupPlanPdf(project)}
                        title="Export PDF Report"
                        aria-label={`Export ${project.name} as PDF`}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <FileDown className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenShare(project)}
                        title="Share Project"
                        aria-label={`Share ${project.name}`}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleStartRename(project)}
                        title="Rename Project"
                        aria-label={`Rename ${project.name}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateProject(project.id)}
                        title="Duplicate Project"
                        aria-label={`Duplicate ${project.name}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      {confirmDeleteId === project.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              deleteProject(project.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-md bg-red-600 px-2 py-1 text-xs font-medium text-white hover:bg-red-700"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(project.id)}
                          title="Delete Project"
                          aria-label={`Delete ${project.name}`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Access Modules */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Studio Modules
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Jump directly to any strategic planning tool.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveView('prompt-library')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Browse Prompt Library
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {moduleShortcuts.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.view}
                type="button"
                onClick={() => setActiveView(mod.view)}
                className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-slate-300 hover:bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:bg-slate-800/60"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {mod.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {mod.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recently Generated Ideas */}
      {recentIdeas.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recently Generated Concepts
            </h3>
            <button
              type="button"
              onClick={() => setActiveView('idea-generator')}
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              View All in Generator
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {recentIdeas.slice(0, 3).map((idea) => (
              <div
                key={idea.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {idea.industry || 'Startup Concept'}
                  </p>
                  <h4 className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {idea.name}
                  </h4>
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                    {idea.shortDescription}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => createProjectFromConcept(idea, 'branding')}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Save &amp; Develop
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
