import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy, Plus, Search, Trash2, X } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import type { PromptCategory, WorkspaceView } from '../types/startup';

const CATEGORIES: PromptCategory[] = [
  'Startup Idea Generation',
  'Branding',
  'Market Research',
  'Competitor Analysis',
  'SWOT Analysis',
  'Business Model Canvas',
  'Revenue Model Generation',
  'Marketing Strategies',
  'Launch Planning',
];

const CATEGORY_TO_MODULE: Record<PromptCategory, WorkspaceView> = {
  'Startup Idea Generation': 'idea-generator',
  Branding: 'branding',
  'Market Research': 'market-research',
  'Competitor Analysis': 'market-research',
  'SWOT Analysis': 'market-research',
  'Business Model Canvas': 'business-canvas',
  'Revenue Model Generation': 'business-canvas',
  'Marketing Strategies': 'launch-planner',
  'Launch Planning': 'launch-planner',
};

export const PromptLibraryPage: React.FC = () => {
  const { prompts, saveCustomPrompt, deleteCustomPrompt, usePromptInModule } = useStudio();

  const [selectedCategory, setSelectedCategory] = useState<'all' | PromptCategory>('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PromptCategory>('Startup Idea Generation');
  const [description, setDescription] = useState('');
  const [promptText, setPromptText] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prompts.filter((p) => {
      const catOk = selectedCategory === 'all' || p.category === selectedCategory;
      const textOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.promptText.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [prompts, selectedCategory, search]);

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !promptText.trim()) return;
    saveCustomPrompt({
      title: title.trim(),
      category,
      targetModule: CATEGORY_TO_MODULE[category],
      description: description.trim() || `Custom prompt for ${category}`,
      promptText: promptText.trim(),
    });
    setTitle('');
    setDescription('');
    setPromptText('');
    setShowNewForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            AI Prompt Library
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Browse curated startup engineering prompts, save custom prompts, or send any prompt directly into its studio module.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
        >
          {showNewForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {showNewForm ? 'Cancel' : 'New Custom Prompt'}
        </button>
      </div>

      {showNewForm && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Save Custom Prompt Template
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="prompt-title"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Prompt Title
              </label>
              <input
                id="prompt-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Enterprise Procurement Angle"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="prompt-category"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Category
              </label>
              <select
                id="prompt-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as PromptCategory)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="prompt-desc"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Short Description
            </label>
            <input
              id="prompt-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="When should founders use this prompt?"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="prompt-body"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Prompt Instructions
            </label>
            <textarea
              id="prompt-body"
              rows={3}
              required
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="Write reusable instructions that guide Gemini AI..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              Save Prompt
            </button>
          </div>
        </form>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search prompts..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'bg-slate-900 text-white dark:bg-blue-600'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white dark:bg-blue-600'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Prompt Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.category}
                    {item.isCustom ? ' · Custom Prompt' : ''}
                  </p>
                  <h3 className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                </div>
                {item.isCustom && (
                  <button
                    type="button"
                    onClick={() => deleteCustomPrompt(item.id)}
                    aria-label={`Delete custom prompt ${item.title}`}
                    className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                {item.description}
              </p>

              <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                {item.promptText}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => void handleCopy(item.id, item.promptText)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Prompt
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => usePromptInModule(item.targetModule, item.promptText)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
              >
                Use in Module
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
