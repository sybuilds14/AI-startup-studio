import React, { useEffect, useState } from 'react';
import {
  Check,
  FileDown,
  Grid2x2,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ActiveProjectBanner } from '../components/ActiveProjectBanner';
import { ServiceAlertBanner } from '../components/ServiceAlertBanner';
import { useStudio } from '../context/StudioContext';
import {
  requestBusinessCanvas,
  requestCanvasBlockRegeneration,
} from '../services/aiClient';
import { exportStartupPlanPdf } from '../services/pdfExport';
import type { BusinessModelCanvasData, CanvasBlockKey } from '../types/startup';

const BLOCK_META: Record<
  CanvasBlockKey,
  { title: string; hint: string }
> = {
  keyPartners: { title: 'Key Partners', hint: 'Suppliers, alliances, and strategic integrations' },
  keyActivities: { title: 'Key Activities', hint: 'Core product, GTM, and operational actions' },
  keyResources: { title: 'Key Resources', hint: 'IP, talent, data, and infrastructure' },
  valuePropositions: { title: 'Value Propositions', hint: 'Unique value delivered to each segment' },
  customerRelationships: {
    title: 'Customer Relationships',
    hint: 'Onboarding, support, and retention loops',
  },
  channels: { title: 'Channels', hint: 'Discovery, purchase, and delivery pathways' },
  customerSegments: { title: 'Customer Segments', hint: 'Priority user groups and buyers' },
  costStructure: { title: 'Cost Structure', hint: 'Fixed and variable operating expenses' },
  revenueStreams: { title: 'Revenue Streams', hint: 'Pricing models and monetization mechanics' },
};

const EMPTY_CANVAS: BusinessModelCanvasData = {
  keyPartners: [],
  keyActivities: [],
  keyResources: [],
  valuePropositions: [],
  customerRelationships: [],
  channels: [],
  customerSegments: [],
  costStructure: [],
  revenueStreams: [],
  updatedAt: new Date().toISOString(),
};

