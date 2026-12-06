import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CheckCircle2, Circle, ExternalLink, RefreshCw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import {
  draftsAwaitingReview,
  draftsByAttention,
  formatTimestamp,
  isNoProfileError,
  profileCompleteness,
  topMatches,
  workflowProgress,
} from '../lib/dashboard';
import { Badge, Button, Skeleton, StateMessage } from '../components/ui';

function SectionError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="space-y-2 py-3">
      <StateMessage>Couldn’t load this section: {message}</StateMessage>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        <RefreshCw size={14} /> Retry
      </Button>
    </div>
  );
}

function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="py-5 text-[13.5px] leading-relaxed text-ink-2">{children}</p>;
}

function SectionHeader({ title }: { title: string }) {
  return (
    <h2 className="border-b border-line-soft pb-2.5 text-[17px] font-semibold tracking-[-0.01em] text-ink">
      {title}
    </h2>
  );
}

function Metric({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.09em] text-ink-3">
        <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-accent/70" />
        {label}
      </p>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5">
        <span className="text-[27px] font-medium leading-none tracking-[-0.02em] tabular-nums text-ink sm:text-[38px]">
          {value}
        </span>
        {suffix && <span className="text-[10.5px] leading-tight text-ink-3">{suffix}</span>}
      </p>
    </div>
  );
}

