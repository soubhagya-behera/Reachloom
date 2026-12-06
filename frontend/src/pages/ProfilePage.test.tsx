import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, vi } from 'vitest';
import { ProfilePage } from './ProfilePage';
import { api } from '../lib/api';
import type { Profile } from '../types/contracts';

vi.mock('../lib/api', () => ({
  api: {
    getProfile: vi.fn(),
    createProfile: vi.fn(),
    uploadResume: vi.fn(),
    confirmFact: vi.fn(),
    deleteFact: vi.fn(),
  },
}));

const mocked = vi.mocked(api);

const savedProfile: Profile = {
  id: 'p1',
  headline: 'Real person headline',
  location: 'Pune',
  summary: null,
  source: 'manual',
  facts: [],
};

function renderProfile(entry: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[entry]}>
        <ProfilePage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mocked.createProfile.mockResolvedValue({ ...savedProfile, headline: 'Product engineer interested in venture-backed fintech and consumer AI' });
});

test('sample query param only prefills; saving requires explicit confirmation', async () => {
  mocked.getProfile.mockRejectedValue(new Error('No profile for this session'));
  renderProfile('/profile?sample=1');

  expect(await screen.findByText(/Demonstration sample profile — not saved/i)).toBeInTheDocument();
  expect(screen.getByLabelText('Headline')).toHaveValue('Product engineer interested in venture-backed fintech and consumer AI');
  expect(screen.getByLabelText(/Skills \(comma separated\)/i)).toHaveValue('Venture capital, Product management, TypeScript, React');
  const save = screen.getByRole('button', { name: /Save sample profile/i });
  expect(save).toBeDisabled();
  expect(mocked.createProfile).not.toHaveBeenCalled();

  fireEvent.click(save);
  expect(mocked.createProfile).not.toHaveBeenCalled();

  fireEvent.click(screen.getByLabelText(/I understand this is demonstration sample data/i));
  expect(save).not.toBeDisabled();
  fireEvent.click(save);

  await waitFor(() => expect(mocked.createProfile).toHaveBeenCalledTimes(1));
  const savedInput = mocked.createProfile.mock.calls[0]?.[0] as { headline: string; facts: { kind: string; label: string }[] };
  expect(savedInput.headline).toBe('Product engineer interested in venture-backed fintech and consumer AI');
  expect(savedInput.facts).toEqual(expect.arrayContaining([
    { kind: 'skill', label: 'Venture capital' },
    { kind: 'education', label: 'B.Tech' },
  ]));
});

test('prefill button does not overwrite a saved profile and clear removes sample data', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  renderProfile('/profile');

  expect(await screen.findByText(/Real person headline|0 facts/i)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Prefill sample profile/i }));

  expect(screen.getByLabelText('Headline')).toHaveValue('Product engineer interested in venture-backed fintech and consumer AI');
  expect(screen.getByText(/Demonstration sample profile — not saved/i)).toBeInTheDocument();
  expect(screen.getByText(/You already have a saved profile/i)).toBeInTheDocument();
  expect(mocked.createProfile).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: /Save sample profile/i })).toBeDisabled();

  fireEvent.click(screen.getByRole('button', { name: /Clear sample data/i }));
  expect(screen.getByLabelText('Headline')).toHaveValue('');
  expect(screen.queryByText(/Demonstration sample profile — not saved/i)).not.toBeInTheDocument();
  expect(mocked.createProfile).not.toHaveBeenCalled();
});
