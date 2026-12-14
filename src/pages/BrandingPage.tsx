import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Loader2, Palette, RefreshCw, Sparkles } from 'lucide-react';
import { ActiveProjectBanner } from '../components/ActiveProjectBanner';
import { ServiceAlertBanner } from '../components/ServiceAlertBanner';
import { useStudio } from '../context/StudioContext';
import { requestBranding } from '../services/aiClient';
import type { BrandingData } from '../types/startup';

export const BrandingPage: React.FC = () => {
  const {
    activeProject,
    updateProjectBranding,
    prefilledPrompt,
    consumePrefilledPrompt,
    setActiveView,
  } = useStudio();

  const [customNotes, setCustomNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [logoSurface, setLogoSurface] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    if (prefilledPrompt?.module === 'branding') {
      setCustomNotes(prefilledPrompt.text);
      consumePrefilledPrompt();
    }
  }, [prefilledPrompt, consumePrefilledPrompt]);

  const handleGenerate = async () => {
    if (!activeProject) return;
    setLoading(true);
    setError(null);
    try {
      const data: BrandingData = await requestBranding(
        activeProject.concept,
        customNotes.trim() || undefined
      );
      updateProjectBranding(activeProject.id, data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyHex = async (hex: string) => {
    await navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  const handleDownloadSvg = (title: string, svgMarkup: string) => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const branding = activeProject?.branding;

  return (
    <div className="space-y-6">
      <ActiveProjectBanner moduleTitle="AI Branding Studio" />

      {activeProject && (
        <>
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="flex-1 space-y-2">
                <label
                  htmlFor="branding-notes"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Brand Direction / Tone Notes (Optional)
                </label>
                <input
                  id="branding-notes"
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g., Editorial precision, high-trust fintech aesthetic, geometric monogram..."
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
                    Generating Identity...
                  </>
                ) : branding ? (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    Regenerate Brand Identity
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Brand Identity
                  </>
                )}
              </button>
            </div>
          </section>

          <ServiceAlertBanner error={error} onRetry={() => void handleGenerate()} />

          {!branding && !loading && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <Palette className="mx-auto h-6 w-6 text-slate-400" />
              <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                No branding identity generated yet
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                Generate brand name candidates, taglines, mission &amp; vision statements, a HEX color system, typography pairing, and downloadable SVG logo concepts for {activeProject.name}.
              </p>
            </div>
          )}

          {branding && (
            <div className="space-y-6">
              {/* Positioning, Mission, Vision */}
              <div className="grid gap-4 lg:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Brand Mission
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {branding.mission}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Brand Vision
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {branding.vision}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Market Positioning
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {branding.positioning}
                  </p>
                </div>
              </div>

              {/* Names, Taglines & Personality */}
              <div className="grid gap-4 lg:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Brand Name Suggestions
                  </h3>
                  <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                    {branding.nameSuggestions.map((name, i) => (
                      <li
                        key={i}
                        className="py-2 text-sm font-medium text-slate-800 dark:text-slate-200"
                      >
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Taglines &amp; Slogans
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                    {branding.taglines.map((tag, i) => (
                      <li key={i} className="leading-snug">
                        &ldquo;{tag}&rdquo;
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Brand Personality &amp; Typography
                  </h3>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                    {branding.personality.join(' · ')}
                  </p>
                  <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Recommended Pairing
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {branding.typography.headingFont} + {branding.typography.bodyFont}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {branding.typography.rationale}
                    </p>
                  </div>
                </div>
              </div>

              {/* Color Palette */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Color Palette
                </h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {branding.colorPalette.map((swatch, idx) => (
                    <div
                      key={idx}
                      className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800"
                    >
                      <div
                        className="h-20 w-full"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <div className="p-3">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {swatch.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {swatch.role}
                        </p>
                        <button
                          type="button"
                          onClick={() => void handleCopyHex(swatch.hex)}
                          className="mt-2 inline-flex items-center gap-1 font-mono text-xs text-blue-600 hover:underline dark:text-blue-400"
                        >
                          {copiedHex === swatch.hex ? (
                            <>
                              <Check className="h-3 w-3" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              {swatch.hex}
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SVG Logo Concepts */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Logo Concepts &amp; Visual Direction
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {branding.logoDirection}
                    </p>
                  </div>

                  <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => setLogoSurface('light')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                        logoSurface === 'light'
                          ? 'bg-white text-slate-900'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Light Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogoSurface('dark')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                        logoSurface === 'dark'
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Dark Preview
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  {branding.logoConcepts.map((logo) => (
                    <div
                      key={logo.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                    >
                      <div>
                        <div
                          className={`flex h-36 items-center justify-center rounded-lg border border-slate-200 p-4 dark:border-slate-700 ${
                            logoSurface === 'dark' ? 'bg-slate-950' : 'bg-slate-50'
                          }`}
                        >
                          <div
                            className="h-24 w-24 [&>svg]:h-full [&>svg]:w-full"
                            dangerouslySetInnerHTML={{ __html: logo.svgMarkup }}
                          />
                        </div>
                        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                          {logo.style}
                        </p>
                        <h4 className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {logo.title}
                        </h4>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                          {logo.rationale}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDownloadSvg(logo.title, logo.svgMarkup)}
                        className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download SVG
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveView('market-research')}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
                >
                  Continue to Market Research
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
