import type { PromptTemplate, StartupConcept, StartupProject } from '../types/startup';

const DB_NAME = 'ai_startup_studio_db';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_PROMPTS = 'custom_prompts';
const STORE_IDEAS = 'recent_ideas';

const LS_PROJECTS_KEY = 'ai_startup_studio_projects_v1';
const LS_PROMPTS_KEY = 'ai_startup_studio_prompts_v1';
const LS_IDEAS_KEY = 'ai_startup_studio_ideas_v1';
const LS_THEME_KEY = 'ai_startup_studio_theme';
const LS_ACTIVE_ID_KEY = 'ai_startup_studio_active_project';

function hasIndexedDB(): boolean {
  return typeof indexedDB !== 'undefined';
}

let cachedDbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (cachedDbPromise) {
    return cachedDbPromise;
  }
  cachedDbPromise = new Promise((resolve, reject) => {
    if (!hasIndexedDB()) {
      cachedDbPromise = null;
      reject(new Error('IndexedDB not available'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_PROMPTS)) {
        db.createObjectStore(STORE_PROMPTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_IDEAS)) {
        db.createObjectStore(STORE_IDEAS, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      cachedDbPromise = null;
      reject(request.error ?? new Error('Failed to open IndexedDB'));
    };
  });
  return cachedDbPromise;
}

async function idbGetAll<T>(storeName: string, lsFallbackKey: string): Promise<T[]> {
  try {
    const db = await openDatabase();
    return await new Promise<T[]>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? (req.result as T[]) : []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(lsFallbackKey);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
}

async function idbReplaceAll<T>(storeName: string, lsFallbackKey: string, items: T[]): Promise<void> {
  try {
    localStorage.setItem(lsFallbackKey, JSON.stringify(items));
  } catch {
    // Ignore quota limits on secondary mirror
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.clear();
      for (const item of items) {
        store.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback already saved to localStorage
  }
}

export async function loadProjects(): Promise<StartupProject[]> {
  const items = await idbGetAll<StartupProject>(STORE_PROJECTS, LS_PROJECTS_KEY);
  return items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export async function saveProjects(projects: StartupProject[]): Promise<void> {
  await idbReplaceAll(STORE_PROJECTS, LS_PROJECTS_KEY, projects);
}

export async function loadCustomPrompts(): Promise<PromptTemplate[]> {
  return idbGetAll<PromptTemplate>(STORE_PROMPTS, LS_PROMPTS_KEY);
}

export async function saveCustomPrompts(prompts: PromptTemplate[]): Promise<void> {
  await idbReplaceAll(STORE_PROMPTS, LS_PROMPTS_KEY, prompts);
}

export async function loadRecentIdeas(): Promise<StartupConcept[]> {
  return idbGetAll<StartupConcept>(STORE_IDEAS, LS_IDEAS_KEY);
}

export async function saveRecentIdeas(ideas: StartupConcept[]): Promise<void> {
  await idbReplaceAll(STORE_IDEAS, LS_IDEAS_KEY, ideas.slice(0, 12));
}

export function getSavedTheme(): 'light' | 'dark' {
  try {
    const stored = localStorage.getItem(LS_THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(LS_THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function getSavedActiveProjectId(): string | null {
  try {
    return localStorage.getItem(LS_ACTIVE_ID_KEY);
  } catch {
    return null;
  }
}

export function saveActiveProjectId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(LS_ACTIVE_ID_KEY, id);
    } else {
      localStorage.removeItem(LS_ACTIVE_ID_KEY);
    }
  } catch {
    // ignore
  }
}