function CompletenessBar({ percent }: { percent: number }) {
  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div
      role="progressbar"
      aria-label="Profile completeness"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="mt-3 h-1.5 overflow-hidden rounded-full bg-line-soft"
    >
      <div
        className={`h-full rounded-full bg-accent ${animate ? 'transition-[width] duration-[350ms] ease-emil' : ''}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export function DashboardPage() {
  const profile = useQuery({ queryKey: ['profile'], queryFn: api.getProfile, retry: false });
  const matches = useQuery({ queryKey: ['matches'], queryFn: api.getMatches, retry: false });
  const drafts = useQuery({ queryKey: ['drafts'], queryFn: api.listDrafts, retry: false });
  const events = useQuery({ queryKey: ['events'], queryFn: api.listEvents, retry: false });

  const profileData = profile.data ?? null;
  const profileMissing = profile.isError && isNoProfileError(profile.error);
  const completeness = profileCompleteness(profileData);
  const top = topMatches(matches.data?.items ?? []);
  const matchesTotal = matches.data?.total ?? 0;
  const draftsData = drafts.data ?? [];
  const eventsData = events.data ?? [];
  const awaiting = draftsAwaitingReview(draftsData);
  const tracked = eventsData.filter(
    (event) => event.type === 'contacted' || event.type === 'replied' || event.type === 'follow_up',
  ).length;
  const progress = workflowProgress({ profile: profileData, matchesTotal, drafts: draftsData, events: eventsData });
  const attentionDrafts = draftsByAttention(draftsData).slice(0, 3);
  const recentEvents = eventsData.slice(0, 5);

  const nextAction = !profileData
    ? {
        cta: 'Add your background',
        href: '/profile',
        support: 'Start with your headline, education, experience, skills and interests.',
      }
    : completeness.unconfirmedCount > 0
      ? {
          cta: 'Confirm your profile facts',
          href: '/profile',
          support: 'Ranking uses confirmed facts only.',
        }
      : matchesTotal === 0
        ? {
            cta: 'Browse founders',
            href: '/discover',
            support: 'No sourced overlap with your confirmed background yet.',
          }
        : awaiting > 0
          ? {
              cta: `Review ${awaiting} draft${awaiting === 1 ? '' : 's'}`,
              href: '/outreach',
              support: 'Edit and save before any permitted self-test send.',
            }
          : draftsData.length > 0
            ? {
                cta: 'Open outreach',
                href: '/outreach',
                support: 'Preview, self-test to your own address, and track replies.',
              }
            : {
                cta: 'Review your top matches',
                href: '/matches',
                support: 'Open a founder, check the evidence, then generate a draft.',
              };

  const metricValue = (pending: boolean, failed: boolean, value: number) => (pending || failed ? '—' : String(value));
  const matchesFailed = matches.isError && !isNoProfileError(matches.error);
  const draftsFailed = drafts.isError && !isNoProfileError(drafts.error);
  const eventsFailed = events.isError && !isNoProfileError(events.error);

  return (
    <div className="relative">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-10 h-[520px] overflow-hidden">
        <div className="rl-glow-cool rl-glow-a absolute -right-24 -top-32 h-[500px] w-[780px]" />
        <div className="rl-glow-warm rl-glow-b absolute -left-28 -top-24 h-[420px] w-[660px]" />
        <div className="rl-hero-dots absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-b from-transparent to-bg" />
      </div>

      <div className="relative">
        <h1 className="rl-display text-[30px] text-ink sm:text-[40px]">Overview</h1>
        <div aria-hidden="true" className="rl-thread mt-3 h-px w-24 opacity-80" />

        <section
          aria-label="Welcome and next step"
          className="mt-6 grid gap-6 sm:mt-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-center lg:gap-10"
        >
          <div className="rl-enter" style={{ animationDelay: '40ms' }}>
            <p className="rl-eyebrow flex items-center gap-2">
              <Sparkles size={13} className="text-accent" /> Next step
            </p>
            <h2 className="mt-2.5 max-w-[19ch] text-[25px] font-medium leading-[1.15] tracking-[-0.025em] text-ink sm:text-[34px]">
              Find Indian startup founders worth contacting.
            </h2>
            <p className="mt-2.5 max-w-[48ch] text-[14px] leading-relaxed text-ink-2 sm:text-[15px]">
              {nextAction.support}
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              <Link
                to={nextAction.href}
                className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(180deg,#3A3F5C_0%,#1E2033_100%)] px-5 text-[15px] font-medium text-white shadow-[0_1px_2px_rgb(23_23_26/0.18)] transition-[transform,filter,box-shadow] duration-[250ms] ease-emil hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-safe:active:scale-[0.97] sm:w-auto"
              >
                {nextAction.cta}
                <ArrowRight size={15} className="transition-transform duration-[250ms] ease-emil group-hover:translate-x-0.5" />
              </Link>
              {!profileData && !profile.isPending && (
                <Link
                  to="/profile?sample=1"
                  className="inline-flex items-center gap-1.5 self-start rounded text-[14px] font-medium text-ink-2 underline decoration-line underline-offset-4 transition-colors duration-150 ease-emil hover:text-ink hover:decoration-ink-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <Sparkles size={14} /> Try with sample profile
                </Link>
              )}
            </div>
            {!profileData && !profile.isPending && (
              <p className="mt-2.5 max-w-[46ch] text-[12px] leading-relaxed text-ink-3">
                Sample data is for demonstration only: it prefills the form and saves nothing until you explicitly confirm and save it.
              </p>
            )}
          </div>

          <div
            className="rl-enter rounded-panel border border-line bg-surface/75 p-4 shadow-panel backdrop-blur-md sm:p-5"
            style={{ animationDelay: '110ms' }}
          >
            <div className="flex items-baseline justify-between gap-3">
              <p className="rl-eyebrow">Profile completeness</p>
              <p className="text-[24px] font-medium leading-none tracking-[-0.02em] tabular-nums text-ink sm:text-[28px]">
                {profile.isPending ? '—' : `${completeness.percent}%`}
              </p>
            </div>
            <CompletenessBar percent={completeness.percent} />
            <ul className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12.5px] text-ink-2 lg:grid-cols-1">
              {completeness.checks.map((check) => (
                <li key={check.key} className="flex items-center gap-2">
                  {check.done ? (
                    <CheckCircle2 size={14} className="shrink-0 text-success-ink" />
                  ) : (
                    <Circle size={14} className="shrink-0 text-line" />
                  )}
                  <span className={check.done ? 'text-ink-2' : 'text-ink-3'}>{check.label}</span>
                  <span className="sr-only">{check.done ? 'complete' : 'not complete'}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3.5 border-t border-line-soft pt-2.5 text-[12px] leading-relaxed text-ink-3">
              {profileMissing || (!profileData && !profile.isPending)
                ? 'No profile yet. Ranking uses confirmed facts only.'
                : `${completeness.doneCount} of 6 checks · ${completeness.confirmedCount} confirmed facts`}
            </p>
          </div>
        </section>

        <nav
          aria-label="Guided workflow progress"
          className="rl-enter mt-7 border-t border-line-soft pt-3"
          style={{ animationDelay: '170ms' }}
        >
          <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 text-[12.5px]">
            {progress.map((step, index) => (
              <li key={step.key} className="flex items-center gap-1.5">
                <Link
                  to={step.href}
                  aria-current={step.current ? 'step' : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors duration-150 ease-emil focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                    step.done
                      ? 'text-ink'
                      : step.current
                        ? 'bg-accent-wash font-medium text-accent'
                        : 'text-ink-3 hover:bg-accent-wash hover:text-ink-2'
                  }`}
                >
                  {step.done ? (
                    <CheckCircle2 size={13} className="text-success-ink" />
                  ) : step.current ? (
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-warm" />
                  ) : (
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full border border-line" />
                  )}
                  {step.label}
                </Link>
                {index < progress.length - 1 && <span aria-hidden="true" className="text-line">→</span>}
              </li>
            ))}
          </ol>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-3">
            Ticks come from your saved data. A preview-only check sends nothing and leaves no record; the self-test step
            completes only after a permitted test send is recorded.
          </p>
        </nav>

        <section
          aria-label="Key metrics"
          className="rl-enter mt-7 grid grid-cols-3 gap-4 border-t border-line-soft pt-5 sm:gap-10"
          style={{ animationDelay: '220ms' }}
        >
          <Metric
            label="Relevant founders"
            value={metricValue(matches.isPending, matchesFailed, matchesTotal)}
            suffix={matchesFailed ? 'unavailable' : undefined}
          />
          <Metric
            label="Drafts to review"
            value={metricValue(drafts.isPending, draftsFailed, awaiting)}
            suffix={draftsFailed ? 'unavailable' : `of ${draftsData.length}`}
          />
          <Metric
            label="Outreach activity"
            value={metricValue(events.isPending, eventsFailed, eventsData.length)}
            suffix={eventsFailed ? 'unavailable' : `${tracked} tracked`}
          />
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-10">
          <section aria-label="Top founder matches" className="rl-enter min-w-0" style={{ animationDelay: '260ms' }}>
            <SectionHeader title="Top founder matches" />
            <div>
              {matches.isPending && (
                <div className="py-4">
                  <Skeleton lines={6} />
                </div>
              )}
              {matchesFailed && <SectionError message={(matches.error as Error).message} onRetry={() => matches.refetch()} />}
              {matches.isError && isNoProfileError(matches.error) && (
                <EmptyNote>No matches yet. Add your background first, then ranking will surface founders with a genuine overlap.</EmptyNote>
              )}
              {!matches.isPending && !matches.isError && top.length === 0 && (
                <EmptyNote>
                  No relevant founders yet. Add more confirmed skills, interests, education or experience, or browse the full directory in{' '}
                  <Link className="underline" to="/discover">
                    Discover
                  </Link>
                  .
                </EmptyNote>
              )}
              {top.map((match, index) => (
                <article
                  key={match.founderId}
                  className={`group border-b border-line-soft py-4 last:border-0 ${
                    index === 0 ? '-mx-3 rounded-control bg-[linear-gradient(90deg,rgb(244_247_255/0.9),transparent_70%)] px-3' : ''
                  }`}
                >
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 gap-3">
                      <span
                        className="mt-0.5 w-5 shrink-0 text-[12px] font-medium tabular-nums text-ink-3"
                        aria-label={`Rank ${index + 1}`}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-[16px] font-semibold text-ink">{match.founderName}</h3>
                        <p className="mt-0.5 text-[12.5px] text-ink-3">
                          {match.role} · {match.startupName} · {match.sector}
                        </p>
                      </div>
                    </div>
                    <p className="flex shrink-0 items-baseline gap-1.5 pl-8 sm:pl-0">
                      <span
                        className={`text-[24px] font-medium leading-none tracking-[-0.02em] tabular-nums ${
                          index === 0 ? 'text-accent' : 'text-ink'
                        }`}
                      >
                        {match.score.toFixed(2)}
                      </span>
                      <span className="text-[10px] uppercase tracking-wide text-ink-3">match</span>
                    </p>
                  </div>

                  <ul className="mt-2.5 space-y-1 pl-8">
                    {match.reasons.slice(0, 3).map((reason, reasonIndex) => (
                      <li
                        key={`${reason.factor}-${reasonIndex}`}
                        className="flex flex-wrap items-baseline gap-x-1.5 text-[12.5px]"
                      >
                        <span className="text-ink-2">{reason.label}</span>
                        <span className="tabular-nums text-ink-3">+{reason.weight.toFixed(2)}</span>
                        {reason.evidence && (
                          <a
                            href={reason.evidence.url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Source for: ${reason.label}`}
                            className="inline-flex items-center gap-0.5 rounded text-accent underline decoration-accent/30 underline-offset-4 transition-colors duration-150 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                          >
                            source <ExternalLink size={10} />
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-2.5 pl-8">
                    <Link
                      to={`/founders/${match.founderId}`}
                      className="group/link inline-flex items-center gap-1 rounded text-[12.5px] font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors duration-150 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    >
                      Inspect founder{' '}
                      <ArrowRight size={12} className="transition-transform duration-150 group-hover/link:translate-x-0.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <div className="space-y-8">
            <section aria-label="Drafts requiring attention" className="rl-enter" style={{ animationDelay: '310ms' }}>
              <SectionHeader title="Drafts requiring attention" />
              <div className="divide-y divide-line-soft">
                {drafts.isPending && (
                  <div className="py-4">
                    <Skeleton lines={4} />
                  </div>
                )}
                {draftsFailed && <SectionError message={(drafts.error as Error).message} onRetry={() => drafts.refetch()} />}
                {drafts.isError && isNoProfileError(drafts.error) && (
                  <EmptyNote>No drafts yet. Generate one from a ranked founder’s profile.</EmptyNote>
                )}
                {!drafts.isPending && !drafts.isError && draftsData.length === 0 && (
                  <EmptyNote>No drafts yet. Generate one from a ranked founder’s profile.</EmptyNote>
                )}
                {attentionDrafts.map((draft) => (
                  <div key={draft.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium text-ink">
                        {draft.founder?.name ?? draft.founderId}
                        {draft.founder?.startup?.name ? (
                          <span className="font-normal text-ink-3"> · {draft.founder.startup.name}</span>
                        ) : null}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-ink-3">
                        <Badge tone={draft.status === 'drafted' ? 'warning' : 'info'}>{draft.status.replace('_', ' ')}</Badge>
                        {formatTimestamp(draft.updatedAt ?? draft.createdAt)}
                      </p>
                      <p className="mt-1 truncate text-[12px] text-ink-3">{draft.subject}</p>
                    </div>
                    <Link
                      to={`/outreach?draft=${draft.id}`}
                      className="inline-flex items-center gap-1 rounded text-[12.5px] font-medium text-accent underline decoration-accent/30 underline-offset-4 transition-colors duration-150 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    >
                      Open draft <ArrowRight size={12} />
                    </Link>
                  </div>
                ))}
                {draftsData.length > attentionDrafts.length && (
                  <p className="py-2 text-[12px] text-ink-3">
                    {attentionDrafts.length} of {draftsData.length} shown.{' '}
                    <Link className="text-accent underline" to="/outreach">
                      View all
                    </Link>
                  </p>
                )}
              </div>
            </section>

            <section aria-label="Recent activity" className="rl-enter" style={{ animationDelay: '350ms' }}>
              <SectionHeader title="Recent activity" />
              <div>
                {events.isPending && (
                  <div className="py-4">
                    <Skeleton lines={4} />
                  </div>
                )}
                {eventsFailed && <SectionError message={(events.error as Error).message} onRetry={() => events.refetch()} />}
                {events.isError && isNoProfileError(events.error) && (
                  <EmptyNote>No outreach activity yet. Drafts, test sends and tracked states will appear here.</EmptyNote>
                )}
                {!events.isPending && !events.isError && eventsData.length === 0 && (
                  <EmptyNote>No outreach activity yet. Drafts, test sends and tracked states will appear here.</EmptyNote>
                )}
                <ul className="divide-y divide-line-soft">
                  {recentEvents.map((event) => (
                    <li key={event.id} className="flex gap-3 py-2.5 text-[12.5px]">
                      <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent/70" />
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <span className="text-ink-2">
                            <span className="font-medium text-ink">{event.founderName ?? event.founderId}</span>
                            {event.startupName ? <span className="text-ink-3"> · {event.startupName}</span> : null}
                            <span className="text-ink-3"> — {event.type.replace('_', ' ')}</span>
                          </span>
                          <time className="text-[11.5px] tabular-nums text-ink-3" dateTime={event.occurredAt}>
                            {formatTimestamp(event.occurredAt)}
                          </time>
                        </p>
                        {event.note && <p className="mt-0.5 text-[11.5px] text-ink-3">{event.note}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
