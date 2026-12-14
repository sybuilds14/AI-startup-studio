import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { checkAIHealth } from '../services/aiClient';
import {
  decodeProjectShareToken,
  fetchServerSharedProject,
} from '../services/shareService';
import {
  getSavedActiveProjectId,
  getSavedTheme,
  loadCustomPrompts,
  loadProjects,
  loadRecentIdeas,
  saveActiveProjectId,
  saveCustomPrompts,
  saveProjects,
  saveRecentIdeas,
  saveTheme,
} from '../services/storage';
import type {
  BrandingData,
  BusinessModelCanvasData,
  LaunchPlanData,
  MarketResearchData,
  ProjectStatus,
  PromptTemplate,
  StartupConcept,
  StartupProject,
  WorkspaceView,
} from '../types/startup';
import { DEFAULT_PROMPT_TEMPLATES } from '../utils/defaultPrompts';

interface StudioContextValue {
  projects: StartupProject[];
  activeProject: StartupProject | null;
  activeProjectId: string | null;
  recentIdeas: StartupConcept[];
  prompts: PromptTemplate[];
  theme: 'light' | 'dark';
  activeView: WorkspaceView;
  prefilledPrompt: { module: WorkspaceView; text: string } | null;
  aiConfigured: boolean | null;
  isHydrated: boolean;
  sharedProject: StartupProject | null;
  sharedError: string | null;
  setActiveView: (view: WorkspaceView) => void;
  setActiveProjectId: (id: string | null) => void;
  toggleTheme: () => void;
  consumePrefilledPrompt: () => void;
  usePromptInModule: (module: WorkspaceView, promptText: string) => void;
  addRecentIdeas: (ideas: StartupConcept[]) => void;
  createProjectFromConcept: (concept: StartupConcept, navigateTo?: WorkspaceView) => StartupProject;
  createBlankProject: (name: string, industry: string, description: string) => StartupProject;
  updateProject: (id: string, updater: (prev: StartupProject) => StartupProject) => void;
  renameProject: (id: string, newName: string) => void;
  deleteProject: (id: string) => void;
  duplicateProject: (id: string) => StartupProject | null;
  importProject: (project: StartupProject) => StartupProject;
  updateProjectBranding: (id: string, branding: BrandingData) => void;
  updateProjectResearch: (id: string, research: MarketResearchData) => void;
  updateProjectCanvas: (id: string, canvas: BusinessModelCanvasData) => void;
  updateProjectLaunchPlan: (id: string, launchPlan: LaunchPlanData) => void;
  saveCustomPrompt: (
    prompt: Omit<PromptTemplate, 'id' | 'createdAt' | 'isCustom'>
  ) => PromptTemplate;
  deleteCustomPrompt: (id: string) => void;
  exitSharedView: () => void;
  cloneSharedProject: () => void;
  refreshAIHealth: () => Promise<void>;
}

const StudioContext = createContext<StudioContextValue | undefined>(undefined);

function computeProjectStatus(project: StartupProject): ProjectStatus {
  if (project.launchPlan && project.businessCanvas) return 'launch_ready';
  if (project.businessCanvas) return 'model_ready';
  if (project.marketResearch || project.branding) return 'researching';
  return 'draft';
}

