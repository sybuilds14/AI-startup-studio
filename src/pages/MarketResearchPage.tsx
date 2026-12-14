import React, { useEffect, useState } from 'react';
import { Compass, Info, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { ActiveProjectBanner } from '../components/ActiveProjectBanner';
import { ServiceAlertBanner } from '../components/ServiceAlertBanner';
import { useStudio } from '../context/StudioContext';
import { requestMarketResearch } from '../services/aiClient';

export const MarketResearchPage: React.FC = () => {
  const {
    activeProject,
    updateProjectResearch,
    prefilledPrompt,
    consumePrefilledPrompt,
    setActiveView,
  } = useStudio();

  const [focusNotes, setFocusNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    if (prefilledPrompt?.module === 'market-research') {
      setFocusNotes(prefilledPrompt.text);
      consumePrefilledPrompt();
    }
  }, [prefilledPrompt, consumePrefilledPrompt]);

  const handleGenerate = async () => {
    if (!activeProject) return;
    setLoading(true);
    setError(null);
    try {
      const research = await requestMarketResearch(
        activeProject.concept,
        focusNotes.trim() || undefined
      );
      updateProjectResearch(activeProject.id, research);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const research = activeProject?.marketResearch;

  return (
    <div className="space-y-6">
      <ActiveProjectBanner moduleTitle="AI Market Research" />

      {activeProject && (
        <>
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="flex-1 space-y-2">
                <label
                  htmlFor="research-focus"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Research Focus / Region / Segment Prompt (Optional)
                </label>
                <input
                  id="research-focus"
                  type="text"
                  value={focusNotes}
                  onChange={(e) => setFocusNotes(e.target.value)}
                  placeholder="e.g., Focus on North American SMB adoption barriers and incumbent software gaps..."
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
                    Analyzing Market...
                  </>
                ) : research ? (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    Regenerate Analysis
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Market Research
                  </>
                )}
              </button>
            </div>
          </section>

          <ServiceAlertBanner error={error} onRetry={() => void handleGenerate()} />

          {!research && !loading && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <Compass className="mx-auto h-6 w-6 text-slate-400" />
              <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                No market analysis generated yet
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                Generate industry insights, target customer segments, qualitative competitor analysis, SWOT matrix, and growth opportunities for {activeProject.name}.
              </p>
            </div>
          )}

          {research && (
            <div className="space-y-6">
              {/* Methodological Transparency Note */}
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-100/80 p-4 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    AI Strategic Assumptions (Not Verified Live Citations):{' '}
                  </span>
                  {research.disclaimer}
                </div>
              </div>

              {/* Industry & Target Market */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Industry Overview
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {research.industryOverview}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Target Market Summary
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {research.targetMarketSummary}
                  </p>
                </div>
              </div>

              {/* Customer Segment Priority Chart + Details */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Customer Segments &amp; Relative Priority (AI Planning Estimate)
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Score 1–100
                  </span>
                </div>
                <div className="mt-4 space-y-4">
                  {research.customerSegments.map((seg, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {seg.segment}
                        </span>
                        <span className="font-mono text-slate-600 tabular-nums dark:text-slate-400">
                          Priority {seg.priorityScore}/100 · WTP: {seg.willingnessToPay}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-blue-600 dark:bg-blue-500"
                          style={{
                            width: `${Math.min(100, Math.max(5, seg.priorityScore))}%`,
                          }}
                        />
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {seg.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Competitor Table */}
              <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Competitive Landscape &amp; Differentiation
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                        <th className="px-4 py-3 font-semibold">Competitor / Archetype</th>
                        <th className="px-4 py-3 font-semibold">Core Offering</th>
                        <th className="px-4 py-3 font-semibold">Strengths</th>
                        <th className="px-4 py-3 font-semibold">Observed Gaps</th>
                        <th className="px-4 py-3 font-semibold">Our Wedge</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {research.competitorAnalysis.map((comp, idx) => (
                        <tr key={idx} className="align-top">
                          <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                            {comp.archetypeOrExample}
                          </td>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                            {comp.offering}
                          </td>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                            {comp.strengths}
                          </td>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                            {comp.gaps}
                          </td>
                          <td className="px-4 py-3 font-medium text-blue-700 dark:text-blue-400">
                            {comp.differentiationNote}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SWOT Analysis 2x2 Grid */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  SWOT Analysis
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  {(
                    [
                      ['Strengths', research.swot.strengths, 'text-emerald-700 dark:text-emerald-400'],
                      ['Weaknesses', research.swot.weaknesses, 'text-amber-700 dark:text-amber-400'],
                      ['Opportunities', research.swot.opportunities, 'text-blue-700 dark:text-blue-400'],
                      ['Threats', research.swot.threats, 'text-red-700 dark:text-red-400'],
                    ] as const
                  ).map(([title, items, headingColor]) => (
                    <div
                      key={title}
                      className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <h4 className={`text-sm font-semibold ${headingColor}`}>{title}</h4>
                      <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-700 dark:text-slate-300">
                        {items.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pain Points, Trends, Risks & Growth */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Customer Pain Points
                  </h4>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-600 dark:text-slate-300">
                    {research.painPoints.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Industry Trends
                  </h4>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-600 dark:text-slate-300">
                    {research.industryTrends.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Potential Risks
                  </h4>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-600 dark:text-slate-300">
                    {research.potentialRisks.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Growth Opportunities
                  </h4>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-600 dark:text-slate-300">
                    {research.growthOpportunities.map((g, i) => (
                      <li key={i}>{g}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveView('business-canvas')}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
                >
                  Continue to Business Model Canvas
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