export const BusinessCanvasPage: React.FC = () => {
  const {
    activeProject,
    updateProjectCanvas,
    prefilledPrompt,
    consumePrefilledPrompt,
    setActiveView,
  } = useStudio();

  const [customPrompt, setCustomPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [regeneratingBlock, setRegeneratingBlock] = useState<CanvasBlockKey | null>(null);
  const [error, setError] = useState<unknown>(null);

  const [addingBlock, setAddingBlock] = useState<CanvasBlockKey | null>(null);
  const [newItemText, setNewItemText] = useState('');
  const [editingItem, setEditingItem] = useState<{
    block: CanvasBlockKey;
    index: number;
    text: string;
  } | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (prefilledPrompt?.module === 'business-canvas') {
      setCustomPrompt(prefilledPrompt.text);
      consumePrefilledPrompt();
    }
  }, [prefilledPrompt, consumePrefilledPrompt]);

  const canvas = activeProject?.businessCanvas;

  const commitCanvas = (next: BusinessModelCanvasData) => {
    if (!activeProject) return;
    updateProjectCanvas(activeProject.id, {
      ...next,
      updatedAt: new Date().toISOString(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleGenerateFull = async () => {
    if (!activeProject) return;
    setLoading(true);
    setError(null);
    try {
      const generated = await requestBusinessCanvas(
        activeProject.concept,
        customPrompt.trim() || undefined
      );
      updateProjectCanvas(activeProject.id, generated);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerateBlock = async (blockKey: CanvasBlockKey) => {
    if (!activeProject) return;
    setRegeneratingBlock(blockKey);
    setError(null);
    try {
      const current = canvas ?? EMPTY_CANVAS;
      const items = await requestCanvasBlockRegeneration(
        activeProject.concept,
        blockKey,
        current[blockKey],
        customPrompt.trim() || undefined
      );
      commitCanvas({
        ...current,
        [blockKey]: items,
      });
    } catch (err) {
      setError(err);
    } finally {
      setRegeneratingBlock(null);
    }
  };

  const handleAddItem = (block: CanvasBlockKey) => {
    const trimmed = newItemText.trim();
    if (!trimmed) return;
    const base = canvas ?? EMPTY_CANVAS;
    commitCanvas({
      ...base,
      [block]: [...base[block], trimmed],
    });
    setNewItemText('');
    setAddingBlock(null);
  };

  const handleDeleteItem = (block: CanvasBlockKey, index: number) => {
    if (!canvas) return;
    commitCanvas({
      ...canvas,
      [block]: canvas[block].filter((_, i) => i !== index),
    });
  };

  const handleSaveEdit = () => {
    if (!editingItem || !canvas) return;
    const trimmed = editingItem.text.trim();
    if (!trimmed) {
      setEditingItem(null);
      return;
    }
    const updatedList = canvas[editingItem.block].map((item, idx) =>
      idx === editingItem.index ? trimmed : item
    );
    commitCanvas({
      ...canvas,
      [editingItem.block]: updatedList,
    });
    setEditingItem(null);
  };

  const exportMarkdown = () => {
    if (!activeProject || !canvas) return;
    const lines = [`# Business Model Canvas — ${activeProject.name}`, ''];
    (Object.keys(BLOCK_META) as CanvasBlockKey[]).forEach((key) => {
      lines.push(`## ${BLOCK_META[key].title}`);
      canvas[key].forEach((entry) => lines.push(`- ${entry}`));
      lines.push('');
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeProject.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-canvas.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderBlock = (key: CanvasBlockKey, extraClass = '') => {
    const meta = BLOCK_META[key];
    const items = canvas?.[key] ?? [];
    const isRegenerating = regeneratingBlock === key;

    return (
      <section
        aria-label={meta.title}
        className={`flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 ${extraClass}`}
      >
        <div>
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800">
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {meta.title}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{meta.hint}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={isRegenerating}
                onClick={() => void handleRegenerateBlock(key)}
                title={`Regenerate ${meta.title}`}
                aria-label={`Regenerate ${meta.title}`}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                {isRegenerating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddingBlock(key);
                  setNewItemText('');
                }}
                title={`Add item to ${meta.title}`}
                aria-label={`Add item to ${meta.title}`}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <ul className="mt-3 space-y-2">
            {items.length === 0 ? (
              <li className="text-xs text-slate-400 dark:text-slate-500">
                No entries yet.
              </li>
            ) : (
              items.map((item, idx) => {
                const isEditing =
                  editingItem?.block === key && editingItem.index === idx;
                return (
                  <li
                    key={idx}
                    className="group flex items-start justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200"
                  >
                    {isEditing ? (
                      <div className="flex w-full items-center gap-1.5">
                        <input
                          type="text"
                          value={editingItem.text}
                          onChange={(e) =>
                            setEditingItem({ ...editingItem, text: e.target.value })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveEdit();
                            if (e.key === 'Escape') setEditingItem(null);
                          }}
                          className="w-full rounded border border-blue-500 bg-white px-2 py-1 text-xs text-slate-900 focus:outline-none dark:bg-slate-900 dark:text-slate-100"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={handleSaveEdit}
                          aria-label="Save item edit"
                          className="rounded bg-blue-600 p-1 text-white"
                        >
                          <Check className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="leading-snug">{item}</span>
                        <div className="flex shrink-0 items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingItem({ block: key, index: idx, text: item })
                            }
                            aria-label={`Edit item in ${meta.title}`}
                            className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(key, idx)}
                            aria-label={`Delete item from ${meta.title}`}
                            className="rounded p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>

        {addingBlock === key && (
          <div className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
            <input
              type="text"
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddItem(key);
                if (e.key === 'Escape') setAddingBlock(null);
              }}
              placeholder="Add custom entry..."
              className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              autoFocus
            />
            <button
              type="button"
              onClick={() => handleAddItem(key)}
              className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-700"
            >
              Add
            </button>
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="space-y-6">
      <ActiveProjectBanner moduleTitle="Business Model Canvas" />

      {activeProject && (
        <>
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="flex-1 space-y-2">
                <label
                  htmlFor="canvas-prompt"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Strategic Focus / Monetization Notes (Optional)
                </label>
                <input
                  id="canvas-prompt"
                  type="text"
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="e.g., Optimize for self-serve SaaS onboarding and recurring annual contracts..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {savedNotice && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="h-3.5 w-3.5" />
                    Changes saved
                  </span>
                )}

                {canvas && (
                  <>
                    <button
                      type="button"
                      onClick={exportMarkdown}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      Export Markdown
                    </button>
                    <button
                      type="button"
                      onClick={() => exportStartupPlanPdf(activeProject)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      Export PDF
                    </button>
                  </>
                )}

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleGenerateFull()}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating Canvas...
                    </>
                  ) : canvas ? (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      Regenerate All 9 Blocks
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Business Canvas
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          <ServiceAlertBanner error={error} onRetry={() => void handleGenerateFull()} />

          {!canvas && !loading ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <Grid2x2 className="mx-auto h-6 w-6 text-slate-400" />
              <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                Business Model Canvas is empty
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                Generate all 9 standard Business Model Canvas blocks with Gemini AI, or start adding custom items directly to each block below.
              </p>
              <button
                type="button"
                onClick={() => commitCanvas(EMPTY_CANVAS)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Start Empty Canvas Manually
              </button>
            </div>
          ) : (
            <>
              {/* Authentic 5-Column Osterwalder Layout on Desktop */}
              <div className="grid gap-3 xl:grid-cols-5">
                {renderBlock('keyPartners', 'xl:row-span-2')}
                <div className="grid gap-3 xl:row-span-2">
                  {renderBlock('keyActivities')}
                  {renderBlock('keyResources')}
                </div>
                {renderBlock('valuePropositions', 'xl:row-span-2')}
                <div className="grid gap-3 xl:row-span-2">
                  {renderBlock('customerRelationships')}
                  {renderBlock('channels')}
                </div>
                {renderBlock('customerSegments', 'xl:row-span-2')}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {renderBlock('costStructure')}
                {renderBlock('revenueStreams')}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveView('launch-planner')}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
                >
                  Continue to Launch Planner
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};
