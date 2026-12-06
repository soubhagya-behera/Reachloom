import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, FileUp, RefreshCw, Sparkles, Trash2, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { SAMPLE_PROFILE } from '../lib/sampleProfile';
import type { FactKind } from '../types/contracts';
import { Badge, Button, Card, Input, Label, Skeleton, StateMessage } from '../components/ui';

type FormValues = { headline: string; location: string; education: string; experience: string; skills: string; interests: string };

const EMPTY_FORM: FormValues = { headline: '', location: '', education: '', experience: '', skills: '', interests: '' };

export function ProfilePage() {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [sampleActive, setSampleActive] = useState(false);
  const [sampleConfirmed, setSampleConfirmed] = useState(false);
  const [searchParams] = useSearchParams();
  const sampleApplied = useRef(false);
  const { register, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: EMPTY_FORM,
  });

  useEffect(() => {
    if (searchParams.get('sample') === '1' && !sampleApplied.current) {
      sampleApplied.current = true;
      reset(SAMPLE_PROFILE);
      setSampleActive(true);
      setSampleConfirmed(false);
    }
  }, [reset, searchParams]);

  const applySample = () => {
    reset(SAMPLE_PROFILE);
    setSampleActive(true);
    setSampleConfirmed(false);
  };

  const clearSample = () => {
    reset(EMPTY_FORM);
    setSampleActive(false);
    setSampleConfirmed(false);
  };

  const profile = useQuery({ queryKey: ['profile'], queryFn: api.getProfile, retry: false });
  const save = useMutation({
    mutationFn: api.createProfile,
    onSuccess: () => {
      setSampleActive(false);
      setSampleConfirmed(false);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
  const upload = useMutation({
    mutationFn: (selected: File) => api.uploadResume(selected),
    onSuccess: () => {
      setFile(null);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
  const confirm = useMutation({
    mutationFn: (id: string) => api.confirmFact(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.deleteFact(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  });

  const splitFacts = (value: string, kind: FactKind) =>
    value.split(',').map((label) => ({ kind, label: label.trim() })).filter((fact) => fact.label.length > 0);

  const onSubmit = handleSubmit((values) => {
    if (sampleActive && !sampleConfirmed) return;
    const facts = [
      ...splitFacts(values.education, 'education'),
      ...splitFacts(values.experience, 'experience'),
      ...splitFacts(values.skills, 'skill'),
      ...splitFacts(values.interests, 'interest'),
    ];
    save.mutate({ headline: values.headline, location: values.location || undefined, facts });
    reset();
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold">Your background</h1>
      <p className="mt-1 text-sm text-slate-500">Facts here power ranking and grounded drafts. Only confirm what is true.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Add manually</h2>
          {sampleActive && (
            <div role="status" className="mt-3 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              <p><strong>Demonstration sample profile — not saved.</strong> The form below is prefilled with sample data only. Nothing has been created or changed in your saved profile.</p>
              {profile.data && <p className="mt-1">You already have a saved profile. Saving this sample would create a new saved profile from these values and ranking would use the newest saved profile.</p>}
              <p className="mt-1">Edit the values to make them your own, or confirm below to save the sample as-is.</p>
            </div>
          )}
          <form className="mt-4 space-y-4" onSubmit={onSubmit}>
            <div><Label htmlFor="headline">Headline</Label><Input id="headline" {...register('headline', { required: true })} placeholder="Product engineer interested in consumer AI" /></div>
            <div><Label htmlFor="location">Location</Label><Input id="location" {...register('location')} placeholder="Bengaluru" /></div>
            <div><Label htmlFor="education">Education (comma separated)</Label><Input id="education" {...register('education')} placeholder="B.Tech, Computer Science" /></div>
            <div><Label htmlFor="experience">Past companies / experience (comma separated)</Label><Input id="experience" {...register('experience')} placeholder="Frontend engineer intern" /></div>
            <div><Label htmlFor="skills">Skills (comma separated)</Label><Input id="skills" {...register('skills')} placeholder="React, TypeScript, PostgreSQL" /></div>
            <div><Label htmlFor="interests">Interests (comma separated)</Label><Input id="interests" {...register('interests')} placeholder="consumer AI, early-stage" /></div>
            {sampleActive && (
              <label className="flex items-start gap-2 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700" htmlFor="sample-confirm">
                <input id="sample-confirm" type="checkbox" checked={sampleConfirmed} onChange={(event) => setSampleConfirmed(event.target.checked)} className="mt-0.5 h-4 w-4 accent-indigo-600" />
                <span>I understand this is demonstration sample data, and I want to save it as my profile.</span>
              </label>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={save.isPending || (sampleActive && !sampleConfirmed)}>{save.isPending ? 'Saving…' : sampleActive ? 'Save sample profile' : 'Save background'}</Button>
              <Button type="button" variant="ghost" onClick={applySample}><Sparkles size={16} /> Prefill sample profile</Button>
              {sampleActive && <Button type="button" variant="ghost" onClick={clearSample}><X size={16} /> Clear sample data</Button>}
            </div>
            <p className="text-xs text-slate-500">The sample profile only prefills this form so you can evaluate matching quickly — it is demonstration data, not your saved profile, until you explicitly confirm above and save.</p>
          </form>
          {save.isError && <div className="mt-3"><StateMessage>{save.error.message}</StateMessage></div>}
        </Card>

        <Card>
          <h2 className="font-semibold">Or upload a CV</h2>
          <p className="mt-1 text-xs text-slate-500">PDF only, up to 5 MB. The original file is not retained.</p>
          <div className="mt-4 flex items-center gap-3">
            <input type="file" accept="application/pdf,.pdf" onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="text-sm" />
            <Button variant="secondary" disabled={!file || upload.isPending} onClick={() => file && upload.mutate(file)}><FileUp size={16} /> Extract</Button>
          </div>
          {upload.isError && <div className="mt-3"><StateMessage>{upload.error.message}</StateMessage></div>}
          {upload.isSuccess && <div className="mt-3"><StateMessage tone="empty">Extracted {upload.data.profile.facts.length} proposed facts. Confirm them below.</StateMessage></div>}
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex items-center justify-between"><h2 className="font-semibold">Confirmed and proposed facts</h2><Badge>{profile.data?.facts.length ?? 0} facts</Badge></div>
        {profile.isPending && <div className="mt-4"><Skeleton /></div>}
        {profile.isError && <div className="mt-4"><StateMessage>Add your background to begin.</StateMessage></div>}
        {profile.data?.facts.length === 0 && <div className="mt-4"><StateMessage tone="empty">No facts yet. Add education, experience, skills and interests above — or use the sample profile.</StateMessage></div>}
        <ul className="mt-4 divide-y divide-slate-100">
          {profile.data?.facts.map((fact) => (
            <li key={fact.id} className="flex items-center justify-between gap-3 py-3">
              <div><Badge tone="info">{fact.kind}</Badge><span className="ml-2 text-sm">{fact.label}</span>{fact.detail && <span className="ml-2 text-xs text-slate-400">{fact.detail}</span>}</div>
              <div className="flex items-center gap-2">
                {!fact.confirmed && <Button variant="ghost" onClick={() => confirm.mutate(fact.id)} aria-label={`Confirm ${fact.label}`}><Check size={16} /></Button>}
                {fact.confirmed && <Badge tone="success">confirmed</Badge>}
                <Button variant="danger" onClick={() => remove.mutate(fact.id)} aria-label={`Delete ${fact.label}`}><Trash2 size={16} /></Button>
              </div>
            </li>
          ))}
        </ul>
        {profile.data && <p className="mt-4 text-xs text-slate-400">Profile source: {profile.data.source}. {profile.data.facts.filter((fact) => !fact.confirmed).length} proposed facts await confirmation.</p>}
      </Card>
      <div className="mt-4"><Button variant="secondary" onClick={() => queryClient.invalidateQueries({ queryKey: ['profile'] })}><RefreshCw size={16} /> Refresh</Button></div>
    </div>
  );
}
