import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Send, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { isNoProfileError } from '../lib/dashboard';
import { Badge, Button, Card, Input, Skeleton, StateMessage, Textarea } from '../components/ui';

export function OutreachPage() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [recipient, setRecipient] = useState('');

  const [searchParams] = useSearchParams();
  const requestedDraft = searchParams.get('draft');
  const appliedDraft = useRef<string | null>(null);
  const drafts = useQuery({ queryKey: ['drafts'], queryFn: api.listDrafts, retry: false });
  const events = useQuery({ queryKey: ['events'], queryFn: api.listEvents, retry: false });

  useEffect(() => {
    if (!requestedDraft || appliedDraft.current === requestedDraft || !drafts.data) return;
    const draft = drafts.data.find((item) => item.id === requestedDraft);
    if (!draft) return;
    appliedDraft.current = requestedDraft;
    setSelectedId(draft.id);
    setSubject(draft.subject);
    setBody(draft.body);
    setRecipient('');
  }, [drafts.data, requestedDraft]);
  const save = useMutation({
    mutationFn: () => api.updateDraft(selectedId ?? '', subject, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['drafts'] }),
  });
  const send = useMutation({
    mutationFn: () => api.testSend(selectedId ?? '', recipient),
    // A recorded test send (and the draft's new status) must appear in the
    // timeline immediately; a preview records nothing, so refreshing is a no-op then.
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['drafts'] });
    },
  });
  const state = useMutation({
    mutationFn: ({ founderId, value }: { founderId: string; value: string }) => api.setState(founderId, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['drafts'] });
    },
  });

  const selected = drafts.data?.find((draft) => draft.id === selectedId);
  const isDirty = !!selected && (subject !== selected.subject || body !== selected.body);
  const statusCounts = (drafts.data ?? []).reduce<Record<string, number>>((counts, draft) => {
    counts[draft.status] = (counts[draft.status] ?? 0) + 1;
    return counts;
  }, {});
  const nextAction: Record<string, string> = {
    drafted: 'Next: review and edit the draft, save, then test-send or mark contacted.',
    test_sent: 'Next: when you actually reach out (outside this demo), mark contacted.',
    contacted: 'Next: mark replied if they respond, or follow_up to record a follow-up.',
    replied: 'Next: mark follow_up if the conversation needs a follow-up.',
    follow_up: 'Next: await a reply, or update the state when something changes.',
  };
  const select = (id: string, nextSubject: string, nextBody: string) => {
    setSelectedId(id);
    setSubject(nextSubject);
    setBody(nextBody);
    setRecipient('');
    send.reset();
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold">Outreach review</h1>
      <p className="mt-1 text-sm text-slate-500">Edit every draft. Test delivery only; no founder is emailed.</p>
      {drafts.data && drafts.data.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2" aria-label="Draft status summary">
          {Object.entries(statusCounts).map(([status, count]) => (
            <Badge key={status} tone="info">{status.replace('_', ' ')}: {count}</Badge>
          ))}
        </div>
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card>
          <h2 className="font-semibold">Drafts</h2>
          {drafts.isPending && <div className="mt-4"><Skeleton /></div>}
          {drafts.isError && (isNoProfileError(drafts.error)
            ? <div className="mt-4"><StateMessage tone="empty">No drafts yet — add your background, then generate a draft from a founder profile.</StateMessage></div>
            : <div className="mt-4"><StateMessage>{drafts.error.message}</StateMessage></div>)}
          {drafts.data?.length === 0 && <div className="mt-4"><StateMessage tone="empty">Generate a draft from a founder profile.</StateMessage></div>}
          <ul className="mt-3 space-y-2">
            {drafts.data?.map((draft) => (
              <li key={draft.id}>
                <button onClick={() => select(draft.id, draft.subject, draft.body)} className={`w-full rounded-lg border p-3 text-left text-sm ${selectedId === draft.id ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                  <span className="font-medium">{draft.founder?.name ?? draft.founderId}</span>
                  <span className="mt-1 flex gap-2"><Badge tone="info">{draft.mode}</Badge><Badge>{draft.status}</Badge></span>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between"><h2 className="font-semibold">Edit draft</h2>{selected && <span className="flex gap-2"><Badge tone="info">version {selected.version}</Badge>{isDirty && <Badge tone="warning">unsaved changes</Badge>}</span>}</div>
            {!selected && <p className="mt-4 text-sm text-slate-500">Select a draft to review it.</p>}
            {selected && (
              <div className="mt-4 space-y-4">
                <div><label className="mb-1 block text-xs font-semibold uppercase text-slate-500" htmlFor="subject">Subject</label><Input id="subject" value={subject} onChange={(event) => setSubject(event.target.value)} /></div>
                <div><label className="mb-1 block text-xs font-semibold uppercase text-slate-500" htmlFor="body">Body</label><Textarea id="body" rows={12} value={body} onChange={(event) => setBody(event.target.value)} /></div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => save.mutate()} disabled={save.isPending}>Save edits</Button>
                  <div className="flex items-center gap-2"><Input value={recipient} onChange={(event) => setRecipient(event.target.value)} placeholder="your own address" aria-label="Test recipient" className="w-56" /><Button variant="secondary" onClick={() => send.mutate()} disabled={isDirty || !recipient.trim() || send.isPending}><Send size={14} /> Test send</Button></div>
                </div>
                {isDirty && <p className="text-xs text-amber-700">Save your edits before test-sending — test send always uses the saved version.</p>}
                {(selected.founder?.source || selected.founder?.startup?.source) && (
                  <div className="rounded-md bg-slate-50 p-3 text-xs text-slate-600">
                    <p className="font-semibold text-slate-700">Evidence behind this draft</p>
                    <ul className="mt-1 space-y-1">
                      {selected.founder?.source && (
                        <li>Founder source: <a className="text-indigo-600 underline" href={selected.founder.source.url} target="_blank" rel="noreferrer">{selected.founder.source.title}</a> (captured {new Date(selected.founder.source.capturedAt).toLocaleDateString()})</li>
                      )}
                      {selected.founder?.startup?.source && (
                        <li>Startup source: <a className="text-indigo-600 underline" href={selected.founder.startup.source.url} target="_blank" rel="noreferrer">{selected.founder.startup.source.title}</a> (captured {new Date(selected.founder.startup.source.capturedAt).toLocaleDateString()})</li>
                      )}
                    </ul>
                  </div>
                )}
                {save.isSuccess && <StateMessage tone="empty">Saved as version {save.data.version}.</StateMessage>}
                {send.isSuccess && <StateMessage tone="empty">{send.data.sent ? 'Test message sent to the configured address.' : `Preview only — nothing sent. Subject: ${send.data.preview?.subject}`}</StateMessage>}
                {send.isError && <StateMessage>{send.error.message}</StateMessage>}
                <p className="flex items-center gap-1 text-xs text-slate-400"><ShieldCheck size={14} /> Mailer is disabled unless local SMTP is explicitly configured. Founder addresses are never recipients.</p>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="font-semibold">Timeline</h2>
            {events.isPending && <div className="mt-4"><Skeleton lines={4} /></div>}
            {events.isError && <div className="mt-4"><StateMessage>{isNoProfileError(events.error) ? 'No outreach activity yet. Drafts, test sends and tracked states will appear here.' : events.error.message}</StateMessage></div>}
            {!events.isPending && !events.isError && (events.data?.length ?? 0) === 0 && <div className="mt-4"><StateMessage tone="empty">No outreach activity yet. Drafts, test sends and tracked states will appear here.</StateMessage></div>}
            <ul className="mt-3 space-y-2">
              {events.data?.map((event) => (
                <li key={event.id} className="rounded-md bg-slate-50 px-3 py-2 text-sm">
                  <span className="flex items-center justify-between">
                    <span><span className="font-medium">{event.founderName ?? event.founderId}</span>{event.startupName ? <span className="text-slate-500"> · {event.startupName}</span> : null} — {event.type.replace('_', ' ')}</span>
                    <span className="text-xs text-slate-500">{new Date(event.occurredAt).toLocaleString()}</span>
                  </span>
                  {event.note && <span className="mt-0.5 block text-xs text-slate-500">{event.note}</span>}
                </li>
              ))}
            </ul>
            {selected && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                {(['contacted', 'replied', 'follow_up'] as const).map((value) => (
                  <Button key={value} variant="secondary" onClick={() => state.mutate({ founderId: selected.founderId, value })} disabled={state.isPending}>Mark {value.replace('_', ' ')}</Button>
                ))}
                <p className="w-full text-xs text-slate-500">{nextAction[selected.status] ?? ''} State changes are recorded manually for this demo.</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
