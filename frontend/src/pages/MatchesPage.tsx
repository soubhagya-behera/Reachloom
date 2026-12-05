import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { Badge, Card, Skeleton, StateMessage } from '../components/ui';

export function MatchesPage() {
  const matches = useQuery({ queryKey: ['matches'], queryFn: api.getMatches, retry: false });
  const startups = useQuery({ queryKey: ['startups', ''], queryFn: () => api.listStartups('') });

  const founders = new Map<string, { name: string; role: string; startup: string }>();
  startups.data?.items.forEach((startup) => {
    startup.founders.forEach((founder) => founders.set(founder.id, { name: founder.name, role: founder.role, startup: startup.name }));
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-semibold">Recommended founders</h1><p className="mt-1 text-sm text-slate-500">Deterministic ranking. Every recommendation shows why.</p></div>
        <Badge tone="info"><Sparkles size={12} className="mr-1" /> explainable</Badge>
      </div>
      <div className="mt-6 space-y-3">
        {matches.isPending && <Skeleton lines={8} />}
        {matches.isError && <StateMessage>{matches.error.message}. Add your background first.</StateMessage>}
        {matches.data?.items.length === 0 && <StateMessage tone="empty">No rankings available yet.</StateMessage>}
        {matches.data?.items.map((match, index) => {
          const founder = founders.get(match.founderId);
          return (
            <Card key={match.founderId} className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-sm font-semibold text-indigo-700">{index + 1}</div>
                <div>
                  <h2 className="font-semibold">{founder?.name ?? match.founderId}</h2>
                  <p className="text-sm text-slate-500">{founder?.role} · {founder?.startup}</p>
                  <p className="mt-1 text-xs text-slate-500">{match.explanation}</p>
                  <div className="mt-2 flex flex-wrap gap-1">{match.reasons.map((reason) => <Badge key={reason.factor} tone="success">{reason.label}</Badge>)}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right"><div className="text-lg font-semibold text-indigo-700">{match.score.toFixed(2)}</div><div className="text-xs text-slate-400">relevance</div></div>
                <Link to={`/founders/${match.founderId}`} className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700">View <ArrowRight size={14} /></Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
