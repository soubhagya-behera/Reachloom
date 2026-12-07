import { z } from 'zod';

export const healthSchema = z.object({
  status: z.literal('ok'),
  aiMode: z.enum(['deterministic', 'ollama_polished']),
  mailEnabled: z.boolean(),
  dbConnected: z.boolean(),
  startedAt: z.string(),
});
export type HealthResponse = z.infer<typeof healthSchema>;

export type FactKind = 'education' | 'experience' | 'skill' | 'interest';

export interface ProfileFact {
  id: string;
  kind: FactKind;
  label: string;
  detail: string | null;
  confidence: number;
  confirmed: boolean;
  normalizedLabel?: string;
  extractionBatchId?: string | null;
  conflictsWithFactId?: string | null;
}

export interface CvExtractionBatch {
  id: string;
  fileName: string | null;
  fileType?: string | null;
  totalExtracted: number;
  addedCount: number;
  duplicatesSkipped: number;
  conflicts: number;
  createdAt: string;
}

export interface Profile {
  id: string;
  name?: string | null;
  headline: string;
  location: string | null;
  summary: string | null;
  source: 'manual' | 'resume' | 'mixed';
  facts: ProfileFact[];
  extractionBatches?: CvExtractionBatch[];
}

export interface Evidence {
  id: string;
  type: string;
  title: string;
  url: string;
  capturedAt: string;
  snippet: string | null;
}

export interface FounderSummary {
  id: string;
  name: string;
  role: string;
}

export interface StartupSummary {
  id: string;
  name: string;
  sector: string;
  stage: string | null;
  location: string | null;
  description: string;
  founders: FounderSummary[];
  source: Evidence | null;
}

export interface FounderDetail {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  experience: string | null;
  background: string | null;
  startup: StartupSummary;
  source: Evidence | null;
  emails: {
    id: string;
    email: string;
    status: string;
    confidence: number;
    note: string | null;
    source: Evidence | null;
  }[];
  emailNote: string;
}

export interface MatchReason {
  factor: string;
  label: string;
  weight: number;
  evidenceId: string | null;
  evidence: Evidence | null;
}

export interface MatchItem {
  founderId: string;
  founderName: string;
  role: string;
  startupId: string;
  startupName: string;
  sector: string;
  stage: string | null;
  location: string | null;
  score: number;
  reasons: MatchReason[];
  explanation: string;
}

export interface Draft {
  id: string;
  founderId: string;
  subject: string;
  body: string;
  version: number;
  mode: 'template' | 'ollama_polished';
  status: 'drafted' | 'test_sent' | 'contacted' | 'replied' | 'follow_up';
  createdAt?: string;
  updatedAt?: string;
  founder?: FounderSummary & {
    source?: Evidence | null;
    startup?: { name: string; sector: string; source?: Evidence | null };
  };
  grounding?: { claim: string; evidenceId: string | null }[];
  existingDraft?: boolean;
}

export interface OutreachEvent {
  id: string;
  founderId: string;
  founderName: string | null;
  startupName: string | null;
  type: Draft['status'];
  occurredAt: string;
  note: string | null;
}
