import { Prisma, type FactKind, type ProfileFact } from '@prisma/client';
import { prisma } from '../db/client.js';
import { HttpError } from '../errors.js';
import { extractFactsFromText, type ExtractedFact } from './extractionService.js';
import type { CreateProfileInput, FactInput, FactUpdateInput, UpdateProfileInput } from '../contracts.js';

function trimLabel(label: string): string {
  return label.trim();
}

// Canonical dedupe key for a fact label: trimmed, whitespace-collapsed,
// lowercased, trailing punctuation removed, and known equivalent labels
// folded together (nodejs / node js -> node.js, postgres -> postgresql).
// Display labels keep their original capitalization; this key is only used
// for duplicate detection and the (profileId, kind, normalizedLabel) unique.
const LABEL_ALIASES = new Map<string, string>([
  ['nodejs', 'node.js'],
  ['node js', 'node.js'],
  ['postgres', 'postgresql'],
]);

export function canonicalLabel(label: string): string {
  const base = label.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[\s,;:.]+$/, '');
  return LABEL_ALIASES.get(base) ?? base;
}

function dedupKey(kind: string, label: string): string {
  return `${kind}:${canonicalLabel(label)}`;
}

function nullIfBlank(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed ? trimmed : null;
}

type StructuredFactLike = {
  organization?: string | null;
  category?: string | null;
  employmentType?: string | null;
  description?: string | null;
  grade?: string | null;
  location?: string | null;
  url?: string | null;
  startLabel?: string | null;
  endLabel?: string | null;
  technologies?: string[] | null;
};

function structuredFields(fact: StructuredFactLike) {
  return {
    organization: nullIfBlank(fact.organization),
    category: nullIfBlank(fact.category),
    employmentType: nullIfBlank(fact.employmentType),
    description: nullIfBlank(fact.description),
    grade: nullIfBlank(fact.grade),
    location: nullIfBlank(fact.location),
    url: nullIfBlank(fact.url),
    startLabel: nullIfBlank(fact.startLabel),
    endLabel: nullIfBlank(fact.endLabel),
    technologies: fact.technologies?.map((item) => item.trim()).filter(Boolean) ?? [],
  };
}

// The stored label stays the canonical identity used by dedupe/conflict
// detection. For organisation-bearing kinds the label composes title +
// organisation (e.g. "Frontend Engineer Intern at Acme", matching the
// historical full-line labels) so the same role at a different company is a
// distinct record flagged as a conflict, not a silent duplicate.
function composeLabel(kind: string, label: string, organization?: string | null): string {
  const title = trimLabel(label);
  const org = nullIfBlank(organization);
  if (!org || title.toLowerCase().includes(org.toLowerCase())) return title;
  if (kind === 'experience') return `${title} at ${org}`;
  if (kind === 'education' || kind === 'opensource') return `${title}, ${org}`;
  return title;
}

// Filenames are untrusted, potentially sensitive metadata. Only the basename
// is ever persisted (never logged, never used as a filesystem path): strip
// any directory components (both separators), control characters, and cap
// the length to the column width.
export function sanitizeBatchFileName(name: string | undefined | null): string | null {
  if (!name) return null;
  const base = name.replace(/\\/g, '/').split('/').pop() ?? '';
  const withoutControls = [...base].filter((char) => {
    const code = char.codePointAt(0) ?? 0;
    return code >= 0x20 && code !== 0x7f;
  }).join('');
  const cleaned = withoutControls.trim().slice(0, 120);
  return cleaned.length > 0 ? cleaned : null;
}

const CONFLICT_STOPWORDS = new Set(['at', 'the', 'in', 'of', 'and', 'a', 'an', 'for']);

