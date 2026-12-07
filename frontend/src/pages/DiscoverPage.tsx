import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Building2, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { Badge, Card, Input, PageHeader, Skeleton, StateMessage } from '../components/ui';

export function DiscoverPage() {
  const [search, setSearch] = useState('');
  const startups = useQuery({ queryKey: ['startups', search], queryFn: () => api.listStartups(search) });

  return (
    <div>
      <PageHeader
        eyebrow="Discover"
        title="Discover founders"
        description="Curated Indian startups and their public, source-backed founder profiles."
      />
      <div className="relative mt-5 max-w-md">
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by company or sector"
          aria-label="Search startups"
          className="pl-10"
        />
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {startups.isPending && <div className="col-span-full"><Skeleton lines={6} /></div>}
        {startups.isError && <StateMessage>{startups.error.message}</StateMessage>}
        {startups.data?.items.length === 0 && <StateMessage tone="empty">No startups match that search.</StateMessage>}
        {startups.data?.items.map((startup) => (
          <Card key={startup.id} className="flex flex-col justify-between transition-[box-shadow,border-color] duration-200 ease-out hover:border-line hover:shadow-pop">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-control bg-teal-wash text-teal">
                  <Building2 size={17} aria-hidden="true" />
                </span>
                <h2 className="text-[16px] font-medium tracking-[-0.01em] text-ink">{startup.name}</h2>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <Badge tone="info">{startup.sector}</Badge>
                {startup.stage && <Badge>{startup.stage}</Badge>}
                {startup.location && <Badge>{startup.location}</Badge>}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">{startup.description}</p>
            </div>
            <div className="mt-4 border-t border-line-soft pt-3">
              {startup.founders.map((founder) => (
                <Link
                  key={founder.id}
                  to={`/founders/${founder.id}`}
                  className="group flex items-center justify-between gap-3 rounded-control px-2.5 py-2 text-sm transition-colors duration-200 ease-out hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <span className="min-w-0">
                    <span className="font-medium text-ink">{founder.name}</span>
                    <span className="ml-2 text-ink-3">{founder.role}</span>
                  </span>
                  <ArrowUpRight size={16} className="shrink-0 text-ink-3 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                </Link>
              ))}
              {startup.source && (
                <a
                  className="mt-2 inline-block max-w-full break-words text-xs text-accent underline decoration-accent/30 underline-offset-4 transition-colors duration-150 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                  href={startup.source.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Source: {startup.source.title} (captured {new Date(startup.source.capturedAt).toLocaleDateString()})
                </a>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
