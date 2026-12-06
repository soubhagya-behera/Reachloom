import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, vi } from 'vitest';
import { DashboardPage } from './DashboardPage';
import { api } from '../lib/api';
import type { Draft, MatchItem, OutreachEvent, Profile, ProfileFact } from '../types/contracts';

vi.mock('../lib/api', () => ({
  api: {
    getProfile: vi.fn(),
    getMatches: vi.fn(),
    listDrafts: vi.fn(),
    listEvents: vi.fn(),
  },
}));

const mocked = vi.mocked(api);
const noProfile = () => Promise.reject(new Error('No profile for this session'));

function fact(kind: ProfileFact['kind'], label: string): ProfileFact {
  return { id: `${kind}-${label}`, kind, label, detail: null, confidence: 1, confirmed: true };
}

const fullProfile: Profile = {
  id: 'p1',
  headline: 'Product engineer interested in fintech',
  location: 'Bengaluru',
  summary: null,
  source: 'manual',
  facts: [fact('education', 'B.Tech'), fact('experience', 'Frontend intern'), fact('skill', 'Venture capital'), fact('interest', 'fintech')],
};

function match(name: string, score: number): MatchItem {
  return {
    founderId: `f-${name}`,
    founderName: name,
    role: 'Co-founder & CEO',
    startupId: `s-${name}`,
    startupName: `${name} Labs`,
    sector: 'fintech AI',
    stage: 'seed',
    location: 'Bengaluru',
    score,
    reasons: [
      {
        factor: 'shared_skill',
        label: 'Shared skill: Venture capital',
        weight: 0.3,
        evidenceId: 'ev1',
        evidence: { id: 'ev1', type: 'official_website', title: 'About page', url: 'https://example.in/about', capturedAt: '2026-12-01T00:00:00.000Z', snippet: null },
      },
    ],
    explanation: 'Recommended because shared skill',
  };
}

function renderDashboard() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/']}>
        <DashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mocked.getProfile.mockImplementation(noProfile);
  mocked.getMatches.mockImplementation(noProfile);
  mocked.listDrafts.mockImplementation(noProfile);
  mocked.listEvents.mockImplementation(noProfile);
});

test('empty dashboard shows onboarding, sample action and honest empty states', async () => {
  renderDashboard();
  expect(await screen.findByText(/Start with your headline/i)).toBeInTheDocument();
  const sampleLinks = await screen.findAllByRole('link', { name: /Try with sample profile/i });
  expect(sampleLinks.length).toBeGreaterThan(0);
  expect(sampleLinks[0]).toHaveAttribute('href', '/profile?sample=1');
  expect(screen.getByText(/prefills the form and saves nothing/i)).toBeInTheDocument();
  expect(screen.getAllByText('0%').length).toBeGreaterThan(0);
  expect(await screen.findByText(/No matches yet/i)).toBeInTheDocument();
  expect(screen.getAllByText(/No drafts yet/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/No outreach activity yet/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/Add background/i)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Complete profile/i })).toHaveAttribute('href', '/profile');
});

