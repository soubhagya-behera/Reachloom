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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <Link to="/" className="flex items-center gap-2 font-semibold"><Sparkles className="text-indigo-600" size={18} /> Reachloom</Link>
        <button onClick={() => setOpen(!open)} aria-label="Toggle navigation"><Menu size={20} /></button>
      </header>

      <div className="flex">
        <aside className={`${open ? 'block' : 'hidden'} w-64 shrink-0 border-r border-slate-200 bg-white p-5 lg:sticky lg:top-0 lg:block lg:h-screen`}>
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2 text-lg font-semibold"><Sparkles className="text-indigo-600" size={20} /> Reachloom</Link>
            <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={18} /></button>
          </div>
          <p className="mt-2 text-xs text-slate-500">Founder discovery, explained.</p>
          <nav className="mt-8 space-y-1" aria-label="Main navigation">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 ${isActive ? 'bg-indigo-50 font-medium text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                <Icon size={18} /> {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-8 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
            <Activity size={16} className="mb-1 text-teal-600" />
            Preview-only by default. No founder is ever emailed during this assignment.
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-5 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-400">
              Reachloom <span>/</span> <span className="text-slate-600">{current}</span>
            </div>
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
