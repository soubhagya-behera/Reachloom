import { healthSchema, type Draft, type FounderDetail, type HealthResponse, type MatchItem, type OutreachEvent, type Profile, type StartupSummary } from '../types/contracts';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(payload?.error?.message ?? `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE}/api/health`);
  if (!response.ok) throw new Error(`Health request failed: ${response.status}`);
  return healthSchema.parse(await response.json());
}

export const api = {
  getProfile: () => request<Profile>('/api/profile'),
  createProfile: (input: { headline: string; location?: string; facts: { kind: string; label: string; detail?: string }[] }) =>
    request<Profile>('/api/profile', { method: 'POST', body: JSON.stringify(input) }),
  uploadResume: (file: File) => {
    const body = new FormData();
    body.append('file', file);
    return fetch(`${API_BASE}/api/profile/resume`, { method: 'POST', credentials: 'include', body })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Upload failed (${response.status})`);
        return (await response.json()) as { profile: Profile; retainedFile: boolean };
      });
  },
  addFact: (fact: { kind: string; label: string; detail?: string }) =>
    request('/api/profile/facts', { method: 'POST', body: JSON.stringify(fact) }),
  confirmFact: (id: string) =>
    request(`/api/profile/facts/${id}`, { method: 'PATCH', body: JSON.stringify({ confirmed: true }) }),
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
