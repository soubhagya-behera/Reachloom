import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { Badge, Card, Input, Skeleton, StateMessage } from '../components/ui';

export function DiscoverPage() {
  const [search, setSearch] = useState('');
  const startups = useQuery({ queryKey: ['startups', search], queryFn: () => api.listStartups(search) });

  return (
    <div>
      <h1 className="text-2xl font-semibold">Discover founders</h1>
      <p className="mt-1 text-sm text-slate-500">Curated Indian startups and their public, source-backed founder profiles.</p>
      <div className="mt-6 max-w-md"><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by company or sector" aria-label="Search startups" /></div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {startups.isPending && <div className="col-span-full"><Skeleton lines={6} /></div>}
        {startups.isError && <StateMessage>{startups.error.message}</StateMessage>}
        {startups.data?.items.length === 0 && <StateMessage tone="empty">No startups match that search.</StateMessage>}
        {startups.data?.items.map((startup) => (
          <Card key={startup.id} className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2"><Building2 size={18} className="text-indigo-600" /><h2 className="font-semibold">{startup.name}</h2></div>
              <div className="mt-2 flex flex-wrap gap-2"><Badge tone="info">{startup.sector}</Badge>{startup.stage && <Badge>{startup.stage}</Badge>}{startup.location && <Badge>{startup.location}</Badge>}</div>
              <p className="mt-3 text-sm text-slate-600">{startup.description}</p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3">
              {startup.founders.map((founder) => (
                <Link key={founder.id} to={`/founders/${founder.id}`} className="flex items-center justify-between rounded-md px-2 py-2 text-sm hover:bg-slate-50">
                  <span><span className="font-medium">{founder.name}</span><span className="ml-2 text-slate-500">{founder.role}</span></span><ArrowUpRight size={16} className="text-slate-400" />
                </Link>
              ))}
              {startup.source && <a className="mt-2 inline-block text-xs text-indigo-600 underline" href={startup.source.url} target="_blank" rel="noreferrer">Source: {startup.source.title} (captured {new Date(startup.source.capturedAt).toLocaleDateString()})</a>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