export function factTokenSet(label: string): Set<string> {
  const tokens = new Set<string>();
  for (const raw of canonicalLabel(label).split(/[^a-z0-9+#]+/)) {
    if (raw.length > 2 && !CONFLICT_STOPWORDS.has(raw)) tokens.add(raw);
  }
  return tokens;
}

// A proposed fact conflicts with a confirmed fact of the same kind when
// their token sets overlap substantially (Jaccard >= 0.5) without being the
// same fact — e.g. "Frontend Engineer Intern at Acme" vs the same role "at
// Globex". The confirmed fact is never touched; the proposal is flagged for
// explicit user resolution.
export function findConflictTarget(
  candidate: { kind: string; label: string },
  confirmed: ProfileFact[],
): ProfileFact | null {
  const candidateTokens = factTokenSet(candidate.label);
  if (candidateTokens.size < 2) return null;
  let best: ProfileFact | null = null;
  let bestScore = 0.5;
  for (const fact of confirmed) {
    if (fact.kind !== candidate.kind) continue;
    const tokens = factTokenSet(fact.label);
    if (tokens.size < 2) continue;
    let intersection = 0;
    for (const token of candidateTokens) if (tokens.has(token)) intersection += 1;
    const union = candidateTokens.size + tokens.size - intersection;
    const score = union === 0 ? 0 : intersection / union;
    if (score >= bestScore && (score > bestScore || (best !== null && fact.createdAt < best.createdAt))) {
      best = fact;
      bestScore = score;
    }
  }
  return best;
}

export async function findProfileBySession(sessionId: string) {
  return prisma.userProfile.findUnique({
    where: { sessionId },
    include: { facts: { orderBy: { createdAt: 'asc' } } },
  });
}

export async function requireProfile(sessionId: string) {
  const profile = await findProfileBySession(sessionId);
  if (!profile) throw new HttpError(404, 'NOT_FOUND', 'No profile for this session');
  return profile;
}

export async function getProfile(sessionId: string) {
  const profile = await requireProfile(sessionId);
  const batches = await prisma.cvExtractionBatch.findMany({
    where: { profileId: profile.id },
    orderBy: { createdAt: 'desc' },
  });
  return {
    ...profile,
    extractionBatches: batches.map((batch) => ({
      id: batch.id,
      fileName: batch.fileName,
      // The upload pipeline accepts PDF only, so the type is never in doubt.
      fileType: 'PDF',
      totalExtracted: batch.totalExtracted,
      addedCount: batch.addedCount,
      duplicatesSkipped: batch.duplicatesSkipped,
      conflicts: batch.conflicts,
      createdAt: batch.createdAt,
    })),
  };
}

function nullableText(value: string | null | undefined): string | null | undefined {
  if (value === undefined) return undefined;
  const trimmed = value?.trim() ?? '';
  return trimmed ? trimmed : null;
}

export async function updateProfile(sessionId: string, patch: UpdateProfileInput) {
  const profile = await requireProfile(sessionId);
  return prisma.userProfile.update({
    where: { id: profile.id },
    data: {
      name: nullableText(patch.name),
      headline: patch.headline?.trim() ? patch.headline.trim() : undefined,
      location: nullableText(patch.location),
      summary: patch.summary === undefined ? undefined : nullableText(patch.summary),
    },
    include: { facts: { orderBy: { createdAt: 'asc' } } },
  });
}

type FactWithConfidence = FactInput & { confidence?: number };

// One workspace owns one profile. Creating a profile when none exists makes
// it; when one already exists, personal information is updated in place and
// any facts not already present (by canonical key) are merged in as
// confirmed — existing facts, drafts and history are never replaced.
export async function createProfile(
  sessionId: string,
  input: Omit<CreateProfileInput, 'facts'> & { facts: FactWithConfidence[] },
): Promise<{ profile: Awaited<ReturnType<typeof findProfileBySession>>; created: boolean }> {
  return createProfileOnce(sessionId, input, true);
}

async function createProfileOnce(
  sessionId: string,
  input: Omit<CreateProfileInput, 'facts'> & { facts: FactWithConfidence[] },
  allowRetry: boolean,
): Promise<{ profile: Awaited<ReturnType<typeof findProfileBySession>>; created: boolean }> {
  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.userProfile.findUnique({ where: { sessionId }, include: { facts: true } });
      if (!existing) {
        const seen = new Set<string>();
        const facts = input.facts.filter((fact) => {
          const key = dedupKey(fact.kind, fact.label);
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        const profile = await tx.userProfile.create({
          data: {
            sessionId,
            name: input.name ?? null,
            headline: input.headline,
            location: input.location,
            summary: input.summary,
            source: 'manual',
            facts: {
              create: facts.map((fact: FactWithConfidence) => ({
                kind: fact.kind as FactKind,
                label: composeLabel(fact.kind, fact.label, fact.organization),
                normalizedLabel: canonicalLabel(composeLabel(fact.kind, fact.label, fact.organization)),
                detail: fact.detail,
                ...structuredFields(fact),
                confidence: Math.min(1, Math.max(0, fact.confidence ?? 1)),
                confirmed: true,
              })),
            },
          },
          include: { facts: { orderBy: { createdAt: 'asc' } } },
        });
        return { profile, created: true };
      }

      await tx.userProfile.update({
        where: { id: existing.id },
        data: {
          name: input.name?.trim() ? input.name.trim() : existing.name,
          headline: input.headline,
          location: input.location?.trim() ? input.location.trim() : existing.location,
          summary: input.summary?.trim() ? input.summary.trim() : existing.summary,
        },
      });
      const present = new Set(existing.facts.map((fact) => `${fact.kind}:${canonicalLabel(fact.normalizedLabel)}`));
      const toAdd = input.facts.filter((fact) => {
        const key = dedupKey(fact.kind, fact.label);
        if (present.has(key)) return false;
        present.add(key);
        return true;
      });
      if (toAdd.length > 0) {
        await tx.profileFact.createMany({
          data: toAdd.map((fact) => ({
            profileId: existing.id,
            kind: fact.kind as FactKind,
            label: composeLabel(fact.kind, fact.label, fact.organization),
            normalizedLabel: canonicalLabel(composeLabel(fact.kind, fact.label, fact.organization)),
            detail: fact.detail,
            ...structuredFields(fact),
            confidence: 1,
            confirmed: true,
          })),
        });
      }
      const profile = await tx.userProfile.findUniqueOrThrow({
        where: { id: existing.id },
        include: { facts: { orderBy: { createdAt: 'asc' } } },
      });
      return { profile, created: false };
    });
  } catch (error) {
    // A concurrent first-create for the same workspace hit the unique
    // sessionId constraint; retrying takes the merge path above.
    if (allowRetry && error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return createProfileOnce(sessionId, input, false);
    }
    throw error;
  }
}

// CV upload lifecycle: extraction lands on the workspace's single profile as
// proposed facts in a tracked batch. Exact canonical duplicates of confirmed
// or pending facts are skipped; probable updates to confirmed facts are
// flagged as conflicts for explicit resolution; nothing confirmed is ever
// removed or overwritten by an upload.
export async function ingestResumeText(sessionId: string, text: string, fileName?: string | null) {
  const extracted: ExtractedFact[] = extractFactsFromText(text);
  return prisma.$transaction(async (tx) => {
    let profile = await tx.userProfile.findUnique({ where: { sessionId } });
    if (!profile) {
      profile = await tx.userProfile.create({
        data: {
          sessionId,
          headline: 'Resume background',
          summary: 'Extracted from the uploaded CV. Only normalized facts are retained.',
          source: 'resume',
        },
      });
    } else if (profile.source === 'manual') {
      profile = await tx.userProfile.update({ where: { id: profile.id }, data: { source: 'mixed' } });
    }

    const batch = await tx.cvExtractionBatch.create({
      data: { profileId: profile.id, fileName: sanitizeBatchFileName(fileName), totalExtracted: extracted.length },
    });

    const existing = await tx.profileFact.findMany({ where: { profileId: profile.id } });
    const seenCanonical = new Set(existing.map((fact) => `${fact.kind}:${canonicalLabel(fact.normalizedLabel)}`));
    const confirmed = existing.filter((fact) => fact.confirmed);

    const candidateRows: Prisma.ProfileFactCreateManyInput[] = [];
    for (const fact of extracted) {
      const key = dedupKey(fact.kind, fact.label);
      if (seenCanonical.has(key)) continue;
      seenCanonical.add(key);
      const target = findConflictTarget(fact, confirmed);
      candidateRows.push({
        profileId: profile.id,
        kind: fact.kind as FactKind,
        label: trimLabel(fact.label),
        normalizedLabel: canonicalLabel(fact.label),
        ...structuredFields(fact),
        confidence: Math.min(1, Math.max(0, fact.confidence)),
        confirmed: false,
        extractionBatchId: batch.id,
        conflictsWithFactId: target?.id ?? null,
      });
    }

    const inserted = candidateRows.length > 0
      ? await tx.profileFact.createManyAndReturn({
          data: candidateRows,
          skipDuplicates: true,
          select: { id: true, conflictsWithFactId: true },
        })
      : [];
    const addedCount = inserted.length;
    // Includes existing/intra-upload duplicates and any unique-key conflicts
    // skipped by the bulk insert during a concurrent upload.
    const duplicatesSkipped = extracted.length - addedCount;
    const conflictCount = inserted.filter((fact) => fact.conflictsWithFactId !== null).length;

    const updatedBatch = await tx.cvExtractionBatch.update({
      where: { id: batch.id },
      data: { addedCount, duplicatesSkipped, conflicts: conflictCount },
    });
    const fullProfile = await tx.userProfile.findUniqueOrThrow({
      where: { id: profile.id },
      include: { facts: { orderBy: { createdAt: 'asc' } } },
    });
    return { profile: fullProfile, batch: updatedBatch, addedCount, duplicatesSkipped, conflictCount };
  }, { maxWait: 5000, timeout: 15000 });
}

export async function addFact(sessionId: string, fact: FactInput) {
  const profile = await requireProfile(sessionId);
  const label = composeLabel(fact.kind, fact.label, fact.organization);
  const canonical = canonicalLabel(label);
  const existing = await prisma.profileFact.findMany({
    where: { profileId: profile.id, kind: fact.kind as FactKind },
    select: { normalizedLabel: true },
  });
  if (existing.some((item) => canonicalLabel(item.normalizedLabel) === canonical)) {
    throw new HttpError(409, 'CONFLICT', 'That fact already exists on this profile');
  }
  try {
    return await prisma.profileFact.create({
      data: {
        profileId: profile.id,
        kind: fact.kind as FactKind,
        label,
        normalizedLabel: canonical,
        detail: fact.detail,
        ...structuredFields(fact),
        confidence: 1,
        confirmed: true,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new HttpError(409, 'CONFLICT', 'That fact already exists on this profile');
    }
    throw error;
  }
}

async function ownedFact(sessionId: string, factId: string) {
  const profile = await requireProfile(sessionId);
  const fact = await prisma.profileFact.findFirst({ where: { id: factId, profileId: profile.id } });
  if (!fact) throw new HttpError(404, 'NOT_FOUND', 'Fact not found');
  return { profile, fact };
}

export async function updateFact(sessionId: string, factId: string, patch: FactUpdateInput) {
  const { profile, fact } = await ownedFact(sessionId, factId);
  const nextKind = patch.kind ?? fact.kind;
  const nextLabel = patch.label ? composeLabel(nextKind, patch.label, patch.organization ?? fact.organization) : fact.label;
  const canonical = canonicalLabel(nextLabel);

  const siblings = await prisma.profileFact.findMany({
    where: { profileId: profile.id, kind: nextKind },
    select: { id: true, normalizedLabel: true },
  });
  if (siblings.some((item) => item.id !== fact.id && canonicalLabel(item.normalizedLabel) === canonical)) {
    throw new HttpError(409, 'CONFLICT', 'That fact already exists on this profile');
  }

  // Confirming a conflict proposal is the explicit resolution: the proposed
  // fact becomes confirmed and the confirmed fact it flagged is replaced in
  // the same transaction. Rejecting the proposal (DELETE) leaves the
  // confirmed fact untouched.
  const replacing = patch.confirmed === true && fact.conflictsWithFactId !== null && fact.conflictsWithFactId !== fact.id;

  let conflictsWithFactId: string | null | undefined;
  if (!fact.confirmed && patch.confirmed !== true) {
    // Editing a still-proposed fact re-evaluates its conflict flag.
    const confirmed = await prisma.profileFact.findMany({
      where: { profileId: profile.id, confirmed: true },
    });
    conflictsWithFactId = findConflictTarget({ kind: nextKind, label: nextLabel }, confirmed)?.id ?? null;
  } else if (patch.confirmed === true) {
    conflictsWithFactId = null;
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const updated = await tx.profileFact.update({
        where: { id: fact.id },
        data: {
          kind: nextKind,
          label: nextLabel,
          normalizedLabel: canonical,
          detail: patch.detail,
          ...(patch.organization !== undefined ? { organization: nullIfBlank(patch.organization) } : {}),
          ...(patch.category !== undefined ? { category: nullIfBlank(patch.category) } : {}),
          ...(patch.employmentType !== undefined ? { employmentType: nullIfBlank(patch.employmentType) } : {}),
          ...(patch.description !== undefined ? { description: nullIfBlank(patch.description) } : {}),
          ...(patch.grade !== undefined ? { grade: nullIfBlank(patch.grade) } : {}),
          ...(patch.location !== undefined ? { location: nullIfBlank(patch.location) } : {}),
          ...(patch.url !== undefined ? { url: nullIfBlank(patch.url) } : {}),
          ...(patch.startLabel !== undefined ? { startLabel: nullIfBlank(patch.startLabel) } : {}),
          ...(patch.endLabel !== undefined ? { endLabel: nullIfBlank(patch.endLabel) } : {}),
          ...(patch.technologies !== undefined ? { technologies: patch.technologies.map((item) => item.trim()).filter(Boolean) } : {}),
          confirmed: patch.confirmed,
          confidence: patch.confirmed ? 1 : undefined,
          conflictsWithFactId,
        },
      });
      if (replacing && fact.conflictsWithFactId) {
        await tx.profileFact.deleteMany({ where: { id: fact.conflictsWithFactId, profileId: profile.id } });
      }
      return updated;
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new HttpError(409, 'CONFLICT', 'That fact already exists on this profile');
    }
    throw error;
  }
}

export async function deleteFact(sessionId: string, factId: string): Promise<void> {
  await ownedFact(sessionId, factId);
  await prisma.profileFact.delete({ where: { id: factId } });
}

