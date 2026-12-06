import { useState } from 'react';
import { Activity, Building2, LayoutDashboard, ListOrdered, Mail, Menu, Sparkles, UserRound, X } from 'lucide-react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { DiscoverPage } from './pages/DiscoverPage';
import { MatchesPage } from './pages/MatchesPage';
import { FounderPage } from './pages/FounderPage';
import { OutreachPage } from './pages/OutreachPage';

const NAV = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/profile', label: 'Background', icon: UserRound },
  { to: '/discover', label: 'Discover', icon: Building2 },
  { to: '/matches', label: 'Matches', icon: ListOrdered },
  { to: '/outreach', label: 'Outreach', icon: Mail },
];

function Shell() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const current =
    NAV.find((item) => (item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to)))?.label ?? 'Overview';

  return (
    <div className="relative min-h-screen bg-bg font-sans text-ink">
      <header className="flex items-center justify-between border-b border-line bg-surface/90 px-4 py-3 backdrop-blur lg:hidden">
        <Link to="/" className="flex items-center gap-2 font-semibold text-ink"><Sparkles className="text-accent-fill" size={18} /> Reachloom</Link>
        <button onClick={() => setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open} className="grid h-10 w-10 place-items-center rounded-control text-ink-2 transition-colors duration-150 hover:bg-accent-wash hover:text-ink"><Menu size={20} /></button>
      </header>

      <div className="flex">
        <aside className={`${open ? 'block' : 'hidden'} w-64 shrink-0 border-r border-line bg-surface/85 p-5 backdrop-blur lg:sticky lg:top-0 lg:block lg:h-screen`}>
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2 text-lg font-semibold text-ink"><Sparkles className="text-accent-fill" size={20} /> Reachloom</Link>
            <button className="grid h-10 w-10 place-items-center rounded-control text-ink-2 hover:bg-accent-wash lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={18} /></button>
          </div>
          <p className="mt-2 text-xs text-ink-3">Founder discovery, explained.</p>
          <nav className="mt-8 space-y-1" aria-label="Main navigation">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `flex h-10 items-center gap-3 rounded-control px-3 text-sm transition-colors duration-150 ease-emil focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${isActive ? 'bg-accent-wash font-medium text-ink' : 'text-ink-2 hover:bg-accent-wash hover:text-ink'}`}>
                <Icon size={18} /> {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-8 rounded-control border border-line-soft bg-surface-sunk p-3 text-xs leading-relaxed text-ink-3">
            <Activity size={16} className="mb-1 text-success-ink" />
            Preview-only by default. No founder is ever emailed during this assignment.
          </div>
        </aside>

        <main className="relative min-w-0 flex-1 p-4 sm:p-5 lg:p-8">
          <div aria-hidden="true" className="atmosphere pointer-events-none absolute inset-x-0 top-0 h-80" />
          <div className="relative mx-auto w-full max-w-[1200px]">
            {location.pathname !== '/' && (
              <div className="mb-6 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-ink-3">
                Reachloom <span>/</span> <span className="text-ink-2">{current}</span>
              </div>
            )}
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/discover" element={<DiscoverPage />} />
              <Route path="/matches" element={<MatchesPage />} />
              <Route path="/founders/:founderId" element={<FounderPage />} />
              <Route path="/outreach" element={<OutreachPage />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return <Shell />;
}