test('populated dashboard shows ordered top 3, draft attention, activity and metrics', async () => {
  mocked.getProfile.mockResolvedValue(fullProfile);
  mocked.getMatches.mockResolvedValue({
    items: [match('Zeta Rao', 0.5), match('Zero Zed', 0), match('Mira Shah', 0.9), match('Asha Verma', 0.5), match('Low Lin', 0.1)],
    page: 1,
    limit: 50,
    total: 4,
  });
  const drafts: Draft[] = [
    {
      id: 'd-contacted',
      founderId: 'f-mira',
      subject: 'Building in fintech AI',
      body: 'Hi',
      version: 2,
      mode: 'template',
      status: 'contacted',
      updatedAt: '2026-12-05T10:00:00.000Z',
      founder: { id: 'f-mira', name: 'Mira Shah', role: 'Co-founder & CEO', startup: { name: 'Mira Shah Labs', sector: 'fintech AI' } },
    },
    {
      id: 'd-awaiting',
      founderId: 'f-asha',
      subject: 'Re: building in fintech AI',
      body: 'Hi Asha',
      version: 1,
      mode: 'template',
      status: 'drafted',
      updatedAt: '2026-12-06T10:00:00.000Z',
      founder: { id: 'f-asha', name: 'Asha Verma', role: 'Co-founder & CEO', startup: { name: 'Asha Verma Labs', sector: 'fintech AI' } },
    },
  ];
  mocked.listDrafts.mockResolvedValue(drafts);
  const activity: OutreachEvent[] = [
    { id: 'e1', founderId: 'f-mira', founderName: 'Mira Shah', startupName: 'Mira Shah Labs', type: 'contacted', occurredAt: '2026-12-06T09:30:00.000Z', note: 'Met at a demo day' },
    { id: 'e2', founderId: 'f-asha', founderName: 'Asha Verma', startupName: 'Asha Verma Labs', type: 'drafted', occurredAt: '2026-12-06T10:00:00.000Z', note: null },
  ];
  mocked.listEvents.mockResolvedValue(activity);

  renderDashboard();

  await waitFor(() => expect(screen.getAllByText('Mira Shah').length).toBeGreaterThan(0));
  const topHeadings = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
  expect(topHeadings).toEqual(['Mira Shah', 'Asha Verma', 'Zeta Rao']);
  expect(screen.queryByText('Zero Zed')).not.toBeInTheDocument();
  expect(screen.queryByText('Low Lin')).not.toBeInTheDocument();
  expect(screen.getAllByText(/Shared skill: Venture capital/).length).toBeGreaterThan(0);
  expect(screen.getAllByRole('link', { name: /Source for: Shared skill/i }).length).toBeGreaterThan(0);
  const inspectLinks = screen.getAllByRole('link', { name: /Inspect founder/i });
  expect(inspectLinks).toHaveLength(3);
  expect(inspectLinks[0]).toHaveAttribute('href', '/founders/f-Mira Shah');
  expect(screen.getAllByText('100%').length).toBeGreaterThan(0);
  expect(screen.getByText('Drafts awaiting review')).toBeInTheDocument();
  expect(screen.getByText(/1 draft in total|2 drafts in total/)).toBeInTheDocument();
  expect(screen.getByText(/Met at a demo day/)).toBeInTheDocument();
  const openDrafts = screen.getAllByRole('link', { name: /Open draft/i });
  expect(openDrafts[0]).toHaveAttribute('href', '/outreach?draft=d-awaiting');
  expect(screen.getByRole('link', { name: /Discover founders/i })).toHaveAttribute('href', '/discover');
  expect(screen.getAllByRole('link', { name: /View matches/i }).every((link) => link.getAttribute('href') === '/matches')).toBe(true);
  expect(screen.getByRole('link', { name: /Review drafts/i })).toHaveAttribute('href', '/outreach');
});

test('one failed request does not make the whole dashboard unusable', async () => {
  mocked.getProfile.mockResolvedValue(fullProfile);
  mocked.getMatches.mockRejectedValue(new Error('Matches exploded'));
  mocked.listDrafts.mockResolvedValue([]);
  mocked.listEvents.mockResolvedValue([
    { id: 'e1', founderId: 'f1', founderName: 'Asha Verma', startupName: 'Asha Labs', type: 'drafted', occurredAt: '2026-12-06T10:00:00.000Z', note: 'Draft created' },
  ]);

  renderDashboard();

  expect(await screen.findByText(/Couldn’t load this section: Matches exploded/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();
  expect(screen.getByText('Asha Verma')).toBeInTheDocument();
  expect(screen.getByText(/Draft created/)).toBeInTheDocument();
  expect(screen.getAllByText(/No drafts yet/i).length).toBeGreaterThan(0);
  expect(screen.getByRole('link', { name: /Discover founders/i })).toHaveAttribute('href', '/discover');
});
