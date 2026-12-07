import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Award, Briefcase, Check, Circle, CodeXml, ExternalLink, FileText, FileUp, FolderGit2, GitPullRequest, GraduationCap, Pencil, Plus, RefreshCw, RotateCcw, Sparkles, Tag, Trash2, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { api, httpStatusOfError, isConnectionError, workspaceStatusOfError } from '../lib/api';
import { SAMPLE_PROFILE } from '../lib/sampleProfile';
import type { CvExtractionBatch, FactInputPayload, FactKind, Profile, ProfileFact } from '../types/contracts';
import { Badge, Button, Input, Label, Section, Skeleton, StateMessage, Textarea } from '../components/ui';

type FormValues = { name: string; headline: string; location: string };

const EMPTY_FORM: FormValues = { name: '', headline: '', location: '' };

// Non-sensitive marker only (no token, no workspace id): remembers that this
// browser previously had a Reachloom workspace, so a later visit that finds
// no profile can honestly say the workspace was lost (cookies/storage
// cleared or the 180-day workspace expired) instead of silently starting
// over. The workspace credential itself lives only in the HttpOnly cookie.
const WORKSPACE_SEEN_KEY = 'reachloom_workspace_seen';

function readWorkspaceSeen(): boolean {
  try {
    return window.localStorage.getItem(WORKSPACE_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function writeWorkspaceSeen(value: boolean): void {
  try {
    if (value) window.localStorage.setItem(WORKSPACE_SEEN_KEY, '1');
    else window.localStorage.removeItem(WORKSPACE_SEEN_KEY);
  } catch {
    return;
  }
}

const FACT_GROUPS: { kind: FactKind; title: string; icon: typeof GraduationCap; emptyText: string; placeholder: string }[] = [
  { kind: 'education', title: 'Education', icon: GraduationCap, emptyText: 'No education yet — add your degree, institution or qualification.', placeholder: 'e.g. B.Tech in Computer Science' },
  { kind: 'experience', title: 'Experience', icon: Briefcase, emptyText: 'No experience yet — add companies, roles or internships.', placeholder: 'e.g. Frontend engineer intern' },
  { kind: 'project', title: 'Projects', icon: FolderGit2, emptyText: 'No projects yet — add a project you have built or shipped.', placeholder: 'e.g. Reachloom' },
  { kind: 'skill', title: 'Skills', icon: CodeXml, emptyText: 'No skills yet — add the capabilities you work with.', placeholder: 'e.g. TypeScript' },
  { kind: 'certification', title: 'Certifications', icon: Award, emptyText: 'No certifications yet — add a credential to showcase it.', placeholder: 'e.g. AWS Certified Cloud Practitioner' },
  { kind: 'interest', title: 'Interests', icon: Tag, emptyText: 'No interests yet — add topics you follow or want to explore.', placeholder: 'e.g. consumer AI' },
  { kind: 'opensource', title: 'Open-source contributions', icon: GitPullRequest, emptyText: 'No open-source contributions yet — add a contribution or repository.', placeholder: 'e.g. facebook/react' },
];

const KIND_LABELS: Record<FactKind, string> = {
  education: 'Education',
  experience: 'Experience',
  project: 'Project',
  skill: 'Skill',
  certification: 'Certification',
  interest: 'Interest',
  opensource: 'Open-source',
};

type FactFormFields = {
  label: string;
  organization: string;
  category: string;
  employmentType: string;
  description: string;
  grade: string;
  location: string;
  url: string;
  startLabel: string;
  endLabel: string;
  technologies: string;
};

function emptyFactFields(): FactFormFields {
  return { label: '', organization: '', category: '', employmentType: '', description: '', grade: '', location: '', url: '', startLabel: '', endLabel: '', technologies: '' };
}

function factToFields(fact: ProfileFact): FactFormFields {
  return {
    label: fact.label,
    organization: fact.organization ?? '',
    category: fact.category ?? '',
    employmentType: fact.employmentType ?? '',
    description: fact.description ?? '',
    grade: fact.grade ?? '',
    location: fact.location ?? '',
    url: fact.url ?? '',
    startLabel: fact.startLabel ?? '',
    endLabel: fact.endLabel ?? '',
    technologies: (fact.technologies ?? []).join(', '),
  };
}

const STRUCTURED_STRING_KEYS = ['organization', 'category', 'employmentType', 'description', 'grade', 'location', 'url', 'startLabel', 'endLabel'] as const;

function fieldsToPayload(kind: FactKind, fields: FactFormFields): FactInputPayload {
  const payload: Record<string, unknown> = { kind, label: fields.label.trim() };
  for (const key of STRUCTURED_STRING_KEYS) {
    const value = fields[key].trim();
    if (value) payload[key] = value;
  }
  const technologies = fields.technologies.split(',').map((item) => item.trim()).filter(Boolean);
  if (technologies.length > 0) payload.technologies = technologies;
  return payload as unknown as FactInputPayload;
}

// For edits, also send cleared fields (empty string → null server-side) when
// the saved fact previously had a value, so clearing a field actually saves.
function editFieldsToPayload(kind: FactKind, fields: FactFormFields, base: ProfileFact): FactInputPayload {
  const payload = fieldsToPayload(kind, fields) as unknown as Record<string, unknown>;
  for (const key of STRUCTURED_STRING_KEYS) {
    if (!(key in payload) && base[key]) payload[key] = '';
  }
  if (!('technologies' in payload) && (base.technologies?.length ?? 0) > 0) payload.technologies = [];
  return payload as unknown as FactInputPayload;
}

const FACT_FIELD_CONFIG: Record<FactKind, { key: Exclude<keyof FactFormFields, 'label'>; label: string; placeholder?: string; textarea?: boolean }[]> = {
  education: [
    { key: 'organization', label: 'Institution', placeholder: 'e.g. IIT Delhi' },
    { key: 'grade', label: 'Grade / CGPA', placeholder: 'e.g. 8.7' },
    { key: 'startLabel', label: 'Start year', placeholder: 'e.g. 2020' },
    { key: 'endLabel', label: 'End year', placeholder: 'e.g. 2024' },
  ],
  experience: [
    { key: 'organization', label: 'Company', placeholder: 'e.g. Acme Technologies' },
    { key: 'employmentType', label: 'Employment type', placeholder: 'e.g. Full-time, Internship' },
    { key: 'location', label: 'Location', placeholder: 'e.g. Pune, India' },
    { key: 'startLabel', label: 'Start', placeholder: 'e.g. Jan 2023' },
    { key: 'endLabel', label: 'End', placeholder: 'e.g. Present' },
    { key: 'description', label: 'Responsibilities and achievements', textarea: true, placeholder: 'What you worked on and what you achieved…' },
  ],
  project: [
    { key: 'description', label: 'Description', textarea: true, placeholder: 'What the project does and why it matters…' },
    { key: 'technologies', label: 'Technologies (comma-separated)', placeholder: 'React, TypeScript, PostgreSQL' },
    { key: 'url', label: 'Repository / demo URL', placeholder: 'https://github.com/…' },
  ],
  skill: [{ key: 'category', label: 'Group (optional)', placeholder: 'e.g. Languages' }],
  certification: [
    { key: 'organization', label: 'Issuing organisation', placeholder: 'e.g. Amazon Web Services' },
    { key: 'startLabel', label: 'Date', placeholder: 'e.g. Mar 2024' },
    { key: 'url', label: 'Credential URL (optional)', placeholder: 'https://…' },
  ],
  interest: [],
  opensource: [
    { key: 'organization', label: 'Organisation / project', placeholder: 'e.g. facebook/react' },
    { key: 'category', label: 'Role', placeholder: 'e.g. Documentation contributor' },
    { key: 'description', label: 'Contribution details', textarea: true, placeholder: 'What you contributed…' },
    { key: 'url', label: 'Repository URL', placeholder: 'https://github.com/…' },
  ],
};

function splitComma(value: string): string[] {
  return value.split(',').map((label) => label.trim()).filter(Boolean);
}

function parseSampleFacts(): { kind: FactKind; label: string }[] {
  return [
    ...splitComma(SAMPLE_PROFILE.education).map((label) => ({ kind: 'education' as const, label })),
    ...splitComma(SAMPLE_PROFILE.experience).map((label) => ({ kind: 'experience' as const, label })),
    ...splitComma(SAMPLE_PROFILE.skills).map((label) => ({ kind: 'skill' as const, label })),
    ...splitComma(SAMPLE_PROFILE.interests).map((label) => ({ kind: 'interest' as const, label })),
  ];
}

function formatBatchDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function batchFileName(batch: CvExtractionBatch): string {
  return batch.fileName?.trim() ? batch.fileName : 'Uploaded CV';
}

function savedFormValues(profile: Profile | null | undefined): FormValues {
  return profile
    ? { name: profile.name ?? '', headline: profile.headline, location: profile.location ?? '' }
    : EMPTY_FORM;
}

export function ProfilePage() {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [sampleActive, setSampleActive] = useState(false);
  const [sampleConfirmed, setSampleConfirmed] = useState(false);
  const [sampleFacts, setSampleFacts] = useState<{ kind: FactKind; label: string }[] | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [searchParams] = useSearchParams();
  const sampleApplied = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const savedFlashTimeoutRef = useRef<number | null>(null);
  const { register, handleSubmit, reset, formState } = useForm<FormValues>({
    defaultValues: EMPTY_FORM,
  });

  const profile = useQuery({ queryKey: ['profile'], queryFn: api.getProfile, retry: false });

  const [workspaceSeen, setWorkspaceSeen] = useState<boolean>(readWorkspaceSeen);
  useEffect(() => {
    if (profile.data) {
      writeWorkspaceSeen(true);
      setWorkspaceSeen(true);
    }
  }, [profile.data]);

  const markSaved = (values: FormValues) => {
    reset(values);
    setSavedFlash(true);
    if (savedFlashTimeoutRef.current) window.clearTimeout(savedFlashTimeoutRef.current);
    savedFlashTimeoutRef.current = window.setTimeout(() => setSavedFlash(false), 3000);
  };

  const activateSample = () => {
    reset({ name: SAMPLE_PROFILE.name, headline: SAMPLE_PROFILE.headline, location: SAMPLE_PROFILE.location });
    setSampleFacts(parseSampleFacts());
    setSampleActive(true);
    setSampleConfirmed(false);
  };

  useEffect(() => {
    if (searchParams.get('sample') === '1' && !sampleApplied.current) {
      sampleApplied.current = true;
      activateSample();
    }
  }, [searchParams]);

  const clearSample = () => {
    setSampleFacts(null);
    setSampleActive(false);
    setSampleConfirmed(false);
    reset(savedFormValues(profile.data));
  };

  // Load saved personal information into the form instead of leaving example
  // placeholders as if they were values. Skipped while the sample prefill is
  // active or the user has unsaved typing; re-applied only when the saved
  // profile object actually changes.
  const lastHydratedDataRef = useRef<Profile | null>(null);
  useEffect(() => {
    const data = profile.data ?? null;
    if (!data || sampleActive || formState.isDirty) return;
    if (lastHydratedDataRef.current === data) return;
    lastHydratedDataRef.current = data;
    reset(savedFormValues(data));
  }, [profile.data, sampleActive, formState.isDirty, reset]);

  // Warn before losing unsaved personal-info typing on tab close/reload.
  useEffect(() => {
    if (!formState.isDirty && !sampleActive) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [formState.isDirty, sampleActive]);

  const invalidateProfile = () => queryClient.invalidateQueries({ queryKey: ['profile'] });

  const updatePersonal = useMutation({
    mutationFn: api.updateProfile,
    onSuccess: (_data, variables) => {
      markSaved({
        name: variables.name ?? '',
        headline: variables.headline ?? '',
        location: variables.location ?? '',
      });
      invalidateProfile();
    },
  });
  const createProfileMut = useMutation({
    mutationFn: api.createProfile,
    onSuccess: (_data, variables) => {
      markSaved({
        name: variables.name ?? '',
        headline: variables.headline,
        location: variables.location ?? '',
      });
      setSampleActive(false);
      setSampleFacts(null);
      setSampleConfirmed(false);
      invalidateProfile();
    },
  });
  const savePending = updatePersonal.isPending || createProfileMut.isPending;
  const saveError = updatePersonal.error ?? createProfileMut.error;

  const [lastBatch, setLastBatch] = useState<CvExtractionBatch | null>(null);
  const upload = useMutation({
    mutationFn: (selected: File) => api.uploadResume(selected),
    onSuccess: (data, selected) => {
      setLastBatch({
        id: data.batch?.id ?? 'pending-batch',
        fileName: data.batch?.fileName ?? selected.name,
        fileType: data.batch?.fileType ?? 'PDF',
        totalExtracted: data.batch?.totalExtracted ?? 0,
        addedCount: data.addedCount ?? data.batch?.addedCount ?? 0,
        duplicatesSkipped: data.duplicatesSkipped ?? data.batch?.duplicatesSkipped ?? 0,
        conflicts: data.conflictCount ?? data.batch?.conflicts ?? 0,
        createdAt: data.batch?.createdAt ?? new Date().toISOString(),
      });
      setFile(null);
      invalidateProfile();
    },
  });
  const confirm = useMutation({
    mutationFn: (id: string) => api.confirmFact(id),
    onSuccess: () => invalidateProfile(),
  });

  const [addingKind, setAddingKind] = useState<FactKind | null>(null);
  const [newFactFields, setNewFactFields] = useState<FactFormFields>(emptyFactFields);
  const addFactMut = useMutation({
    mutationFn: (input: FactInputPayload) => api.addFact(input),
    onSuccess: () => {
      setNewFactFields(emptyFactFields());
      setAddingKind(null);
      invalidateProfile();
    },
  });
  const openAdd = (kind: FactKind) => {
    setAddingKind(kind);
    setNewFactFields(emptyFactFields());
    addFactMut.reset();
  };

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFields, setEditFields] = useState<FactFormFields>(emptyFactFields);
  const [editKind, setEditKind] = useState<FactKind>('skill');
  const [editSnapshot, setEditSnapshot] = useState('');
  const editFact = useMutation({
    mutationFn: (input: { id: string; patch: FactInputPayload }) => api.updateFact(input.id, input.patch),
    onSuccess: () => {
      setEditingId(null);
      invalidateProfile();
    },
  });
  const startEdit = (fact: ProfileFact) => {
    const fields = factToFields(fact);
    setEditingId(fact.id);
    setEditFields(fields);
    setEditKind(fact.kind);
    setEditSnapshot(JSON.stringify({ kind: fact.kind, ...fields }));
    editFact.reset();
  };

  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const remove = useMutation({
    mutationFn: (id: string) => api.deleteFact(id),
    onSuccess: () => {
      setConfirmingDeleteId(null);
      invalidateProfile();
    },
  });

  const handleFile = (selected: File | null) => {
    setFileError(null);
    if (!selected) return;
    if (selected.size > 5 * 1024 * 1024) {
      setFileError('That file is larger than 5 MB. Please choose a smaller PDF.');
      return;
    }
    if (!/\.pdf$/i.test(selected.name) && selected.type !== 'application/pdf') {
      setFileError('Please choose a PDF file.');
      return;
    }
    setFile(selected);
  };

  const onSubmit = handleSubmit((values) => {
    const name = values.name.trim() || undefined;
    const headline = values.headline.trim();
    const location = values.location.trim() || undefined;
    if (sampleActive) {
      if (!sampleConfirmed) return;
      createProfileMut.mutate({ name, headline, location, facts: sampleFacts ?? [] });
      return;
    }
    if (!profile.data) {
      createProfileMut.mutate({ name, headline, location, facts: [] });
      return;
    }
    updatePersonal.mutate({
      name: values.name.trim() ? values.name.trim() : null,
      headline,
      location: values.location.trim() ? values.location.trim() : null,
    });
  });

  const confirmedFacts = profile.data?.facts.filter((fact) => fact.confirmed) ?? [];
  const proposedFacts = profile.data?.facts.filter((fact) => !fact.confirmed) ?? [];
  const [rejectingKind, setRejectingKind] = useState<FactKind | null>(null);
  const [rejectAllError, setRejectAllError] = useState<string | null>(null);
  const rejectAllProposed = async (kind: FactKind) => {
    setRejectAllError(null);
    try {
      for (const fact of proposedFacts.filter((item) => item.kind === kind)) {
        await remove.mutateAsync(fact.id);
      }
      setRejectingKind(null);
    } catch (error) {
      setRejectAllError(error instanceof Error ? error.message : 'Could not reject all proposed facts. Please try again.');
    }
  };
  // Upload history: server batches (newest first) merged with the batch from
  // the upload that just completed, de-duplicated by id. The server list
  // stays authoritative once the profile query refetches.
  const historyBatches: CvExtractionBatch[] = [];
  const seenBatchIds = new Set<string>();
  for (const batch of [lastBatch, ...(profile.data?.extractionBatches ?? [])]) {
    if (batch && !seenBatchIds.has(batch.id)) {
      seenBatchIds.add(batch.id);
      historyBatches.push(batch);
    }
  }
  const latestBatch = historyBatches[0] ?? null;
  const conflictTargetFor = (fact: ProfileFact) =>
    fact.conflictsWithFactId ? profile.data?.facts.find((item) => item.id === fact.conflictsWithFactId) : undefined;
  // Lost-workspace notice only when the backend explicitly issued a fresh
  // workspace (`x-reachloom-workspace: created`, i.e. the cookie was absent,
  // unknown or expired) in response to the profile 404, and this browser
  // previously had a workspace (marker). A `restored` session with no
  // profile yet/post-reset, network failures and server errors show the
  // normal empty/error states instead.
  const showLostWorkspaceNotice =
    workspaceSeen &&
    !profile.data &&
    !profile.isPending &&
    profile.isError &&
    profile.error !== null &&
    httpStatusOfError(profile.error) === 404 &&
    workspaceStatusOfError(profile.error) === 'created';
  const readiness = [
    { label: 'Headline', done: Boolean(profile.data?.headline?.trim()) },
    { label: 'Location', done: Boolean(profile.data?.location?.trim()) },
    { label: 'Education', done: confirmedFacts.some((fact) => fact.kind === 'education') },
    { label: 'Experience', done: confirmedFacts.some((fact) => fact.kind === 'experience') },
    { label: 'Skills', done: confirmedFacts.some((fact) => fact.kind === 'skill') },
    { label: 'Interests', done: confirmedFacts.some((fact) => fact.kind === 'interest') },
  ];
  const nameAdded = Boolean(profile.data?.name?.trim());
  const readinessDone = readiness.filter((item) => item.done).length;

  const headerState = sampleActive
    ? 'Sample — not saved'
    : savePending
      ? 'Saving…'
      : saveError && formState.isDirty
        ? 'Save failed — retry'
        : formState.isDirty
          ? 'Unsaved changes'
          : profile.data
            ? 'Saved'
            : 'Not saved yet';
  const saveDisabled = savePending || profile.isPending || (sampleActive && !sampleConfirmed) || (!sampleActive && Boolean(profile.data) && !formState.isDirty);

  const renderStructuredFields = (
    kind: FactKind,
    fields: FactFormFields,
    updateField: (key: keyof FactFormFields, value: string) => void,
    idPrefix: string,
  ) => (
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      {FACT_FIELD_CONFIG[kind].map((field) => (
        <div key={field.key} className={field.textarea ? 'sm:col-span-2' : undefined}>
          <Label htmlFor={`${idPrefix}-${field.key}`}>{field.label}</Label>
          {field.textarea ? (
            <Textarea
              id={`${idPrefix}-${field.key}`}
              rows={3}
              value={fields[field.key]}
              placeholder={field.placeholder}
              onChange={(event) => updateField(field.key, event.target.value)}
            />
          ) : (
            <Input
              id={`${idPrefix}-${field.key}`}
              value={fields[field.key]}
              placeholder={field.placeholder}
              onChange={(event) => updateField(field.key, event.target.value)}
            />
          )}
        </div>
      ))}
    </div>
  );

  const renderFactEditor = (fact: ProfileFact) => (
    <div className="w-full rounded-panel border border-line bg-surface-sunk p-4">
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-44 flex-1">
          <Label htmlFor={`edit-fact-${fact.id}`}>Fact value</Label>
          <Input id={`edit-fact-${fact.id}`} value={editFields.label} onChange={(event) => setEditFields((current) => ({ ...current, label: event.target.value }))} />
        </div>
        <div>
          <Label htmlFor={`edit-kind-${fact.id}`}>Category</Label>
          <select
            id={`edit-kind-${fact.id}`}
            value={editKind}
            onChange={(event) => setEditKind(event.target.value as FactKind)}
            className="h-10 rounded-control border border-line bg-surface-solid px-2 text-sm text-ink shadow-sm transition-colors duration-200 hover:border-ink/25 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10"
          >
            {(Object.keys(KIND_LABELS) as FactKind[]).map((kind) => (
              <option key={kind} value={kind}>{KIND_LABELS[kind]}</option>
            ))}
          </select>
        </div>
      </div>
      {renderStructuredFields(editKind, editFields, (key, value) => setEditFields((current) => ({ ...current, [key]: value })), `edit-${fact.id}`)}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          onClick={() => editFact.mutate({ id: fact.id, patch: editFieldsToPayload(editKind, editFields, fact) })}
          disabled={
            editFact.isPending ||
            !editFields.label.trim() ||
            editFields.label.trim().length > 200 ||
            JSON.stringify({ kind: editKind, ...editFields }) === editSnapshot
          }
        >
          Save fact
        </Button>
        <Button variant="ghost" size="sm" onClick={() => { setEditingId(null); editFact.reset(); }}>Cancel</Button>
      </div>
      {editFact.isError && <div className="mt-2"><StateMessage>{editFact.error.message}</StateMessage></div>}
    </div>
  );

  const renderDeleteConfirm = (fact: ProfileFact) => (
    <span className="inline-flex items-center gap-1.5 text-sm text-ink-2">
      Delete this fact?
      <Button variant="danger" size="sm" onClick={() => remove.mutate(fact.id)} disabled={remove.isPending} aria-label={`Confirm delete ${fact.label}`}>Delete</Button>
      <Button variant="ghost" size="sm" onClick={() => setConfirmingDeleteId(null)}>Cancel</Button>
    </span>
  );

  const factMeta = (fact: ProfileFact): string => {
    const parts: string[] = [];
    const range = fact.startLabel && fact.endLabel ? `${fact.startLabel} – ${fact.endLabel}` : fact.startLabel || fact.endLabel || '';
    if (range) parts.push(range);
    if (fact.grade) parts.push(`Grade ${fact.grade}`);
    if (fact.employmentType) parts.push(fact.employmentType);
    if (fact.location) parts.push(fact.location);
    return parts.join(' · ');
  };

  const factSubtitle = (fact: ProfileFact): string | null => {
    if (!fact.organization) return null;
    return fact.label.toLowerCase().includes(fact.organization.toLowerCase()) ? null : fact.organization;
  };

  const renderFactUrl = (fact: ProfileFact) => {
    if (!fact.url || !/^https?:\/\//i.test(fact.url)) return null;
    let label = fact.url;
    try {
      const parsed = new URL(fact.url);
      label = `${parsed.hostname}${parsed.pathname === '/' ? '' : parsed.pathname}`;
    } catch {
      label = fact.url;
    }
    return (
      <a href={fact.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex max-w-full items-center gap-1 break-all text-sm text-accent hover:underline">
        <ExternalLink size={13} className="shrink-0" /> {label.length > 72 ? `${label.slice(0, 72)}…` : label}
      </a>
    );
  };

  const renderFactCard = (fact: ProfileFact) => (
    <div className="rounded-panel border border-line bg-surface p-4 shadow-panel">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words text-[15px] font-medium leading-snug text-ink">{fact.label}</p>
          {factSubtitle(fact) && <p className="mt-0.5 break-words text-sm text-ink-2">{factSubtitle(fact)}</p>}
          {factMeta(fact) && <p className="mt-1 text-xs text-ink-3">{factMeta(fact)}</p>}
        </div>
        {confirmingDeleteId === fact.id ? renderDeleteConfirm(fact) : (
          <div className="flex shrink-0 items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => startEdit(fact)} aria-label={`Edit ${fact.label}`}><Pencil size={15} /></Button>
            <Button variant="danger" size="sm" onClick={() => setConfirmingDeleteId(fact.id)} aria-label={`Delete ${fact.label}`}><Trash2 size={15} /></Button>
          </div>
        )}
      </div>
      {(fact.description || fact.detail) && (
        <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-ink-2">{fact.description || fact.detail}</p>
      )}
      {(fact.technologies?.length ?? 0) > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(fact.technologies ?? []).map((tech) => (
            <span key={tech} className="rounded-full bg-surface-sunk px-2 py-0.5 text-xs font-medium text-ink-2">{tech}</span>
          ))}
        </div>
      )}
      {renderFactUrl(fact)}
    </div>
  );

  const renderChip = (fact: ProfileFact) => (editingId === fact.id ? (
    <div key={fact.id} className="w-full">{renderFactEditor(fact)}</div>
  ) : confirmingDeleteId === fact.id ? (
    <span key={fact.id} className="inline-flex items-center">{renderDeleteConfirm(fact)}</span>
  ) : (
    <span key={fact.id} className="inline-flex items-center gap-1 rounded-full border border-line bg-accent-wash py-1 pl-3 pr-1.5 text-sm text-ink">
      {fact.label}
      <button type="button" onClick={() => startEdit(fact)} aria-label={`Edit ${fact.label}`} className="rounded-full p-1 text-ink-3 hover:text-ink"><Pencil size={12} /></button>
      <button type="button" onClick={() => setConfirmingDeleteId(fact.id)} aria-label={`Delete ${fact.label}`} className="rounded-full p-1 text-ink-3 hover:text-danger-ink"><X size={12} /></button>
    </span>
  ));

  const renderGroup = (group: (typeof FACT_GROUPS)[number]) => {
    const facts = confirmedFacts.filter((fact) => fact.kind === group.kind);
    const GroupIcon = group.icon;
    const skillGroups: { category: string; items: ProfileFact[] }[] = [];
    if (group.kind === 'skill') {
      for (const fact of facts) {
        const category = fact.category?.trim() || 'Skills';
        let bucket = skillGroups.find((entry) => entry.category === category);
        if (!bucket) {
          bucket = { category, items: [] };
          skillGroups.push(bucket);
        }
        bucket.items.push(fact);
      }
    }
    return (
      <div key={group.kind}>
        <div className="flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-[15px] font-semibold text-ink">
            <GroupIcon size={17} className="shrink-0 text-ink-3" aria-hidden="true" />
            {group.title}
            <Badge tone="neutral">{facts.length}</Badge>
          </h3>
          <Button variant="ghost" size="sm" onClick={() => openAdd(group.kind)} disabled={!profile.data} aria-label={`Add ${group.title.toLowerCase()} fact`}>
            <Plus size={14} /> Add
          </Button>
        </div>
        {addingKind === group.kind && (
          <form
            className="mt-3 rounded-panel border border-line bg-surface-sunk p-4"
            onSubmit={(event) => {
              event.preventDefault();
              addFactMut.mutate(fieldsToPayload(group.kind, newFactFields));
            }}
          >
            <div className="flex flex-wrap items-end gap-2">
              <div className="min-w-44 flex-1">
                <Label htmlFor={`new-fact-${group.kind}`}>New {group.title.toLowerCase()} fact</Label>
                <Input
                  id={`new-fact-${group.kind}`}
                  value={newFactFields.label}
                  onChange={(event) => setNewFactFields((current) => ({ ...current, label: event.target.value }))}
                  placeholder={group.placeholder}
                  autoFocus
                />
              </div>
            </div>
            {renderStructuredFields(group.kind, newFactFields, (key, value) => setNewFactFields((current) => ({ ...current, [key]: value })), `new-${group.kind}`)}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="submit" size="sm" disabled={addFactMut.isPending || !newFactFields.label.trim() || newFactFields.label.trim().length > 200}>Add fact</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setAddingKind(null)}>Cancel</Button>
            </div>
            {addFactMut.isError && <div className="mt-2"><StateMessage>{addFactMut.error.message}</StateMessage></div>}
          </form>
        )}
        {facts.length === 0 ? (
          <div className="mt-2"><StateMessage tone="empty">{group.emptyText}</StateMessage></div>
        ) : group.kind === 'skill' ? (
          <div className="mt-3 space-y-3">
            {skillGroups.map((bucket) => (
              <div key={bucket.category}>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-3">{bucket.category}</p>
                <div className="mt-1.5 flex flex-wrap gap-2">{bucket.items.map(renderChip)}</div>
              </div>
            ))}
          </div>
        ) : group.kind === 'interest' ? (
          <div className="mt-2 flex flex-wrap gap-2">{facts.map(renderChip)}</div>
        ) : group.kind === 'education' ? (
          <ul className="relative ml-1 mt-3 space-y-3 border-l border-line pl-5">
            {facts.map((fact) => (editingId === fact.id ? (
              <li key={fact.id}>{renderFactEditor(fact)}</li>
            ) : (
              <li key={fact.id} className="relative">
                <span aria-hidden="true" className="absolute -left-[26px] top-5 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-surface" />
                {renderFactCard(fact)}
              </li>
            )))}
          </ul>
        ) : (
          <ul className="mt-3 space-y-3">
            {facts.map((fact) => (
              <li key={fact.id}>{editingId === fact.id ? renderFactEditor(fact) : renderFactCard(fact)}</li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  const renderSampleGroups = () => (
    <div className="space-y-6">
      <p className="text-sm text-ink-2">Sample facts below are demonstration data — nothing is saved until you tick the confirmation in Personal information and save.</p>
      {FACT_GROUPS.map((group) => {
        const facts = (sampleFacts ?? []).filter((fact) => fact.kind === group.kind);
        return (
          <div key={group.kind}>
            <h3 className="flex items-center gap-2 text-[15px] font-semibold text-ink">
              <group.icon size={17} className="shrink-0 text-ink-3" aria-hidden="true" />
              {group.title}
              <Badge tone="warning">Sample</Badge>
              <Badge tone="neutral">{facts.length}</Badge>
            </h3>
            {facts.length === 0 ? (
              <div className="mt-2"><StateMessage tone="empty">{group.emptyText}</StateMessage></div>
            ) : group.kind === 'skill' ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {facts.map((fact) => (
                  <span key={`${fact.kind}-${fact.label}`} className="inline-flex items-center gap-1 rounded-full border border-line bg-accent-wash py-1 pl-3 pr-1.5 text-sm text-ink">
                    {fact.label}
                    <button type="button" onClick={() => setSampleFacts((current) => (current ?? []).filter((item) => item !== fact))} aria-label={`Remove sample ${fact.label}`} className="rounded-full p-1 text-ink-3 hover:text-danger-ink"><X size={12} /></button>
                  </span>
                ))}
              </div>
            ) : (
              <ul className="mt-1 divide-y divide-line-soft">
                {facts.map((fact) => (
                  <li key={`${fact.kind}-${fact.label}`} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="text-sm text-ink">{fact.label}</span>
                    <Button variant="ghost" size="sm" onClick={() => setSampleFacts((current) => (current ?? []).filter((item) => item !== fact))} aria-label={`Remove sample ${fact.label}`}><X size={15} /></Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="ws-halo min-w-0 max-w-2xl">
          <p className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ink-3">
            <span aria-hidden="true" className="h-px w-6 bg-ink/50" />
            Background
          </p>
          <h1 className="mt-2 text-[26px] font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-[30px]">Your professional profile</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-2">Build a verified profile that helps Reachloom discover founders relevant to your background.</p>
          <p className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-ink-3">
            <Badge tone={headerState === 'Saved' ? 'success' : headerState === 'Unsaved changes' || headerState === 'Save failed — retry' ? 'warning' : 'neutral'}>{headerState}</Badge>
            <span>{readinessDone} of 6 complete</span>
          </p>
        </div>
      </header>

      {profile.isError && isConnectionError(profile.error) && <StateMessage>{profile.error.message}</StateMessage>}

      {showLostWorkspaceNotice && (
        <div role="status" className="rounded-control border border-warning-ink/25 bg-warning-bg px-3 py-2.5 text-sm text-warning-ink">
          <strong>We couldn&apos;t find your previous Reachloom profile in this browser.</strong>
          <p className="mt-1">Reachloom profiles are tied to a private browser workspace (a secure cookie), not an account. If cookies or site storage were cleared, or the workspace went unused for 180 days, the previous profile can&apos;t be recovered from here. Saving below starts a fresh profile in a new workspace — nothing has been copied from the old one, and this message is not a recovery of it.</p>
        </div>
      )}

      <Section title="Personal information" caption="Your name is used only to sign draft emails. Headline and location help Reachloom frame relevant matches.">
        {sampleActive && (
          <div role="status" className="mb-4 rounded-control border border-warning-ink/25 bg-warning-bg px-3 py-2.5 text-sm text-warning-ink">
            <p><strong>Demonstration sample profile — not saved.</strong> Personal information and facts below are prefilled with sample data only. Nothing has been created or changed in your saved profile.</p>
            {profile.data && <p className="mt-1">You already have a saved profile. Saving this sample updates its personal information and adds any sample facts that aren&apos;t already there — it never replaces or deletes your existing facts, drafts or history.</p>}
            <p className="mt-1">Edit the values to make them your own, or confirm below to save the sample as-is. Clear the sample data to return to your saved profile.</p>
          </div>
        )}
        <form id="personal-info-form" onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="name">Full name (optional)</Label>
            <Input id="name" {...register('name')} placeholder="Shown only as the sign-off on draft emails" />
          </div>
          <div>
            <Label htmlFor="location">Location</Label>
            <Input id="location" {...register('location')} placeholder="e.g. Bengaluru" />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="headline">Professional headline</Label>
            <Input id="headline" {...register('headline', { required: true })} placeholder="e.g. Product engineer interested in consumer AI" />
            {formState.errors.headline && <p className="mt-1 text-sm text-danger-ink">Headline is required.</p>}
          </div>
          {sampleActive && (
            <label className="flex items-start gap-2 sm:col-span-2" htmlFor="sample-confirm">
              <input id="sample-confirm" type="checkbox" checked={sampleConfirmed} onChange={(event) => setSampleConfirmed(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-accent" />
              <span className="text-sm text-ink-2">I understand this is demonstration sample data, and I want to save it as my profile.</span>
            </label>
          )}
        </form>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit" form="personal-info-form" disabled={saveDisabled}>
            {savePending ? 'Saving…' : sampleActive ? 'Save sample profile' : 'Save changes'}
          </Button>
          <Button type="button" variant="ghost" onClick={activateSample}><Sparkles size={16} /> Prefill sample profile</Button>
          {sampleActive && <Button type="button" variant="ghost" onClick={clearSample}><X size={16} /> Clear sample data</Button>}
          {savedFlash && !savePending && <span className="text-sm font-medium text-success-ink" role="status">Profile saved.</span>}
        </div>
        {saveError && <div className="mt-3"><StateMessage>{saveError.message}</StateMessage><p className="mt-1 text-sm text-ink-2">Your changes are still in the form — fix the problem and save again.</p></div>}
      </Section>

      <Section title="Import from CV" caption="Upload a PDF (up to 5 MB). We extract proposed facts for your review below — the original file is not retained, and nothing is confirmed automatically. Uploading another CV adds new proposed facts to your existing profile; it never replaces it.">
        <div
          onDragOver={(event) => { event.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragActive(false);
            handleFile(event.dataTransfer.files?.[0] ?? null);
          }}
          className={`rounded-panel border-2 border-dashed p-6 text-center transition-colors duration-150 ${dragActive ? 'border-accent bg-accent-wash' : 'border-line bg-surface-sunk'}`}
        >
          <FileUp size={22} className="mx-auto text-ink-3" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-ink">{latestBatch ? 'Upload another CV' : 'Drag & drop your CV here'}</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-2">
            {latestBatch
              ? 'New facts are added as proposals for your review. Your confirmed facts, drafts and outreach history are preserved — this never replaces your profile.'
              : 'PDF only, up to 5 MB. The original file is not retained after extraction.'}
          </p>
          {latestBatch && <p className="mt-1 text-sm text-ink-2">PDF only, up to 5 MB. The original file is not retained after extraction.</p>}
          <div className="mt-3">
            <Button type="button" variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()} disabled={upload.isPending}>Browse files</Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              aria-label="CV file"
              onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
            />
          </div>
          {file && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <span className="max-w-full break-all text-sm text-ink">{file.name} <span className="text-ink-3">({Math.max(1, Math.round(file.size / 1024))} KB)</span></span>
              <Button type="button" size="sm" onClick={() => file && upload.mutate(file)} disabled={upload.isPending}>
                {upload.isPending && <RefreshCw size={14} className="animate-spin" />}
                {upload.isPending ? 'Extracting…' : 'Extract facts'}
              </Button>
              {!upload.isPending && (
                <Button type="button" variant="ghost" size="sm" onClick={() => { setFile(null); upload.reset(); }} aria-label="Remove selected file">
                  <X size={14} /> Remove
                </Button>
              )}
            </div>
          )}
          {upload.isPending && (
            <>
              <div className="mx-auto mt-4 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Uploading and extracting CV">
                <div className="h-full w-1/2 animate-pulse rounded-full bg-accent" />
              </div>
              <p className="mt-3 text-sm text-ink-2" role="status">Uploading and extracting facts from your CV…</p>
            </>
          )}
        </div>
        {fileError && <div className="mt-3"><StateMessage>{fileError}</StateMessage></div>}
        {upload.isError && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className="min-w-0 flex-1"><StateMessage>{upload.error.message} The upload was not completed — nothing was added and your existing profile is unchanged.</StateMessage></div>
            {file && (
              <Button type="button" variant="secondary" size="sm" onClick={() => file && upload.mutate(file)} disabled={upload.isPending}>
                <RotateCcw size={14} /> Retry upload
              </Button>
            )}
          </div>
        )}
        {upload.isPending ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-panel border border-line bg-surface p-4" aria-busy="true">
            <span className="rounded-control bg-accent-wash p-2 text-accent"><FileText size={20} aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">
              <span className="block break-all text-sm font-medium text-ink">{file?.name ?? 'Your CV'}</span>
              <span className="block text-sm text-ink-2">Uploading and extracting facts…</span>
            </span>
            <Badge tone="info">Processing</Badge>
          </div>
        ) : latestBatch && (
          <div className="mt-4 rounded-panel border border-line bg-surface p-4">
            <div className="flex flex-wrap items-start gap-3">
              <span className="rounded-control bg-accent-wash p-2 text-accent"><FileText size={20} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block break-all text-sm font-medium text-ink">{batchFileName(latestBatch)}</span>
                <span className="block text-sm text-ink-2">{latestBatch.fileType ?? 'PDF'} · Uploaded {formatBatchDate(latestBatch.createdAt)}</span>
              </span>
              <Badge tone="success">Completed</Badge>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div><dt className="text-xs font-medium text-ink-2">Facts extracted</dt><dd className="mt-0.5 text-lg font-semibold text-ink">{latestBatch.totalExtracted}</dd></div>
              <div><dt className="text-xs font-medium text-ink-2">New proposed facts added</dt><dd className="mt-0.5 text-lg font-semibold text-ink">{latestBatch.addedCount}</dd></div>
              <div><dt className="text-xs font-medium text-ink-2">Duplicates skipped</dt><dd className="mt-0.5 text-lg font-semibold text-ink">{latestBatch.duplicatesSkipped}</dd></div>
              <div><dt className="text-xs font-medium text-ink-2">Potential conflicts</dt><dd className="mt-0.5 text-lg font-semibold text-ink">{latestBatch.conflicts}</dd></div>
            </dl>
            <p className="mt-3 text-sm text-ink-2">
              {latestBatch.addedCount} new proposed fact{latestBatch.addedCount === 1 ? '' : 's'} added for review, {latestBatch.duplicatesSkipped} duplicate{latestBatch.duplicatesSkipped === 1 ? '' : 's'} already on your profile skipped
              {latestBatch.conflicts > 0 ? `, and ${latestBatch.conflicts} may update a confirmed fact` : ''}. Review proposed facts below.
            </p>
            <div className="mt-3">
              <Button type="button" variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()} disabled={upload.isPending}>
                <FileUp size={14} /> Upload another CV
              </Button>
            </div>
          </div>
        )}
        {historyBatches.length > 1 && (
          <div className="mt-5">
            <h3 className="text-sm font-semibold text-ink">Upload history</h3>
            <ul className="mt-2 divide-y divide-line-soft overflow-hidden rounded-panel border border-line bg-surface">
              {historyBatches.map((batch) => (
                <li key={batch.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
                  <FileText size={16} className="shrink-0 text-ink-3" aria-hidden="true" />
                  <span className="min-w-0 break-all text-sm font-medium text-ink">{batchFileName(batch)}</span>
                  <span className="text-sm text-ink-2">{formatBatchDate(batch.createdAt)}</span>
                  <Badge tone="success">Completed</Badge>
                  <span className="text-sm text-ink-2 sm:ml-auto">{batch.totalExtracted} extracted · {batch.addedCount} new · {batch.duplicatesSkipped} duplicates skipped · {batch.conflicts} conflicts</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      <Section title="Professional background" caption="Confirmed education, experience, skills and interests power matching and draft grounding. Projects, certifications and open-source contributions complete your profile display. Edit any record inline; changes save immediately and never create duplicates.">
        {profile.isPending ? (
          <Skeleton lines={5} />
        ) : sampleActive ? (
          renderSampleGroups()
        ) : (
          <div className="space-y-8">
            {FACT_GROUPS.map((group) => renderGroup(group))}
          </div>
        )}
        {!profile.data && !profile.isPending && !sampleActive && (
          <p className="mt-4 text-sm text-ink-2">Save your personal information above (or import a CV) first — then you can add confirmed facts here.</p>
        )}
      </Section>

      <Section title="Proposed facts review" caption="Facts extracted from your CV wait here until you confirm them. Only confirmed facts enter your profile and affect matching.">
        {proposedFacts.length === 0 ? (
          <StateMessage tone="empty">No proposed facts awaiting review. Extracted CV facts will appear here for your confirmation.</StateMessage>
        ) : (
          <>
            <p className="mb-2 text-sm font-medium text-ink">{proposedFacts.length} pending confirmation</p>
            <p className="mb-4 text-sm text-ink-2">Review each record, then confirm, edit or reject it. Nothing is confirmed automatically.</p>
            <div className="space-y-6">
              {FACT_GROUPS.map((group) => {
                const items = proposedFacts.filter((fact) => fact.kind === group.kind);
                if (items.length === 0) return null;
                const GroupIcon = group.icon;
                return (
                  <div key={group.kind}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="flex items-center gap-2 text-[15px] font-semibold text-ink">
                        <GroupIcon size={17} className="shrink-0 text-ink-3" aria-hidden="true" />
                        {group.title}
                        <Badge tone="warning">{items.length} to review</Badge>
                      </h3>
                      {rejectingKind === group.kind ? (
                        <span className="inline-flex flex-wrap items-center gap-1.5 text-sm text-ink-2">
                          Reject all {items.length} proposed {group.title.toLowerCase()} {items.length === 1 ? 'fact' : 'facts'}? Confirmed records are not affected.
                          <Button variant="danger" size="sm" onClick={() => void rejectAllProposed(group.kind)} disabled={remove.isPending}>Reject all</Button>
                          <Button variant="ghost" size="sm" onClick={() => setRejectingKind(null)}>Cancel</Button>
                        </span>
                      ) : (
                        <Button variant="ghost" size="sm" className="text-danger-ink" onClick={() => setRejectingKind(group.kind)} aria-label={`Reject all proposed ${group.title.toLowerCase()} facts`}>
                          Reject all
                        </Button>
                      )}
                    </div>
                    <ul className="mt-2 divide-y divide-line-soft rounded-panel border border-line bg-surface px-4">
                      {items.map((fact) => (editingId === fact.id ? (
                        <li key={fact.id} className="py-3">{renderFactEditor(fact)}</li>
                      ) : (
                        <li key={fact.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                          <div className="flex min-w-0 flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-ink">{fact.label}</span>
                            {fact.confidence < 0.5 && <Badge tone="warning">Needs review</Badge>}
                            {factSubtitle(fact) && <span className="text-xs text-ink-2">{factSubtitle(fact)}</span>}
                            {factMeta(fact) && <span className="text-xs text-ink-3">{factMeta(fact)}</span>}
                            {(fact.description || fact.detail) ? (
                              <span className="basis-full break-words text-xs text-ink-3">
                                {(fact.description ?? fact.detail ?? '').slice(0, 220)}{(fact.description ?? fact.detail ?? '').length > 220 ? '…' : ''}
                              </span>
                            ) : (
                              <span className="text-xs text-ink-3">From CV extraction</span>
                            )}
                            {fact.conflictsWithFactId && (
                              <span className="basis-full text-xs text-warning-ink">
                                May update your confirmed {fact.kind} fact{conflictTargetFor(fact) ? `: ${conflictTargetFor(fact)?.label}` : ''} — confirming replaces it, rejecting keeps it.
                              </span>
                            )}
                          </div>
                          {confirmingDeleteId === fact.id ? renderDeleteConfirm(fact) : (
                            <div className="flex shrink-0 items-center gap-1">
                              <Button variant="ghost" size="sm" onClick={() => confirm.mutate(fact.id)} disabled={confirm.isPending} aria-label={fact.conflictsWithFactId ? `Confirm and replace ${fact.label}` : `Confirm ${fact.label}`}><Check size={15} /> {fact.conflictsWithFactId ? 'Confirm & replace' : 'Confirm'}</Button>
                              <Button variant="ghost" size="sm" onClick={() => startEdit(fact)} aria-label={`Edit ${fact.label}`}><Pencil size={15} /></Button>
                              <Button variant="danger" size="sm" onClick={() => setConfirmingDeleteId(fact.id)} aria-label={`Delete ${fact.label}`}><Trash2 size={15} /></Button>
                            </div>
                          )}
                        </li>
                      )))}
                    </ul>
                  </div>
                );
              })}
            </div>
            {rejectAllError && <div className="mt-3"><StateMessage>{rejectAllError}</StateMessage></div>}
          </>
        )}
        {remove.isError && <div className="mt-3"><StateMessage>{remove.error.message}</StateMessage></div>}
      </Section>

      <Section title="Profile readiness" caption="Derived from your saved profile — nothing here is estimated.">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {readiness.map((item) => (
            <li key={item.label} className="flex items-center gap-2 rounded-control bg-surface-sunk px-3 py-2 text-sm">
              {item.done
                ? <Check size={15} className="shrink-0 text-success-ink" aria-hidden="true" />
                : <Circle size={15} className="shrink-0 text-line" aria-hidden="true" />}
              <span className={item.done ? 'font-medium text-ink' : 'text-ink-2'}>{item.label}</span>
              <span className="sr-only">{item.done ? 'complete' : 'not complete'}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-ink-2">{readinessDone} of 6 complete based on your saved profile.</p>
        <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-ink-2">
          <Badge tone="neutral">Optional</Badge>
          <span>Name: {nameAdded ? 'added' : 'not added'} — used only to sign draft emails and not counted in completeness.</span>
        </p>
      </Section>

    </div>
  );
}
