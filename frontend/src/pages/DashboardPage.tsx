import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  ListOrdered,
  Mail,
  RefreshCw,
  Sparkles,
  Target,
  UserRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import {
  draftsAwaitingReview,
  draftsByAttention,
  formatTimestamp,
  guidedSteps,
  isNoProfileError,
  profileCompleteness,
  topMatches,
  workflowProgress,
} from '../lib/dashboard';
import { Badge, Button, Card, Skeleton, StateMessage } from '../components/ui';

function SectionError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="space-y-2">
      <StateMessage>Couldn’t load this section: {message}</StateMessage>
      <Button variant="secondary" onClick={onRetry}>
        <RefreshCw size={14} /> Retry
      </Button>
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
  const steps = guidedSteps({ profile: profileData, matchesTotal, drafts: draftsData, events: eventsData });
  const progress = workflowProgress({ profile: profileData, matchesTotal, drafts: draftsData, events: eventsData });
  const attentionDrafts = draftsByAttention(draftsData).slice(0, 3);
  const recentEvents = eventsData.slice(0, 5);
  const anyLoading = profile.isPending || matches.isPending || drafts.isPending || events.isPending;

  const nextAction = !profileData
    ? {
        cta: 'Add your background',
        href: '/profile',
        text: 'Start with your headline, education, experience, skills and interests. Ranking uses confirmed facts only.',
      }
    : completeness.unconfirmedCount > 0
      ? {
          cta: 'Confirm your profile facts',
          href: '/profile',
          text: `${completeness.unconfirmedCount} proposed fact${completeness.unconfirmedCount === 1 ? '' : 's'} await${completeness.unconfirmedCount === 1 ? 's' : ''} confirmation before ranking can use ${completeness.unconfirmedCount === 1 ? 'it' : 'them'}.`,
        }
      : matchesTotal === 0
        ? {
            cta: 'Browse founders in Discover',
            href: '/discover',
            text: 'No founder has a sourced overlap with your confirmed background yet. Broaden your skills or interests, or browse the full directory.',
          }
        : awaiting > 0
          ? {
              cta: `Review ${awaiting} draft${awaiting === 1 ? '' : 's'} awaiting review`,
              href: '/outreach',
              text: 'Drafts are grounded in sourced facts. Edit and save before any permitted self-test send.',
            }
          : draftsData.length > 0
            ? {
                cta: 'Open outreach workspace',
                href: '/outreach',
                text: 'Preview your saved draft, run a permitted self-test to your own address if configured, and keep contacted, replied or follow-up states up to date.',
              }
            : {
                cta: 'Review your top matches',
                href: '/matches',
                text: 'Open a founder, check the evidence behind the score, then generate a grounded draft.',
              };

  const metricValue = (pending: boolean, failed: boolean, value: number) => (pending || failed ? '—' : String(value));

  return (
    <div>
      <h1 className="text-2xl font-semibold">Overview</h1>
      <p className="mt-1 text-sm text-slate-500">Your founder discovery workspace at a glance — every number below comes from your actual profile, matches, drafts and activity.</p>

      <section aria-label="Welcome and next step" className="mt-6 overflow-hidden rounded-xl bg-indigo-700 text-white shadow-sm">
        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_320px]">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-indigo-200">
              <Sparkles size={14} /> Reachloom — founder intelligence, explained
            </p>
            <h2 className="mt-2 text-xl font-semibold lg:text-2xl">Find Indian startup founders worth contacting — with evidence for every claim.</h2>
            <p className="mt-2 max-w-2xl text-sm text-indigo-100">
              Add your background, get an explainable ranked shortlist, review source-backed founder profiles, then edit a grounded draft before any test send. Founders with no sourced overlap are never presented as recommendations.
            </p>
            <div className="mt-5 rounded-lg bg-white/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-200">Next step</p>
              <p className="mt-1 text-sm">{nextAction.text}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link to={nextAction.href} className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  {nextAction.cta} <ArrowRight size={15} />
                </Link>
                {!profileData && !profile.isPending && (
                  <Link to="/profile?sample=1" className="inline-flex items-center gap-2 rounded-md border border-white/60 px-3 py-2 text-sm font-medium text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                    <Sparkles size={15} /> Try with sample profile
                  </Link>
                )}
              </div>
              {!profileData && !profile.isPending && (
                <p className="mt-2 text-xs text-indigo-200">Sample data is for demonstration only: it prefills the form and saves nothing until you explicitly confirm and save it.</p>
              )}
            </div>
          </div>

          <div className="rounded-lg bg-white/10 p-4">
            <div className="flex items-baseline justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-200">Profile completeness</p>
              <p className="text-lg font-semibold tabular-nums">{profile.isPending ? '—' : `${completeness.percent}%`}</p>
            </div>
            <div
              role="progressbar"
              aria-label="Profile completeness"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completeness.percent}
              className="mt-2 h-2 rounded-full bg-white/25"
            >
              <div className="h-2 rounded-full bg-white transition-all" style={{ width: `${completeness.percent}%` }} />
            </div>
            <ul className="mt-3 space-y-1 text-xs text-indigo-100">
              {completeness.checks.map((check) => (
                <li key={check.key} className="flex items-center gap-2">
                  {check.done ? <CheckCircle2 size={13} className="text-teal-300" /> : <Circle size={13} className="text-indigo-300" />}
                  {check.label}
                  <span className="sr-only">{check.done ? 'complete' : 'not complete'}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-indigo-200">
              {profileMissing || (!profileData && !profile.isPending)
                ? 'No profile yet — completeness is 0% until you add one.'
                : `${completeness.doneCount} of 6 checks complete · ${completeness.confirmedCount} confirmed facts`}
            </p>
          </div>
        </div>

        <nav aria-label="Guided workflow progress" className="border-t border-white/15 px-6 py-4">
          <ol className="flex flex-wrap items-center gap-2 text-sm">
            {progress.map((step, index) => (
              <li key={step.key} className="flex items-center gap-2">
                <Link to={step.href} aria-current={step.current ? 'step' : undefined} className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${step.done ? 'bg-white text-indigo-700' : step.current ? 'bg-white/20 text-white ring-1 ring-white' : 'text-indigo-100 hover:bg-white/10'}`}>
                  {step.done ? <CheckCircle2 size={14} /> : <span className="font-semibold tabular-nums">{index + 1}</span>}
                  {step.label}
                </Link>
                {index < progress.length - 1 && <span aria-hidden="true" className="text-indigo-300">→</span>}
              </li>
            ))}
          </ol>
        </nav>
      </section>

      <section aria-label="Key metrics" className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500"><UserRound size={15} className="text-indigo-600" /> Profile completeness</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{profile.isPending || (profile.isError && !profileMissing) ? '—' : `${completeness.percent}%`}</p>
          <p className="mt-1 text-xs text-slate-500">{profileData ? `${completeness.doneCount} of 6 checks · ${completeness.confirmedCount} confirmed facts` : 'Add your background to begin'}</p>
        </Card>
        <Card>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500"><Target size={15} className="text-indigo-600" /> Relevant founders discovered</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{metricValue(matches.isPending, matches.isError && !isNoProfileError(matches.error), matchesTotal)}</p>
          <p className="mt-1 text-xs text-slate-500">{matches.isError && !isNoProfileError(matches.error) ? 'Matches unavailable right now' : 'Founders with score above zero'}</p>
        </Card>
        <Card>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500"><FileText size={15} className="text-indigo-600" /> Drafts awaiting review</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{metricValue(drafts.isPending, drafts.isError && !isNoProfileError(drafts.error), awaiting)}</p>
          <p className="mt-1 text-xs text-slate-500">{drafts.isError && !isNoProfileError(drafts.error) ? 'Drafts unavailable right now' : `${draftsData.length} draft${draftsData.length === 1 ? '' : 's'} in total`}</p>
        </Card>
        <Card>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500"><Activity size={15} className="text-teal-600" /> Outreach activity</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{metricValue(events.isPending, events.isError && !isNoProfileError(events.error), eventsData.length)}</p>
          <p className="mt-1 text-xs text-slate-500">{events.isError && !isNoProfileError(events.error) ? 'Activity unavailable right now' : `${tracked} tracked state${tracked === 1 ? '' : 's'} recorded`}</p>
        </Card>
      </section>

      {anyLoading && (
        <div className="mt-6" aria-label="Loading dashboard">
          <Skeleton lines={4} />
        </div>
      )}

      <section aria-label="Quick actions" className="mt-6 flex flex-wrap gap-2">
        <Link to={profileData ? '/profile' : '/profile'} className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
          <UserRound size={15} /> {profileData ? 'Edit profile' : 'Complete profile'}
        </Link>
        <Link to="/discover" className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
          <Target size={15} /> Discover founders
        </Link>
        <Link to="/matches" className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-visible focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
          <ListOrdered size={15} /> View matches
        </Link>
        <Link to="/outreach" className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
          <Mail size={15} /> Review drafts
        </Link>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">Top founder matches</h2>
            <Link to="/matches" className="text-sm text-indigo-600 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600">View all matches</Link>
          </div>
          <div className="mt-4 space-y-4">
            {matches.isPending && <Skeleton lines={6} />}
            {matches.isError && !isNoProfileError(matches.error) && <SectionError message={matches.error.message} onRetry={() => matches.refetch()} />}
            {matches.isError && isNoProfileError(matches.error) && (
              <StateMessage tone="empty">No matches yet — add your background first, then ranking will surface founders with a genuine overlap.</StateMessage>
            )}
            {!matches.isPending && !matches.isError && top.length === 0 && (
              <StateMessage tone="empty">No relevant founders yet. Add more confirmed skills, interests, education or experience, or browse the full directory in <Link className="underline" to="/discover">Discover</Link>.</StateMessage>
            )}
            {top.map((match, index) => (
              <article key={match.founderId} className="rounded-lg border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-sm font-semibold text-indigo-700 tabular-nums" aria-label={`Rank ${index + 1}`}>{index + 1}</span>
                    <div>
                      <h3 className="font-semibold">{match.founderName}</h3>
                      <p className="text-sm text-slate-500">{match.role} · {match.startupName} · {match.sector}</p>
                    </div>
                  </div>
                  <p className="text-right"><span className="block text-lg font-semibold text-indigo-700 tabular-nums">{match.score.toFixed(2)}</span><span className="text-xs text-slate-500">relevance</span></p>
                </div>
                <ul className="mt-3 space-y-1.5">
                  {match.reasons.slice(0, 3).map((reason, reasonIndex) => (
                    <li key={`${reason.factor}-${reasonIndex}`} className="flex flex-wrap items-center gap-1.5 text-xs">
                      <Badge tone="success">{reason.label} · +{reason.weight.toFixed(2)}</Badge>
                      {reason.evidence && (
                        <a href={reason.evidence.url} target="_blank" rel="noreferrer" aria-label={`Source for: ${reason.label}`} className="inline-flex items-center gap-0.5 text-indigo-600 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600">
                          source <ExternalLink size={11} />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
                <Link to={`/founders/${match.founderId}`} className="mt-3 inline-flex items-center gap-1 rounded-md bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                  Inspect founder <ArrowRight size={14} />
                </Link>
              </article>
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">Drafts requiring attention</h2>
              <Link to="/outreach" className="text-sm text-indigo-600 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600">Open outreach</Link>
            </div>
            <div className="mt-4 space-y-3">
              {drafts.isPending && <Skeleton lines={4} />}
              {drafts.isError && !isNoProfileError(drafts.error) && <SectionError message={drafts.error.message} onRetry={() => drafts.refetch()} />}
              {drafts.isError && isNoProfileError(drafts.error) && <StateMessage tone="empty">No drafts yet — generate one from a ranked founder’s profile.</StateMessage>}
              {!drafts.isPending && !drafts.isError && draftsData.length === 0 && <StateMessage tone="empty">No drafts yet — generate one from a ranked founder’s profile.</StateMessage>}
              {attentionDrafts.map((draft) => (
                <div key={draft.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{draft.founder?.name ?? draft.founderId}{draft.founder?.startup?.name ? <span className="font-normal text-slate-500"> · {draft.founder.startup.name}</span> : null}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <Badge tone={draft.status === 'drafted' ? 'warning' : 'info'}>{draft.status.replace('_', ' ')}</Badge>
                      Updated {formatTimestamp(draft.updatedAt ?? draft.createdAt)}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-400">{draft.subject}</p>
                  </div>
                  <Link to={`/outreach?draft=${draft.id}`} className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                    Open draft <ArrowRight size={14} />
                  </Link>
                </div>
              ))}
              {draftsData.length > attentionDrafts.length && (
                <p className="text-xs text-slate-500">Showing {attentionDrafts.length} of {draftsData.length} drafts. <Link className="text-indigo-600 underline" to="/outreach">View all</Link></p>
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">Recent activity</h2>
              <Link to="/outreach" className="text-sm text-indigo-600 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600">Full timeline</Link>
            </div>
            <div className="mt-4">
              {events.isPending && <Skeleton lines={4} />}
              {events.isError && !isNoProfileError(events.error) && <SectionError message={events.error.message} onRetry={() => events.refetch()} />}
              {events.isError && isNoProfileError(events.error) && <StateMessage tone="empty">No outreach activity yet. Drafts, test sends and tracked states will appear here.</StateMessage>}
              {!events.isPending && !events.isError && eventsData.length === 0 && <StateMessage tone="empty">No outreach activity yet. Drafts, test sends and tracked states will appear here.</StateMessage>}
              <ul className="space-y-2">
                {recentEvents.map((event) => (
                  <li key={event.id} className="rounded-md bg-slate-50 px-3 py-2 text-sm">
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                      <span>
                        <span className="font-medium">{event.founderName ?? event.founderId}</span>
                        {event.startupName ? <span className="text-slate-500"> · {event.startupName}</span> : null}
                        <span className="text-slate-600"> — {event.type.replace('_', ' ')}</span>
                      </span>
                      <time className="text-xs text-slate-500" dateTime={event.occurredAt}>{formatTimestamp(event.occurredAt)}</time>
                    </span>
                    {event.note && <span className="mt-0.5 block text-xs text-slate-500">{event.note}</span>}
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      </div>

      <Card className="mt-6">
        <h2 className="font-semibold">How Reachloom works — your guided journey</h2>
        <p className="mt-1 text-sm text-slate-500">Follow the steps in order. Ticks are derived from your actual data — a preview-only check sends nothing and leaves no record, so that step completes only after a permitted test send is recorded.</p>
        <ol className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.key} className={`rounded-lg border p-3 ${step.current ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200'}`}>
              <Link to={step.href} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 rounded-md">
                <span className="flex items-center gap-2 text-sm font-medium">
                  {step.done ? <CheckCircle2 size={16} className="text-teal-600" /> : <Circle size={16} className={step.current ? 'text-indigo-600' : 'text-slate-300'} />}
                  <span className="tabular-nums text-slate-400">{index + 1}.</span> {step.label}
                  {step.current && <Badge tone="info">current</Badge>}
                </span>
                <span className="mt-1 block text-xs text-slate-500">{step.detail}</span>
              </Link>
            </li>
          ))}
        </ol>
        {!profileData && !profile.isPending && (
          <p className="mt-4 text-sm text-slate-600">
            New here? <Link to="/profile?sample=1" className="font-medium text-indigo-600 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600">Try with sample profile</Link> — demonstration data that only prefills the form. Nothing is saved until you explicitly confirm and save it.
          </p>
        )}
      </Card>
    </div>
  );
}
