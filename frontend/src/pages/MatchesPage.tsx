import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ExternalLink, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { isNoProfileError } from '../lib/dashboard';
import { Badge, Card, Skeleton, StateMessage } from '../components/ui';

export function MatchesPage() {
  const matches = useQuery({ queryKey: ['matches'], queryFn: api.getMatches, retry: false });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Top matches for your background</h1>
          <p className="mt-1 text-sm text-slate-500">
            Ranked by shared skills, sector interest, experience, education, location and stage.
            Founders with no sourced overlap are not listed here — see Discover for the full directory.
          </p>
        </div>
        <Badge tone="info"><Sparkles size={12} className="mr-1" /> explainable</Badge>
      </div>
      <div className="mt-6 space-y-3">
        {matches.isPending && <Skeleton lines={8} />}
        {matches.isError && (
          <div className="space-y-2">
            {isNoProfileError(matches.error)
              ? <StateMessage tone="empty">No matches yet — ranking needs your confirmed background first.</StateMessage>
              : <StateMessage>{matches.error.message}</StateMessage>}
            <p className="text-sm text-slate-600">
              <Link className="text-indigo-600 underline" to="/profile">Add your background first</Link> — confirmed skills, interests, education and experience power the ranking.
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
          <Card key={match.founderId} className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-sm font-semibold text-indigo-700">{index + 1}</div>
              <div>
                <h2 className="font-semibold">{match.founderName}</h2>
                <p className="text-sm text-slate-500">{match.role} · {match.startupName} · {match.sector}</p>
                <p className="mt-1 text-xs text-slate-500">{match.explanation}</p>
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
                          className="inline-flex items-center gap-0.5 text-xs text-indigo-600 underline"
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
              <div className="text-right"><div className="text-lg font-semibold text-indigo-700">{match.score.toFixed(2)}</div><div className="text-xs text-slate-500">relevance</div></div>
              <Link to={`/founders/${match.founderId}`} className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700">View <ArrowRight size={14} /></Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
