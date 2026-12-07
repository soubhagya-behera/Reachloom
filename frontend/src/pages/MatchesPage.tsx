import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ExternalLink, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { isNoProfileError } from '../lib/dashboard';
import { Badge, Card, PageHeader, Skeleton, StateMessage } from '../components/ui';

export function MatchesPage() {
  const matches = useQuery({ queryKey: ['matches'], queryFn: api.getMatches, retry: false });

  return (
    <div>
      <PageHeader
        eyebrow="Matches"
        title="Top matches for your background"
        description="Ranked by shared skills, sector interest, experience, education, location and stage. Founders with no sourced overlap are not listed here — see Discover for the full directory."
        actions={<Badge tone="info"><Sparkles size={12} className="mr-1" /> explainable</Badge>}
      />
      <div className="mt-5 space-y-3">
        {matches.isPending && <Skeleton lines={8} />}
        {matches.isError && (
          <div className="space-y-2">
            {isNoProfileError(matches.error)
              ? <StateMessage tone="empty">No matches yet — ranking needs your confirmed background first.</StateMessage>
              : <StateMessage>{matches.error.message}</StateMessage>}
            <p className="text-sm text-ink-2">
              <Link className="text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent" to="/profile">Add your background first</Link> — confirmed skills, interests, education and experience power the ranking.
            </p>
          </div>
        )}
        {matches.data?.items.length === 0 && (
          <StateMessage tone="empty">
            No founders match your confirmed background yet. Add more skills, interests, education or experience on the{' '}
            <Link className="underline" to="/profile">Background page</Link>, or browse the full directory in{' '}
            <Link className="underline" to="/discover">Discover</Link>.
          </StateMessage>
        )}
        {matches.data?.items.map((match, index) => (
          <Card key={match.founderId} className="flex flex-col gap-3 transition-[box-shadow,border-color] duration-200 ease-out hover:border-line hover:shadow-pop md:flex-row md:items-center md:justify-between">
            <div className="flex gap-4">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-control text-sm font-semibold tabular-nums ${index === 0 ? 'bg-ink text-white' : 'bg-accent-wash text-accent'}`}>{index + 1}</div>
              <div>
                <h2 className="text-[16px] font-medium tracking-[-0.01em] text-ink">{match.founderName}</h2>
                <p className="text-sm text-ink-3">{match.role} · {match.startupName} · {match.sector}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-3">{match.explanation}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {match.reasons.map((reason) => (
                    <span key={reason.factor} className="inline-flex items-center gap-1">
                      <Badge tone="success">{reason.label} · +{reason.weight.toFixed(2)}</Badge>
                      {reason.evidence && (
                        <a
                          href={reason.evidence.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Source for: ${reason.label}`}
                          className="inline-flex items-center gap-0.5 text-xs text-accent underline decoration-accent/30 underline-offset-4 transition-colors duration-150 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                        >
                          source <ExternalLink size={11} />
                        </a>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right"><div className="text-lg font-semibold tabular-nums text-ink">{match.score.toFixed(2)}</div><div className="text-xs text-ink-3">relevance</div></div>
              <Link to={`/founders/${match.founderId}`} className="inline-flex h-9 items-center gap-1.5 rounded-control bg-ink px-4 text-sm font-medium text-white shadow-sm transition-[transform,background-color,box-shadow] duration-200 ease-out hover:bg-ink/90 hover:shadow-panel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-safe:active:scale-[0.97]">View <ArrowRight size={14} /></Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
