import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Loader2,
  Plus,
  RefreshCw,
  Rocket,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { ActiveProjectBanner } from '../components/ActiveProjectBanner';
import { ServiceAlertBanner } from '../components/ServiceAlertBanner';
import { useStudio } from '../context/StudioContext';
import { requestLaunchPlan } from '../services/aiClient';
import type { LaunchPlanData } from '../types/startup';

export const LaunchPlannerPage: React.FC = () => {
  const {
    activeProject,
    updateProjectLaunchPlan,
    prefilledPrompt,
    consumePrefilledPrompt,
    setActiveView,
  } = useStudio();

  const [customNotes, setCustomNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [addingPhaseId, setAddingPhaseId] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  useEffect(() => {
    if (prefilledPrompt?.module === 'launch-planner') {
      setCustomNotes(prefilledPrompt.text);
      consumePrefilledPrompt();
    }
  }, [prefilledPrompt, consumePrefilledPrompt]);

  const launchPlan = activeProject?.launchPlan;

  const progress = useMemo(() => {
    if (!launchPlan) return { done: 0, total: 0, pct: 0 };
    const allTasks = launchPlan.phases.flatMap((p) => p.tasks);
    const done = allTasks.filter((t) => t.completed).length;
    const total = allTasks.length;
    return {
      done,
      total,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }, [launchPlan]);

  const handleGenerate = async () => {
    if (!activeProject) return;
    setLoading(true);
    setError(null);
    try {
      const plan = await requestLaunchPlan(
        activeProject.concept,
        customNotes.trim() || undefined
      );
      updateProjectLaunchPlan(activeProject.id, plan);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const commitPlan = (next: LaunchPlanData) => {
    if (!activeProject) return;
    updateProjectLaunchPlan(activeProject.id, {
      ...next,
      updatedAt: new Date().toISOString(),
    });
  };

  const toggleTask = (phaseId: string, taskId: string) => {
    if (!launchPlan) return;
    commitPlan({
      ...launchPlan,
      phases: launchPlan.phases.map((phase) =>
        phase.id !== phaseId
          ? phase
          : {
              ...phase,
              tasks: phase.tasks.map((t) =>
                t.id === taskId ? { ...t, completed: !t.completed } : t
              ),
            }
      ),
    });
  };

  const deleteTask = (phaseId: string, taskId: string) => {
    if (!launchPlan) return;
    commitPlan({
      ...launchPlan,
      phases: launchPlan.phases.map((phase) =>
        phase.id !== phaseId
          ? phase
          : {
              ...phase,
              tasks: phase.tasks.filter((t) => t.id !== taskId),
            }
      ),
    });
  };

  const addTask = (phaseId: string) => {
    if (!launchPlan || !newTaskTitle.trim()) return;
    commitPlan({
      ...launchPlan,
      phases: launchPlan.phases.map((phase) =>
        phase.id !== phaseId
          ? phase
          : {
              ...phase,
              tasks: [
                ...phase.tasks,
                {
                  id: `task-custom-${Date.now()}`,
                  title: newTaskTitle.trim(),
                  ownerRole: 'Founder',
                  timeframe: 'This sprint',
                  completed: false,
                },
              ],
            }
      ),
    });
    setNewTaskTitle('');
    setAddingPhaseId(null);
  };

  return (
    <div className="space-y-6">
      <ActiveProjectBanner moduleTitle="AI Launch Planner" />

      {activeProject && (
        <>
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="flex-1 space-y-2">
                <label
                  htmlFor="launch-notes"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Launch Constraints / Go-To-Market Notes (Optional)
                </label>
                <input
                  id="launch-notes"
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g., 12-week student hackathon to public beta timeline, zero paid ads..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleGenerate()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Building Roadmap...
                  </>
                ) : launchPlan ? (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    Regenerate Roadmap
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Launch Roadmap
                  </>
                )}
              </button>
            </div>
          </section>

          <ServiceAlertBanner error={error} onRetry={() => void handleGenerate()} />

          {!launchPlan && !loading && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <Rocket className="mx-auto h-6 w-6 text-slate-400" />
              <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                No launch roadmap generated yet
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                Generate a 5-phase startup execution roadmap with milestones, marketing strategy, acquisition channels, and budget guidelines for {activeProject.name}.
              </p>
            </div>
          )}

          {launchPlan && (
            <div className="space-y-6">
              {/* Progress Overview */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Execution Progress
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      {launchPlan.executiveSummary}
                    </p>
                  </div>
                  <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {progress.done} / {progress.total} tasks ({progress.pct}%)
                  </div>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-300 dark:bg-blue-500"
                    style={{ width: `${progress.pct}%` }}
                  />
                </div>
                <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                  Timeline: {launchPlan.launchTimelineSummary}
                </p>
              </div>

              {/* Strategy Pillars */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Marketing Strategy
                  </h4>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-600 dark:text-slate-300">
                    {launchPlan.marketingStrategy.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Customer Acquisition
                  </h4>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-600 dark:text-slate-300">
                    {launchPlan.customerAcquisition.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Budget Considerations
                  </h4>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-600 dark:text-slate-300">
                    {launchPlan.budgetConsiderations.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Post-Launch Growth Strategy
                  </h4>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-600 dark:text-slate-300">
                    {launchPlan.growthStrategy.map((g, i) => (
                      <li key={i}>{g}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 5 Practical Phases */}
              <div className="space-y-4">
                {launchPlan.phases.map((phase, idx) => {
                  const phaseDone = phase.tasks.filter((t) => t.completed).length;
                  return (
                    <section
                      key={phase.id}
                      className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-slate-800">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono font-semibold tabular-nums">
                              0{idx + 1}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{phase.timeframe}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {phaseDone}/{phase.tasks.length} completed
                            </span>
                          </div>
                          <h4 className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                            {phase.phaseName}
                          </h4>
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                            {phase.objective}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setAddingPhaseId(phase.id);
                            setNewTaskTitle('');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add Milestone
                        </button>
                      </div>

                      <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                        {phase.tasks.map((task) => (
                          <li
                            key={task.id}
                            className="flex items-center justify-between gap-3 py-2.5"
                          >
                            <button
                              type="button"
                              onClick={() => toggleTask(phase.id, task.id)}
                              className="flex min-w-0 flex-1 items-start gap-3 text-left"
                            >
                              {task.completed ? (
                                <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                              ) : (
                                <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                              )}
                              <div className="min-w-0">
                                <p
                                  className={`text-sm ${
                                    task.completed
                                      ? 'text-slate-400 line-through dark:text-slate-500'
                                      : 'text-slate-800 dark:text-slate-200'
                                  }`}
                                >
                                  {task.title}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {task.ownerRole} · {task.timeframe}
                                </p>
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteTask(phase.id, task.id)}
                              aria-label={`Delete task ${task.title}`}
                              className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>

                      {addingPhaseId === phase.id && (
                        <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                          <input
                            type="text"
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') addTask(phase.id);
                              if (e.key === 'Escape') setAddingPhaseId(null);
                            }}
                            placeholder="New milestone title..."
                            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => addTask(phase.id)}
                            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                          >
                            Add
                          </button>
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveView('presentation')}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
                >
                  Open Pitch Deck Presentation
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
