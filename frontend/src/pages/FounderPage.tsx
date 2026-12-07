import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, MailPlus } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { isNoProfileError } from '../lib/dashboard';
import { Badge, Button, Card, Skeleton, StateMessage } from '../components/ui';

export function FounderPage() {
  const { founderId = '' } = useParams();
  const queryClient = useQueryClient();
  const founder = useQuery({ queryKey: ['founder', founderId], queryFn: () => api.getFounder(founderId) });
  const generate = useMutation({
    mutationFn: () => api.generateDraft(founderId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['drafts'] }),
  });

  if (founder.isPending) return <Skeleton lines={8} />;
  if (founder.isError) return <StateMessage>{founder.error.message}</StateMessage>;
  const data = founder.data;

  return (
    <div>
      <section className="rounded-panel border border-line-soft bg-surface p-5 shadow-panel" aria-label="Founder summary">
      <Link to="/matches" className="inline-flex items-center gap-1.5 rounded text-sm text-ink-2 transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"><ArrowLeft size={14} /> Back to matches</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[28px] font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-[32px]">{data.name}</h1>
          <p className="mt-1.5 text-sm text-ink-3">{data.role} at {data.startup.name}</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <Badge tone="info">{data.startup.sector}</Badge>
            {data.startup.location && <Badge>{data.startup.location}</Badge>}
          </div>
        </div>
        <Button onClick={() => generate.mutate()} disabled={generate.isPending}><MailPlus size={16} /> {generate.isPending ? 'Generating…' : 'Generate email draft'}</Button>
      </div>
      </section>
      {generate.isError && <div className="mt-4"><StateMessage>{generate.error.message}{isNoProfileError(generate.error) && <> — <Link className="underline" to="/profile">add your background</Link> first.</>}</StateMessage></div>}
      {generate.isSuccess && (
        <div className="mt-4 space-y-2">
          <StateMessage tone="empty">
            {generate.data.existingDraft
              ? <>An existing draft (version {generate.data.version}) is already saved — your edits were kept. </>
              : <>Draft created in mode <strong>{generate.data.mode}</strong>. </>}
            <Link className="underline" to="/outreach">Review it →</Link>
          </StateMessage>
          {generate.data.grounding && generate.data.grounding.length > 0 && (
            <div className="rounded-control border border-line-soft bg-surface-sunk p-3 text-xs leading-relaxed text-ink-2">
              <p className="font-semibold text-ink">What this draft is grounded in</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {generate.data.grounding.map((item, index) => (
                  <li key={`${item.claim}-${index}`}>{item.claim} — {item.evidenceId ? 'sourced evidence linked' : 'your confirmed profile'}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-[17px] font-medium tracking-[-0.01em] text-ink">Background</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div><dt className="text-[11px] font-medium uppercase tracking-[0.09em] text-ink-3">Startup</dt><dd>{data.startup.name} · {data.startup.sector} {data.startup.location && `· ${data.startup.location}`}</dd></div>
            <div><dt className="text-[11px] font-medium uppercase tracking-[0.09em] text-ink-3">Bio</dt><dd>{data.bio ?? 'Not sourced'}</dd></div>
            <div><dt className="text-[11px] font-medium uppercase tracking-[0.09em] text-ink-3">Experience</dt><dd>{data.experience ?? 'Not sourced'}</dd></div>
            {data.background && <div><dt className="text-[11px] font-medium uppercase tracking-[0.09em] text-ink-3">Background</dt><dd>{data.background}</dd></div>}
          </dl>
        </Card>
        <Card>
          <h2 className="text-[17px] font-medium tracking-[-0.01em] text-ink">Evidence</h2>
          <p className="mt-1 text-xs text-ink-3">Every claim above is linked to a public source.</p>
          <ul className="mt-4 space-y-3 text-sm">
            {data.source && <li><Badge tone="info">{data.source.type}</Badge> <span>{data.source.title}</span><p className="mt-1 text-xs text-ink-3">{data.source.snippet}</p><a href={data.source.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-accent underline decoration-accent/30 underline-offset-4 transition-colors duration-150 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">Open source <ExternalLink size={12} /></a><p className="text-xs text-ink-3">Captured {new Date(data.source.capturedAt).toLocaleDateString()}</p></li>}
            {data.startup.source && <li><Badge>startup source</Badge> <span>{data.startup.source.title}</span><a href={data.startup.source.url} target="_blank" rel="noreferrer" className="ml-2 text-accent underline decoration-accent/30 underline-offset-4 transition-colors duration-150 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">Open</a></li>}
          </ul>
          {data.emails.length > 0 ? (
            <div className="mt-4">
              <h3 className="text-sm font-semibold">Published contact address</h3>
              <ul className="mt-2 space-y-2 text-sm">
                {data.emails.map((candidate) => (
                  <li key={candidate.id}>
                    <Badge tone="info">{candidate.status}</Badge>{' '}
                    <span className="font-medium">{candidate.email}</span>
                    {candidate.note && <p className="mt-1 text-xs text-ink-3">{candidate.note}</p>}
                    {candidate.source && (
                      <a href={candidate.source.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-accent underline decoration-accent/30 underline-offset-4 transition-colors duration-150 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                        Contact source: {candidate.source.title} <ExternalLink size={12} />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-4 text-xs text-ink-3">No founder email is published on the sources used for this profile; none is stored or guessed.</p>
          )}
          <p className="mt-4 rounded-control border border-warning-ink/20 bg-warning-bg p-3 text-xs leading-relaxed text-warning-ink">{data.emailNote} No email is sent to founders during this assignment.</p>
        </Card>
      </div>
    </div>
  );
}
