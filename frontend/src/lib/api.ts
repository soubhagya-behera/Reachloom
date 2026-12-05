import { healthSchema, type HealthResponse } from '../types/contracts';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE}/api/health`);
  if (!response.ok) throw new Error(`Health request failed: ${response.status}`);
  return healthSchema.parse(await response.json());
}