export const StudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<StartupProject[]>([]);
  const [activeProjectId, setActiveProjectIdState] = useState<string | null>(null);
  const [recentIdeas, setRecentIdeas] = useState<StartupConcept[]>([]);
  const [customPrompts, setCustomPrompts] = useState<PromptTemplate[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getSavedTheme());
  const [activeView, setActiveView] = useState<WorkspaceView>('dashboard');
  const [prefilledPrompt, setPrefilledPrompt] = useState<{
    module: WorkspaceView;
    text: string;
  } | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [sharedProject, setSharedProject] = useState<StartupProject | null>(null);
  const [sharedError, setSharedError] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const refreshAIHealth = useCallback(async () => {
    const health = await checkAIHealth();
    setAiConfigured(health.aiConfigured);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function hydrate() {
      const [loadedProjects, loadedPrompts, loadedIdeas] = await Promise.all([
        loadProjects(),
        loadCustomPrompts(),
        loadRecentIdeas(),
      ]);

      if (!mounted) return;
      const safeProjects = Array.isArray(loadedProjects) ? loadedProjects : [];
      const safePrompts = Array.isArray(loadedPrompts) ? loadedPrompts : [];
      const safeIdeas = Array.isArray(loadedIdeas) ? loadedIdeas : [];

      setProjects(safeProjects);
      setCustomPrompts(safePrompts);
      setRecentIdeas(safeIdeas);

      const savedActive = getSavedActiveProjectId();
      if (savedActive && safeProjects.some((p) => p.id === savedActive)) {
        setActiveProjectIdState(savedActive);
      } else if (safeProjects.length > 0) {
        setActiveProjectIdState(safeProjects[0].id);
      }

      // Check URL params for shared project snapshot
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const shareToken = params.get('share');
        const sharedId = params.get('sharedId');

        if (shareToken) {
          const decoded = decodeProjectShareToken(shareToken);
          if (decoded) {
            setSharedProject(decoded);
            setActiveView('shared-view');
          } else {
            setSharedError('The shared project link appears invalid or truncated.');
            setActiveView('shared-view');
          }
        } else if (sharedId) {
          try {
            const fetched = await fetchServerSharedProject(sharedId);
            if (mounted) {
              setSharedProject(fetched);
              setActiveView('shared-view');
            }
          } catch (err) {
            if (mounted) {
              setSharedError(
                err instanceof Error ? err.message : 'Unable to load shared project snapshot.'
              );
              setActiveView('shared-view');
            }
          }
        }
      }

      setIsHydrated(true);
      void refreshAIHealth();
    }

    void hydrate();
    return () => {
      mounted = false;
    };
  }, [refreshAIHealth]);

  useEffect(() => {
    if (!isHydrated) return;
    void saveProjects(projects);
  }, [projects, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    void saveCustomPrompts(customPrompts);
  }, [customPrompts, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    void saveRecentIdeas(recentIdeas);
  }, [recentIdeas, isHydrated]);

  const setActiveProjectId = useCallback((id: string | null) => {
    setActiveProjectIdState(id);
    saveActiveProjectId(id);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const usePromptInModule = useCallback((module: WorkspaceView, text: string) => {
    setPrefilledPrompt({ module, text });
    setActiveView(module);
  }, []);

  const consumePrefilledPrompt = useCallback(() => {
    setPrefilledPrompt(null);
  }, []);

  const addRecentIdeas = useCallback((ideas: StartupConcept[]) => {
    if (!Array.isArray(ideas) || ideas.length === 0) return;
    const validIdeas = ideas.filter((i): i is StartupConcept => Boolean(i && i.id));
    if (validIdeas.length === 0) return;
    setRecentIdeas((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      const existingIds = new Set(validIdeas.map((i) => i.id));
      const merged = [...validIdeas, ...safePrev.filter((p) => p && !existingIds.has(p.id))];
      return merged.slice(0, 12);
    });
  }, []);

  const createProjectFromConcept = useCallback(
    (concept: StartupConcept, navigateTo?: WorkspaceView): StartupProject => {
      const now = new Date().toISOString();
      const project: StartupProject = {
        id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: concept.name,
        industry: concept.industry || 'Technology',
        status: 'draft',
        concept,
        branding: null,
        marketResearch: null,
        businessCanvas: null,
        launchPlan: null,
        createdAt: now,
        updatedAt: now,
      };
      setProjects((prev) => [project, ...prev]);
      setActiveProjectId(project.id);
      if (navigateTo) {
        setActiveView(navigateTo);
      }
      return project;
    },
    [setActiveProjectId]
  );

  const createBlankProject = useCallback(
    (name: string, industry: string, description: string): StartupProject => {
      const concept: StartupConcept = {
        id: `concept-${Date.now()}`,
        name: name.trim(),
        shortDescription: description.trim(),
        problemStatement: `Target customers in ${industry} lack a streamlined solution for ${description.trim()}.`,
        proposedSolution: description.trim(),
        targetAudience: `Early adopters and operators within ${industry}`,
        uniqueValueProposition: `Focused, measurable workflow improvement tailored for ${industry}.`,
        revenueOpportunities: ['Recurring SaaS subscription', 'Team / Enterprise tier'],
        keyFeatures: ['Core workflow workspace', 'Analytics & reporting', 'Automated exports'],
        potentialChallenges: ['Early customer acquisition', 'Workflow onboarding'],
        industry,
      };
      return createProjectFromConcept(concept, 'branding');
    },
    [createProjectFromConcept]
  );

  const updateProject = useCallback(
    (id: string, updater: (prev: StartupProject) => StartupProject) => {
      setProjects((prev) => {
        const safePrev = Array.isArray(prev) ? prev : [];
        return safePrev.map((proj) => {
          if (proj.id !== id) return proj;
          const updated = updater(proj);
          return {
            ...updated,
            status: computeProjectStatus(updated),
            updatedAt: new Date().toISOString(),
          };
        });
      });
    },
    []
  );

  const renameProject = useCallback(
    (id: string, newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      updateProject(id, (prev) => ({
        ...prev,
        name: trimmed,
        concept: { ...prev.concept, name: trimmed },
      }));
    },
    [updateProject]
  );

  const deleteProject = useCallback(
    (id: string) => {
      setProjects((prev) => {
        const next = prev.filter((p) => p.id !== id);
        if (activeProjectId === id) {
          setActiveProjectId(next[0]?.id ?? null);
        }
        return next;
      });
    },
    [activeProjectId, setActiveProjectId]
  );

  const duplicateProject = useCallback(
    (id: string): StartupProject | null => {
      const source = projects.find((p) => p.id === id);
      if (!source) return null;
      const now = new Date().toISOString();
      const copy: StartupProject = {
        ...JSON.parse(JSON.stringify(source)),
        id: `proj-${Date.now()}`,
        name: `${source.name} (Copy)`,
        createdAt: now,
        updatedAt: now,
      };
      setProjects((prev) => [copy, ...prev]);
      setActiveProjectId(copy.id);
      return copy;
    },
    [projects, setActiveProjectId]
  );

  const importProject = useCallback(
    (project: StartupProject): StartupProject => {
      setProjects((prev) => [project, ...prev]);
      setActiveProjectId(project.id);
      return project;
    },
    [setActiveProjectId]
  );

  const updateProjectBranding = useCallback(
    (id: string, branding: BrandingData) => {
      updateProject(id, (prev) => ({ ...prev, branding }));
    },
    [updateProject]
  );

  const updateProjectResearch = useCallback(
    (id: string, marketResearch: MarketResearchData) => {
      updateProject(id, (prev) => ({ ...prev, marketResearch }));
    },
    [updateProject]
  );

  const updateProjectCanvas = useCallback(
    (id: string, businessCanvas: BusinessModelCanvasData) => {
      updateProject(id, (prev) => ({ ...prev, businessCanvas }));
    },
    [updateProject]
  );

  const updateProjectLaunchPlan = useCallback(
    (id: string, launchPlan: LaunchPlanData) => {
      updateProject(id, (prev) => ({ ...prev, launchPlan }));
    },
    [updateProject]
  );

  const saveCustomPrompt = useCallback(
    (prompt: Omit<PromptTemplate, 'id' | 'createdAt' | 'isCustom'>): PromptTemplate => {
      const created: PromptTemplate = {
        ...prompt,
        id: `custom-prompt-${Date.now()}`,
        isCustom: true,
        createdAt: new Date().toISOString(),
      };
      setCustomPrompts((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const deleteCustomPrompt = useCallback((id: string) => {
    setCustomPrompts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const exitSharedView = useCallback(() => {
    setSharedProject(null);
    setSharedError(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('share');
      url.searchParams.delete('sharedId');
      window.history.replaceState({}, '', url.toString());
    }
    setActiveView('dashboard');
  }, []);

  const cloneSharedProject = useCallback(() => {
    if (!sharedProject) return;
    const now = new Date().toISOString();
    const cloned: StartupProject = {
      ...JSON.parse(JSON.stringify(sharedProject)),
      id: `proj-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    setProjects((prev) => [cloned, ...prev]);
    setActiveProjectId(cloned.id);
    exitSharedView();
  }, [sharedProject, setActiveProjectId, exitSharedView]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? null,
    [projects, activeProjectId]
  );

  const prompts = useMemo(
    () => [...customPrompts, ...DEFAULT_PROMPT_TEMPLATES],
    [customPrompts]
  );

  const value: StudioContextValue = {
    projects,
    activeProject,
    activeProjectId,
    recentIdeas,
    prompts,
    theme,
    activeView,
    prefilledPrompt,
    aiConfigured,
    isHydrated,
    sharedProject,
    sharedError,
    setActiveView,
    setActiveProjectId,
    toggleTheme,
    consumePrefilledPrompt,
    usePromptInModule,
    addRecentIdeas,
    createProjectFromConcept,
    createBlankProject,
    updateProject,
    renameProject,
    deleteProject,
    duplicateProject,
    importProject,
    updateProjectBranding,
    updateProjectResearch,
    updateProjectCanvas,
    updateProjectLaunchPlan,
    saveCustomPrompt,
    deleteCustomPrompt,
    exitSharedView,
    cloneSharedProject,
    refreshAIHealth,
  };

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
};

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error('useStudio must be used inside StudioProvider');
  }
  return ctx;
}
