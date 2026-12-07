import { useState } from 'react';
import { Activity, Building2, LayoutDashboard, ListOrdered, Mail, Menu, UserRound, X } from 'lucide-react';
import { Link, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { SilkBackground } from './components/SilkBackground';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { DiscoverPage } from './pages/DiscoverPage';
import { MatchesPage } from './pages/MatchesPage';
import { FounderPage } from './pages/FounderPage';
import { OutreachPage } from './pages/OutreachPage';

const NAV = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard },
  { to: '/profile', label: 'Background', icon: UserRound },
  { to: '/discover', label: 'Discover', icon: Building2 },
  { to: '/matches', label: 'Matches', icon: ListOrdered },
  { to: '/outreach', label: 'Outreach', icon: Mail },
];

/* Workspace wordmark — same editorial treatment as the landing logo:
   solid "Reach" + Instrument Serif italic "loom". */
function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`text-[17px] font-semibold tracking-[-0.01em] text-ink ${className}`}>
      Reach<span className="font-serif text-[20px] font-normal italic tracking-normal">loom</span>
    </span>
  );
}

function Shell() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="relative min-h-screen font-sans text-ink">
      <header className="flex items-center justify-between border-b border-line-soft bg-surface px-4 py-3 backdrop-blur-md lg:hidden">
        <Link to="/app" aria-label="Reachloom overview" className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
          <Wordmark />
        </Link>
        <button onClick={() => setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open} className="grid h-10 w-10 place-items-center rounded-control text-ink-2 transition-colors duration-150 hover:bg-accent-wash hover:text-ink motion-safe:active:scale-[0.97]">
          <Menu size={20} />
        </button>
      </header>

      <div className="flex">
        <aside className={`${open ? 'block' : 'hidden'} w-60 shrink-0 border-r border-line-soft bg-surface p-4 backdrop-blur-md lg:sticky lg:top-0 lg:block lg:h-screen`}>
          <div className="flex items-center justify-between px-1">
            <Link to="/app" aria-label="Reachloom overview" className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
              <Wordmark />
            </Link>
            <button className="grid h-9 w-9 place-items-center rounded-control text-ink-2 hover:bg-accent-wash lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation">
              <X size={18} />
            </button>
          </div>
          <p className="mt-1.5 px-1 text-xs text-ink-3">Founder discovery, explained.</p>
          <nav className="mt-6 space-y-1" aria-label="Main navigation">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/app'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex h-9 items-center gap-2.5 rounded-control px-3 text-sm transition-[background-color,color,box-shadow] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-safe:active:scale-[0.98] ${
                    isActive ? 'bg-ink font-medium text-white shadow-panel' : 'text-ink-2 hover:bg-surface-solid hover:text-ink'
                  }`
                }
              >
                <Icon size={17} /> {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-6 rounded-panel border border-line-soft bg-surface-sunk p-3 text-[11.5px] leading-relaxed text-ink-3">
            <Activity size={15} className="mb-1.5 text-success-ink" />
            Preview-only by default. No founder is ever emailed during this assignment.
          </div>
          <Link
            to="/"
            className="mt-1.5 flex h-9 items-center gap-2.5 rounded-control px-3 text-sm text-ink-2 transition-[background-color,color] duration-200 ease-out hover:bg-surface-solid hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <span aria-hidden="true" className="font-serif text-[17px] italic leading-none text-teal">R</span> Landing page
          </Link>
        </aside>

        <main className="relative min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <div className="relative mx-auto w-full max-w-[1180px]">
            {/* Wayfinding lives in the sidebar active state + each page's
                eyebrow heading, so no separate breadcrumb duplicates it. */}
            <div key={location.pathname} className="ws-enter">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      {/* One persistent silk instance for the whole product: mounted above
          the routes so navigation never restarts the shader. */}
      <SilkBackground />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<Shell />}>
          <Route path="/app" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/matches" element={<MatchesPage />} />
          <Route path="/founders/:founderId" element={<FounderPage />} />
          <Route path="/outreach" element={<OutreachPage />} />
        </Route>
      </Routes>
    </>
  );
}
