import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookmarkPlus, Check, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { ServiceAlertBanner } from '../components/ServiceAlertBanner';
import { useStudio } from '../context/StudioContext';
import { requestStartupIdeas } from '../services/aiClient';
import type { StartupConcept } from '../types/startup';
import {
  formatCurrencyAmount,
  getAllWorldCurrencies,
  getCurrencySymbol,
} from '../utils/currencies';

export const IdeaGeneratorPage: React.FC = () => {
  const {
    recentIdeas,
    addRecentIdeas,
    createProjectFromConcept,
    prefilledPrompt,
    consumePrefilledPrompt,
  } = useStudio();

  const worldCurrencies = useMemo(() => getAllWorldCurrencies(), []);

  const [industry, setIndustry] = useState('B2B FinTech & Operations');
  const [problem, setProblem] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [currencyFilter, setCurrencyFilter] = useState('');
  const [budgetAmountInput, setBudgetAmountInput] = useState('10000');
  const [preferences, setPreferences] = useState('AI-Native SaaS');
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [count, setCount] = useState(3);

  const [results, setResults] = useState<StartupConcept[]>(() =>
    Array.isArray(recentIdeas) ? recentIdeas.slice(0, 3) : []
  );
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    if (prefilledPrompt?.module === 'idea-generator') {
      setAdditionalInstructions(prefilledPrompt.text);
      consumePrefilledPrompt();
    }
  }, [prefilledPrompt, consumePrefilledPrompt]);

  const filteredCurrencies = useMemo(() => {
    const q = currencyFilter.trim().toLowerCase();
    if (!q) return worldCurrencies;
    const matches = worldCurrencies.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    );
    // Keep currently selected currency visible so select value never breaks
    if (!matches.some((c) => c.code === currency)) {
      const selected = worldCurrencies.find((c) => c.code === currency);
      if (selected) return [selected, ...matches];
    }
    return matches;
  }, [worldCurrencies, currencyFilter, currency]);

  const numericBudget = useMemo(() => {
    const parsed = Number(budgetAmountInput);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [budgetAmountInput]);

  const currencySymbol = useMemo(() => getCurrencySymbol(currency), [currency]);

  const formattedBudget = useMemo(
    () => `${formatCurrencyAmount(numericBudget, currency)} (${currency})`,
    [numericBudget, currency]
  );

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const ideas = await requestStartupIdeas({
        industry,
        problem,
        targetAudience,
        currency,
        budgetAmount: numericBudget,
        budgetRange: formattedBudget,
        preferences,
        additionalInstructions,
        count,
      });
      const safeIdeas = Array.isArray(ideas) ? ideas : [];
      setResults(safeIdeas);
      if (safeIdeas.length > 0) {
        addRecentIdeas(safeIdeas);
      }
      setSavedIds({});
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = (concept: StartupConcept, navigateNext: boolean) => {
    createProjectFromConcept(concept, navigateNext ? 'branding' : undefined);
    setSavedIds((prev) => ({ ...prev, [concept.id]: true }));
  };

  const quickBudgets = [0, 1000, 10000, 50000, 250000];

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          AI Startup Idea Generator
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Describe your target market, problem space, currency, and starting budget. Gemini AI tailors structured startup concepts directly to your budget.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Input Form */}
        <form
          onSubmit={(e) => void handleGenerate(e)}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-4 lg:self-start dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <label
              htmlFor="idea-industry"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Industry / Business Sector
            </label>
            <input
              id="idea-industry"
              type="text"
              required
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g., Healthcare, ClimateTech, EdTech"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="idea-problem"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Problem to Solve
            </label>
            <textarea
              id="idea-problem"
              rows={3}
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="What friction or inefficiency do customers face today?"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="idea-audience"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Target Audience
            </label>
            <input
              id="idea-audience"
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="e.g., Independent clinics, University students"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Global Currency & Budget Amount */}
          <div className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="idea-currency"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Currency (Global)
              </label>
              <input
                type="search"
                aria-label="Filter world currencies"
                value={currencyFilter}
                onChange={(e) => setCurrencyFilter(e.target.value)}
                placeholder="Search currency (e.g. INR, EUR)..."
                className="w-40 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <select
              id="idea-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {filteredCurrencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol}) — {c.name}
                </option>
              ))}
            </select>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="idea-budget-amount"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Starting Budget Value
                </label>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                  {formattedBudget}
                </span>
              </div>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                  {currencySymbol}
                </span>
                <input
                  id="idea-budget-amount"
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={budgetAmountInput}
                  onChange={(e) => setBudgetAmountInput(e.target.value)}
                  placeholder="Enter budget value"
                  className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-12 pr-3 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {quickBudgets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setBudgetAmountInput(String(preset))}
                    className={`rounded-md border px-2 py-1 font-mono text-[11px] tabular-nums transition-colors ${
                      numericBudget === preset
                        ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {formatCurrencyAmount(preset, currency)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="idea-count"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Ideas Count
              </label>
              <select
                id="idea-count"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value={1}>1 Concept</option>
                <option value={2}>2 Concepts</option>
                <option value={3}>3 Concepts</option>
                <option value={4}>4 Concepts</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="idea-prefs"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Business Model
              </label>
              <input
                id="idea-prefs"
                type="text"
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
                placeholder="e.g., B2B SaaS"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="idea-notes"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Additional Instructions (Optional)
            </label>
            <textarea
              id="idea-notes"
              rows={2}
              value={additionalInstructions}
              onChange={(e) => setAdditionalInstructions(e.target.value)}
              placeholder="Any constraints, geographic focus, or technical preferences..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating with Gemini...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Startup Concepts
              </>
            )}
          </button>
        </form>

        {/* Results Pane */}
        <div className="space-y-4 lg:col-span-8">
          <ServiceAlertBanner error={error} onRetry={() => void handleGenerate()} />

          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="animate-pulse rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="h-5 w-48 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="mt-3 h-4 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
                  <div className="mt-2 h-4 w-3/4 rounded bg-slate-100 dark:bg-slate-800/70" />
                </div>
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <Sparkles className="mx-auto h-6 w-6 text-slate-400" />
              <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                Ready to generate startup concepts
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                Choose your currency, enter your starting budget, and describe your sector on the left to receive budget-tailored proposals from Gemini AI.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Showing {results.length} generated concept{results.length === 1 ? '' : 's'}
                </p>
                <button
                  type="button"
                  onClick={() => void handleGenerate()}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Regenerate Batch
                </button>
              </div>

              {results.map((concept) => {
                const isSaved = Boolean(savedIds[concept.id]);
                return (
                  <article
                    key={concept.id}
                    className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {concept.industry || industry}
                          {concept.budgetRange ? ` · Budget: ${concept.budgetRange}` : ''}
                        </p>
                        <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                          {concept.name}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                          {concept.shortDescription}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleSave(concept, false)}
                          disabled={isSaved}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {isSaved ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              Saved
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="h-3.5 w-3.5" />
                              Save Concept
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSave(concept, true)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                        >
                          Develop Startup
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-5 md:grid-cols-2">
                      <div>
                        <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          Problem Statement
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {concept.problemStatement}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          Proposed Solution
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {concept.proposedSolution}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          Target Audience
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {concept.targetAudience}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          Unique Value Proposition
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {concept.uniqueValueProposition}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-5 border-t border-slate-100 pt-4 md:grid-cols-3 dark:border-slate-800">
                      <div>
                        <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          Key Features
                        </h4>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                          {(concept.keyFeatures || []).map((f, i) => (
                            <li key={i}>{f}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          Revenue Opportunities
                        </h4>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                          {(concept.revenueOpportunities || []).map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          Potential Challenges
                        </h4>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                          {(concept.potentialChallenges || []).map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
