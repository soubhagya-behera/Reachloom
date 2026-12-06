import { healthSchema, type Draft, type FounderDetail, type HealthResponse, type MatchItem, type OutreachEvent, type Profile, type ProfileFact, type StartupSummary } from '../types/contracts';

// Local development goes through the Vite `/api` proxy (see vite.config.ts),
// so the default base is empty (same-origin relative URLs, no CORS dependency).
// Set VITE_API_URL only for split deployments where the API runs on another
// origin. Trailing slashes are trimmed so `http://host:4000/` cannot produce
// double-slash paths like `//api/profile`.
const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

export const CONNECTION_ERROR_MESSAGE =
  'Could not reach the Reachloom API server. Start the backend (npm run dev:backend) and try again.';

export function isConnectionError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return message.includes('Could not reach the Reachloom API');
}

// The backend reports workspace resolution on every /api response via
// `x-reachloom-workspace: restored|created` (session.ts). It carries no
// identifier and is not a credential. Preserving it (and the HTTP status) on
// errors lets callers distinguish "valid session, no profile yet" (restored)
// from "cookie lost/expired, fresh workspace issued" (created) — without
// ever reading cookie values.
export type WorkspaceStatus = 'created' | 'restored';

export class ApiError extends Error {
  readonly status: number;
  readonly workspaceStatus?: WorkspaceStatus;

  constructor(message: string, status: number, workspaceStatus?: WorkspaceStatus) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.workspaceStatus = workspaceStatus;
  }
}

function workspaceStatusOf(response: Response): WorkspaceStatus | undefined {
  const value = typeof response.headers?.get === 'function' ? response.headers.get('x-reachloom-workspace') : null;
  return value === 'created' || value === 'restored' ? value : undefined;
}

export function workspaceStatusOfError(error: unknown): WorkspaceStatus | undefined {
  return error instanceof ApiError ? error.workspaceStatus : undefined;
}

export function httpStatusOfError(error: unknown): number | undefined {
  return error instanceof ApiError ? error.status : undefined;
}

function connectionError(): Error {
  return new Error(CONNECTION_ERROR_MESSAGE);
}

async function serverErrorMessage(response: Response, fallback: string): Promise<string> {
  const payload = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
  return payload?.error?.message ?? fallback;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: 'include',
      headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
    });
  } catch {
    // Network-level failure (server down, wrong host/port, blocked request).
    // HTTP errors below keep the server's own message (e.g. "No profile...").
    throw connectionError();
  }
  if (!response.ok) {
    throw new ApiError(await serverErrorMessage(response, `Request failed (${response.status})`), response.status, workspaceStatusOf(response));
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function fetchHealth(): Promise<HealthResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/health`);
  } catch {
    throw connectionError();
  }
  if (!response.ok) throw new Error(`Health request failed: ${response.status}`);
  return healthSchema.parse(await response.json());
}

export const api = {
  getProfile: () => request<Profile>('/api/profile'),
  createProfile: (input: { name?: string; headline: string; location?: string; facts: { kind: string; label: string; detail?: string }[] }) =>
    request<Profile>('/api/profile', { method: 'POST', body: JSON.stringify(input) }),
  updateProfile: (input: { name?: string | null; headline?: string; location?: string | null }) =>
    request<Profile>('/api/profile', { method: 'PATCH', body: JSON.stringify(input) }),
  uploadResume: async (file: File) => {
    const body = new FormData();
    body.append('file', file);
    let response: Response;
    try {
      response = await fetch(`${API_BASE}/api/profile/resume`, { method: 'POST', credentials: 'include', body });
    } catch {
      throw connectionError();
    }
    if (!response.ok) throw new ApiError(await serverErrorMessage(response, `Upload failed (${response.status})`), response.status, workspaceStatusOf(response));
    return (await response.json()) as {
      profile: Profile;
      batch?: { id: string; fileName?: string | null; fileType?: string | null; totalExtracted: number; addedCount: number; duplicatesSkipped: number; conflicts: number; createdAt?: string };
      addedCount?: number;
      duplicatesSkipped?: number;
      conflictCount?: number;
      retainedFile: boolean;
    };
  },
  addFact: (fact: { kind: string; label: string; detail?: string }) =>
    request('/api/profile/facts', { method: 'POST', body: JSON.stringify(fact) }),
  confirmFact: (id: string) =>
    request(`/api/profile/facts/${id}`, { method: 'PATCH', body: JSON.stringify({ confirmed: true }) }),
  updateFact: (id: string, patch: { label?: string; kind?: string }) =>
    request<ProfileFact>(`/api/profile/facts/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  deleteFact: (id: string) => request<void>(`/api/profile/facts/${id}`, { method: 'DELETE' }),
  listStartups: (search = '') => request<{ items: StartupSummary[]; total: number }>(`/api/startups?limit=100${search ? `&search=${encodeURIComponent(search)}` : ''}`),
  getFounder: (id: string) => request<FounderDetail>(`/api/founders/${id}`),
  getMatches: () => request<{ items: MatchItem[]; page: number; limit: number; total: number }>('/api/matches?limit=50&page=1'),
  generateDraft: (founderId: string) =>
    request<Draft>('/api/drafts/generate', { method: 'POST', body: JSON.stringify({ founderId, tone: 'concise' }) }),
  listDrafts: () => request<Draft[]>('/api/drafts'),
  updateDraft: (id: string, subject: string, body: string) =>
    request<Draft>(`/api/drafts/${id}`, { method: 'PATCH', body: JSON.stringify({ subject, body }) }),
  testSend: (id: string, to: string) =>
    request<{ sent: boolean; mode: string; preview?: { subject: string; body: string } }>(`/api/drafts/${id}/test-send`, {
      method: 'POST',
      body: JSON.stringify({ to }),
    }),
  listEvents: () => request<OutreachEvent[]>('/api/outreach/events'),
  setState: (founderId: string, state: string) =>
    request(`/api/outreach/${founderId}/state`, { method: 'PATCH', body: JSON.stringify({ state }) }),
};
