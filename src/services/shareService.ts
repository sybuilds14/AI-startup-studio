import LZString from 'lz-string';
import type { StartupProject } from '../types/startup';

export function encodeProjectShareUrl(project: StartupProject): string {
  const json = JSON.stringify(project);
  const compressed = LZString.compressToEncodedURIComponent(json);
  const baseUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';
  return `${baseUrl}?share=${compressed}`;
}

export function decodeProjectShareToken(token: string): StartupProject | null {
  try {
    const decompressed = LZString.decompressFromEncodedURIComponent(token);
    if (!decompressed) return null;
    const parsed = JSON.parse(decompressed) as StartupProject;
    if (!parsed || !parsed.id || !parsed.name || !parsed.concept) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function createServerShareLink(project: StartupProject): Promise<{
  shareId: string;
  url: string;
}> {
  const response = await fetch('/api/share', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project }),
  });
  const data = (await response.json()) as { shareId?: string; error?: string };
  if (!response.ok || !data.shareId) {
    throw new Error(data.error || 'Failed to publish share snapshot to server.');
  }
  const baseUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';
  return {
    shareId: data.shareId,
    url: `${baseUrl}?sharedId=${data.shareId}`,
  };
}

export async function fetchServerSharedProject(shareId: string): Promise<StartupProject> {
  const response = await fetch(`/api/share/${encodeURIComponent(shareId)}`);
  const data = (await response.json()) as { project?: StartupProject; error?: string };
  if (!response.ok || !data.project) {
    throw new Error(data.error || 'Shared project snapshot not found.');
  }
  return data.project;
}

export function exportProjectAsJson(project: StartupProject): void {
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  link.href = url;
  link.download = `${safeName || 'startup-plan'}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseImportedProjectJson(rawText: string): StartupProject {
  const parsed = JSON.parse(rawText) as Partial<StartupProject>;
  if (!parsed || !parsed.name || !parsed.concept) {
    throw new Error('Invalid AI Startup Studio JSON file. Missing required startup concept fields.');
  }
  const now = new Date().toISOString();
  return {
    id: `proj-${Date.now()}`,
    name: parsed.name,
    industry: parsed.industry || parsed.concept.industry || 'Technology',
    status: parsed.status || 'draft',
    concept: parsed.concept,
    branding: parsed.branding ?? null,
    marketResearch: parsed.marketResearch ?? null,
    businessCanvas: parsed.businessCanvas ?? null,
    launchPlan: parsed.launchPlan ?? null,
    createdAt: parsed.createdAt || now,
    updatedAt: now,
  };
}
