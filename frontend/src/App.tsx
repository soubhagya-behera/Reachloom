import { useQuery } from '@tanstack/react-query';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { fetchHealth } from './lib/api';

function Home() {
  const health = useQuery({ queryKey: ['health'], queryFn: fetchHealth, retry: false });

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-semibold">Reachloom</h1>
      <p className="mt-2 text-slate-600">
        Founder discovery foundation. Full workflow arrives in later phases.
      </p>
      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-4" aria-live="polite">
        <h2 className="font-medium">Backend health</h2>
        {health.isPending && <p className="text-slate-500">Checking…</p>}
        {health.isError && <p className="text-red-600">Backend unavailable: {health.error.message}</p>}
        {health.isSuccess && (
          <ul className="mt-2 text-sm text-slate-700">
            <li>status: {health.data.status}</li>
            <li>ai mode: {health.data.aiMode}</li>
            <li>database connected: {String(health.data.dbConnected)}</li>
            <li>mail enabled: {String(health.data.mailEnabled)}</li>
          </ul>
        )}
      </section>
      <nav className="mt-6 flex gap-4 text-sm text-indigo-700 underline">
        <Link to="/">Home</Link>
        <Link to="/foundation">Foundation notes</Link>
      </nav>
    </main>
  );
}

function Foundation() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-semibold">Foundation</h1>
      <p className="mt-2 text-slate-600">
        Phase 1 establishes the monorepo, contracts, database and CI. The discovery workflow is
        intentionally not implemented yet.
      </p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/foundation" element={<Foundation />} />
      </Routes>
    </BrowserRouter>
  );
}
