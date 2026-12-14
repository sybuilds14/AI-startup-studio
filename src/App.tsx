import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NewStartupModal } from './components/NewStartupModal';
import { OfflineBanner } from './components/OfflineBanner';
import { ShareModal } from './components/ShareModal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { StudioProvider, useStudio } from './context/StudioContext';
import type { StartupProject } from './types/startup';

const loadDashboardPage = () => import('./pages/DashboardPage');
const loadIdeaGeneratorPage = () => import('./pages/IdeaGeneratorPage');
const loadBrandingPage = () => import('./pages/BrandingPage');
const loadMarketResearchPage = () => import('./pages/MarketResearchPage');
const loadBusinessCanvasPage = () => import('./pages/BusinessCanvasPage');
const loadLaunchPlannerPage = () => import('./pages/LaunchPlannerPage');
const loadPresentationPage = () => import('./pages/PresentationPage');
const loadPromptLibraryPage = () => import('./pages/PromptLibraryPage');
const loadSharedProjectPage = () => import('./pages/SharedProjectPage');

const DashboardPage = lazy(() =>
  loadDashboardPage().then((m) => ({ default: m.DashboardPage }))
);
const IdeaGeneratorPage = lazy(() =>
  loadIdeaGeneratorPage().then((m) => ({ default: m.IdeaGeneratorPage }))
);
const BrandingPage = lazy(() =>
  loadBrandingPage().then((m) => ({ default: m.BrandingPage }))
);
const MarketResearchPage = lazy(() =>
  loadMarketResearchPage().then((m) => ({ default: m.MarketResearchPage }))
);
const BusinessCanvasPage = lazy(() =>
  loadBusinessCanvasPage().then((m) => ({ default: m.BusinessCanvasPage }))
);
const LaunchPlannerPage = lazy(() =>
  loadLaunchPlannerPage().then((m) => ({ default: m.LaunchPlannerPage }))
);
const PresentationPage = lazy(() =>
  loadPresentationPage().then((m) => ({ default: m.PresentationPage }))
);
const PromptLibraryPage = lazy(() =>
  loadPromptLibraryPage().then((m) => ({ default: m.PromptLibraryPage }))
);
const SharedProjectPage = lazy(() =>
  loadSharedProjectPage().then((m) => ({ default: m.SharedProjectPage }))
);

const PageLoader: React.FC = () => (
  <div className="flex min-h-[240px] items-center justify-center text-sm text-slate-500 dark:text-slate-400">
    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
    Loading module...
  </div>
);

const StudioShell: React.FC = () => {
  const { activeView, activeProject } = useStudio();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showNewStartup, setShowNewStartup] = useState(false);
  const [shareTarget, setShareTarget] = useState<StartupProject | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadIdeaGeneratorPage();
      void loadBrandingPage();
      void loadMarketResearchPage();
      void loadBusinessCanvasPage();
      void loadLaunchPlannerPage();
      void loadPresentationPage();
      void loadPromptLibraryPage();
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <DashboardPage
            onOpenNewStartup={() => setShowNewStartup(true)}
            onOpenShare={(proj) => setShareTarget(proj)}
          />
        );
      case 'idea-generator':
        return <IdeaGeneratorPage />;
      case 'branding':
        return <BrandingPage />;
      case 'market-research':
        return <MarketResearchPage />;
      case 'business-canvas':
        return <BusinessCanvasPage />;
      case 'launch-planner':
        return <LaunchPlannerPage />;
      case 'presentation':
        return <PresentationPage />;
      case 'prompt-library':
        return <PromptLibraryPage />;
      case 'shared-view':
        return <SharedProjectPage />;
      default:
        return (
          <DashboardPage
            onOpenNewStartup={() => setShowNewStartup(true)}
            onOpenShare={(proj) => setShareTarget(proj)}
          />
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <OfflineBanner />
        <TopBar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenNewStartup={() => setShowNewStartup(true)}
          onOpenShare={() => {
            if (activeProject) setShareTarget(activeProject);
          }}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Suspense fallback={<PageLoader />}>{renderView()}</Suspense>
        </main>
      </div>

      {showNewStartup && <NewStartupModal onClose={() => setShowNewStartup(false)} />}
      {shareTarget && (
        <ShareModal project={shareTarget} onClose={() => setShareTarget(null)} />
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StudioProvider>
        <StudioShell />
      </StudioProvider>
    </ErrorBoundary>
  );
}
