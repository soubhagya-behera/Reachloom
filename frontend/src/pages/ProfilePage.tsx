import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, FileUp, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import type { FactKind } from '../types/contracts';
import { Badge, Button, Card, Input, Label, Skeleton, StateMessage } from '../components/ui';

type FormValues = { headline: string; location: string; education: string; experience: string; skills: string; interests: string };

const SAMPLE_PROFILE: FormValues = {
  headline: 'Product engineer interested in venture-backed fintech and consumer AI',
  location: 'Bengaluru',
  education: 'B.Tech, Computer Science',
  experience: 'Frontend engineer intern',
  skills: 'Venture capital, Product management, TypeScript, React',
  interests: 'consumer AI, fintech, early-stage',
};

export function ProfilePage() {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const { register, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: { headline: '', location: '', education: '', experience: '', skills: '', interests: '' },
  });

  const profile = useQuery({ queryKey: ['profile'], queryFn: api.getProfile, retry: false });
  const save = useMutation({
    mutationFn: api.createProfile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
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
          <form className="mt-4 space-y-4" onSubmit={onSubmit}>
            <div><Label htmlFor="headline">Headline</Label><Input id="headline" {...register('headline', { required: true })} placeholder="Product engineer interested in consumer AI" /></div>
            <div><Label htmlFor="location">Location</Label><Input id="location" {...register('location')} placeholder="Bengaluru" /></div>
            <div><Label htmlFor="education">Education (comma separated)</Label><Input id="education" {...register('education')} placeholder="B.Tech, Computer Science" /></div>
            <div><Label htmlFor="experience">Past companies / experience (comma separated)</Label><Input id="experience" {...register('experience')} placeholder="Frontend engineer intern" /></div>
            <div><Label htmlFor="skills">Skills (comma separated)</Label><Input id="skills" {...register('skills')} placeholder="React, TypeScript, PostgreSQL" /></div>
            <div><Label htmlFor="interests">Interests (comma separated)</Label><Input id="interests" {...register('interests')} placeholder="consumer AI, early-stage" /></div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save background'}</Button>
              <Button type="button" variant="ghost" onClick={() => reset(SAMPLE_PROFILE)}><Sparkles size={16} /> Prefill sample profile</Button>
            </div>
            <p className="text-xs text-slate-500">The sample profile prefills the form so you can evaluate matching quickly — replace it with your own background before saving.</p>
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
