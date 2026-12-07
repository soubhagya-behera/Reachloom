import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Send, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { isNoProfileError } from '../lib/dashboard';
import { Badge, Button, Card, Input, Label, PageHeader, Skeleton, StateMessage, Textarea } from '../components/ui';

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
      <PageHeader
        eyebrow="Outreach"
        title="Outreach review"
        description="Edit every draft. Test delivery only; no founder is emailed."
      />
      {drafts.data && drafts.data.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Draft status summary">
          {Object.entries(statusCounts).map(([status, count]) => (
            <Badge key={status} tone="info">{status.replace('_', ' ')}: {count}</Badge>
          ))}
        </div>
      )}
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card>
          <h2 className="text-[17px] font-medium tracking-[-0.01em] text-ink">Drafts</h2>
          {drafts.isPending && <div className="mt-4"><Skeleton /></div>}
          {drafts.isError && (isNoProfileError(drafts.error)
            ? <div className="mt-4"><StateMessage tone="empty">No drafts yet — add your background, then generate a draft from a founder profile.</StateMessage></div>
            : <div className="mt-4"><StateMessage>{drafts.error.message}</StateMessage></div>)}
          {drafts.data?.length === 0 && <div className="mt-4"><StateMessage tone="empty">Generate a draft from a founder profile.</StateMessage></div>}
          <ul className="mt-3 space-y-2">
            {drafts.data?.map((draft) => (
              <li key={draft.id}>
                <button onClick={() => select(draft.id, draft.subject, draft.body)} className={`w-full rounded-control border p-3 text-left text-sm transition-[background-color,border-color,box-shadow] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${selectedId === draft.id ? 'border-accent/50 bg-accent-wash shadow-sm' : 'border-line-soft bg-surface-solid/60 hover:bg-surface-sunk'}`}>
                  <span className="font-medium">{draft.founder?.name ?? draft.founderId}</span>
                  <span className="mt-1 flex gap-2"><Badge tone="info">{draft.mode}</Badge><Badge>{draft.status}</Badge></span>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-5">
          <Card>
            <div className="flex items-center justify-between"><h2 className="text-[17px] font-medium tracking-[-0.01em] text-ink">Edit draft</h2>{selected && <span className="flex gap-2"><Badge tone="info">version {selected.version}</Badge>{isDirty && <Badge tone="warning">unsaved changes</Badge>}</span>}</div>
            {!selected && <p className="mt-4 text-sm text-ink-3">Select a draft to review it.</p>}
            {selected && (
              <div className="mt-4 space-y-4">
                <div><Label htmlFor="subject">Subject</Label><Input id="subject" value={subject} onChange={(event) => setSubject(event.target.value)} /></div>
                <div><Label htmlFor="body">Body</Label><Textarea id="body" rows={12} value={body} onChange={(event) => setBody(event.target.value)} /></div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => save.mutate()} disabled={save.isPending}>Save edits</Button>
                  <div className="flex items-center gap-2"><Input value={recipient} onChange={(event) => setRecipient(event.target.value)} placeholder="your own address" aria-label="Test recipient" className="w-56" /><Button variant="secondary" onClick={() => send.mutate()} disabled={isDirty || !recipient.trim() || send.isPending}><Send size={14} /> Test send</Button></div>
                </div>
                {isDirty && <p className="text-xs text-warning-ink">Save your edits before test-sending — test send always uses the saved version.</p>}
                {(selected.founder?.source || selected.founder?.startup?.source) && (
                  <div className="rounded-control border border-line-soft bg-surface-sunk p-3 text-xs leading-relaxed text-ink-2">
                    <p className="font-semibold text-ink">Evidence behind this draft</p>
                    <ul className="mt-1 space-y-1">
                      {selected.founder?.source && (
                        <li>Founder source: <a className="text-accent underline" href={selected.founder.source.url} target="_blank" rel="noreferrer">{selected.founder.source.title}</a> (captured {new Date(selected.founder.source.capturedAt).toLocaleDateString()})</li>
                      )}
                      {selected.founder?.startup?.source && (
                        <li>Startup source: <a className="text-accent underline" href={selected.founder.startup.source.url} target="_blank" rel="noreferrer">{selected.founder.startup.source.title}</a> (captured {new Date(selected.founder.startup.source.capturedAt).toLocaleDateString()})</li>
                      )}
                    </ul>
                  </div>
                )}
                {save.isSuccess && <StateMessage tone="empty">Saved as version {save.data.version}.</StateMessage>}
                {send.isSuccess && <StateMessage tone="empty">{send.data.sent ? 'Test message sent to the configured address.' : `Preview only — nothing sent. Subject: ${send.data.preview?.subject}`}</StateMessage>}
                {send.isError && <StateMessage>{send.error.message}</StateMessage>}
                <p className="flex items-center gap-1 text-xs text-ink-3"><ShieldCheck size={14} /> Mailer is disabled unless local SMTP is explicitly configured. Founder addresses are never recipients.</p>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-[17px] font-medium tracking-[-0.01em] text-ink">Timeline</h2>
            {events.isPending && <div className="mt-4"><Skeleton lines={4} /></div>}
            {events.isError && <div className="mt-4"><StateMessage tone={isNoProfileError(events.error) ? 'empty' : 'error'}>{isNoProfileError(events.error) ? 'No outreach activity yet. Drafts, test sends and tracked states will appear here.' : events.error.message}</StateMessage></div>}
            {!events.isPending && !events.isError && (events.data?.length ?? 0) === 0 && <div className="mt-4"><StateMessage tone="empty">No outreach activity yet. Drafts, test sends and tracked states will appear here.</StateMessage></div>}
            <ul className="mt-3 space-y-2">
              {events.data?.map((event) => (
                <li key={event.id} className="border-b border-line-soft py-2.5 text-sm last:border-0">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span><span className="font-medium text-ink">{event.founderName ?? event.founderId}</span>{event.startupName ? <span className="text-ink-3"> · {event.startupName}</span> : null} <span className="text-ink-3">— {event.type.replace('_', ' ')}</span></span>
                    <span className="text-xs tabular-nums text-ink-3">{new Date(event.occurredAt).toLocaleString()}</span>
                  </span>
                  {event.note && <span className="mt-0.5 block text-xs text-ink-3">{event.note}</span>}
                </li>
              ))}
            </ul>
            {selected && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-line-soft pt-4">
                {(['contacted', 'replied', 'follow_up'] as const).map((value) => (
                  <Button key={value} variant="secondary" onClick={() => state.mutate({ founderId: selected.founderId, value })} disabled={state.isPending}>Mark {value.replace('_', ' ')}</Button>
                ))}
                <p className="w-full text-xs text-ink-3">{nextAction[selected.status] ?? ''} State changes are recorded manually for this demo.</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
