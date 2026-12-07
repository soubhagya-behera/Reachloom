import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, vi } from 'vitest';
import { ProfilePage } from './ProfilePage';
import { api } from '../lib/api';
import type { Profile } from '../types/contracts';

vi.mock('../lib/api', () => ({
  isConnectionError: (error: unknown) =>
    error instanceof Error && error.message.includes('Could not reach the Reachloom API'),
  workspaceStatusOfError: (error: unknown) => (error as { workspaceStatus?: string } | null)?.workspaceStatus,
  httpStatusOfError: (error: unknown) => (error as { status?: number } | null)?.status,
  api: {
    getProfile: vi.fn(),
    createProfile: vi.fn(),
    updateProfile: vi.fn(),
    uploadResume: vi.fn(),
    confirmFact: vi.fn(),
    updateFact: vi.fn(),
    addFact: vi.fn(),
    deleteFact: vi.fn(),
  },
}));

const mocked = vi.mocked(api);

const savedProfile: Profile = {
  id: 'p2',
  name: 'Jamie Rao',
  headline: 'Backend developer',
  location: 'Pune',
  summary: null,
  source: 'manual',
  facts: [
    { id: 'f1', kind: 'education', label: 'MCA', detail: null, confidence: 1, confirmed: true },
    { id: 'f2', kind: 'skill', label: 'Python', detail: null, confidence: 1, confirmed: true },
    { id: 'f3', kind: 'skill', label: 'Java', detail: null, confidence: 0.7, confirmed: false },
  ],
};

const batch1 = {
  id: 'b1',
  fileName: 'jane-cv.pdf',
  fileType: 'PDF',
  totalExtracted: 9,
  addedCount: 4,
  duplicatesSkipped: 3,
  conflicts: 1,
  createdAt: '2026-12-06T10:00:00.000Z',
};
const batch2 = {
  ...batch1,
  id: 'b2',
  fileName: 'jane-cv-2026.pdf',
  addedCount: 0,
  duplicatesSkipped: 9,
  conflicts: 0,
  createdAt: '2026-12-06T11:00:00.000Z',
};
function uploadResult(batch: typeof batch1) {
  return {
    profile: savedProfile,
    batch,
    addedCount: batch.addedCount,
    duplicatesSkipped: batch.duplicatesSkipped,
    conflictCount: batch.conflicts,
    retainedFile: false,
  };
}

function profileFetchError(status: number, workspaceStatus: 'created' | 'restored') {
  return Object.assign(new Error('No profile for this session'), { status, workspaceStatus });
}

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
  localStorage.clear();
  mocked.createProfile.mockResolvedValue(savedProfile);
  mocked.updateProfile.mockResolvedValue(savedProfile);
  mocked.addFact.mockResolvedValue(savedProfile.facts[1]);
  mocked.updateFact.mockResolvedValue({ ...savedProfile.facts[1], label: 'Advanced Python', kind: 'experience' });
  mocked.confirmFact.mockResolvedValue({ ...savedProfile.facts[2], confirmed: true });
  mocked.deleteFact.mockResolvedValue(undefined);
});

test('sample query param only prefills; saving requires explicit confirmation', async () => {
  mocked.getProfile.mockRejectedValue(new Error('No profile for this session'));
  renderProfile('/profile?sample=1');

  expect(await screen.findByText(/Demonstration sample profile — not saved/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/Full name/i)).toHaveValue('Alex Sharma');
  expect(screen.getByLabelText('Professional headline')).toHaveValue('Product engineer interested in venture-backed fintech and consumer AI');
  expect(await screen.findByRole('button', { name: 'Remove sample Venture capital' })).toBeInTheDocument();
  const save = screen.getAllByRole('button', { name: /Save sample profile/i })[0];
  expect(save).toBeDisabled();
  expect(mocked.createProfile).not.toHaveBeenCalled();

  fireEvent.click(save);
  expect(mocked.createProfile).not.toHaveBeenCalled();

  fireEvent.click(screen.getByLabelText(/I understand this is demonstration sample data/i));
  expect(save).not.toBeDisabled();
  fireEvent.click(save);

  await waitFor(() => expect(mocked.createProfile).toHaveBeenCalledTimes(1));
  const savedInput = mocked.createProfile.mock.calls[0]?.[0] as { name?: string; headline: string; facts: { kind: string; label: string }[] };
  expect(savedInput.name).toBe('Alex Sharma');
  expect(savedInput.headline).toBe('Product engineer interested in venture-backed fintech and consumer AI');
  expect(savedInput.facts).toEqual(expect.arrayContaining([
    { kind: 'skill', label: 'Venture capital' },
    { kind: 'education', label: 'B.Tech Computer Science' },
  ]));
});

test('prefill button does not overwrite a saved profile and clear restores saved values', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  renderProfile('/profile');

  expect(await screen.findByDisplayValue('Backend developer')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Prefill sample profile/i }));

  expect(screen.getByLabelText('Professional headline')).toHaveValue('Product engineer interested in venture-backed fintech and consumer AI');
  expect(screen.getByText(/Demonstration sample profile — not saved/i)).toBeInTheDocument();
  expect(screen.getByText(/You already have a saved profile/i)).toBeInTheDocument();
  expect(mocked.createProfile).not.toHaveBeenCalled();
  expect(screen.getAllByRole('button', { name: /Save sample profile/i })[0]).toBeDisabled();

  fireEvent.click(screen.getByRole('button', { name: /Clear sample data/i }));
  expect(screen.getByLabelText('Professional headline')).toHaveValue('Backend developer');
  expect(screen.queryByText(/Demonstration sample profile — not saved/i)).not.toBeInTheDocument();
  expect(mocked.createProfile).not.toHaveBeenCalled();
});

test('loads saved personal information and confirmed facts; proposed facts stay in review', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  renderProfile('/profile');

  expect(await screen.findByDisplayValue('Jamie Rao')).toBeInTheDocument();
  expect(screen.getByLabelText('Location')).toHaveValue('Pune');
  expect(screen.getByText('MCA')).toBeInTheDocument();
  expect(screen.getByText('Python')).toBeInTheDocument();
  expect(screen.getByText('1 pending confirmation')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Confirm Java' })).toBeInTheDocument();
  expect(screen.getAllByText(/4 of 6 complete/).length).toBeGreaterThan(0);
  expect(screen.getByText(/Name: added/)).toBeInTheDocument();
  // No comma-separated category fields remain.
  expect(screen.queryByLabelText(/Skills \(comma separated\)/i)).not.toBeInTheDocument();
});

test('shows honest empty states and readiness for a new user', async () => {
  mocked.getProfile.mockRejectedValue(new Error('No profile for this session'));
  renderProfile('/profile');

  expect(await screen.findByText(/No education yet/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/Full name/i)).toHaveValue('');
  expect(screen.getAllByText(/0 of 6 complete/).length).toBeGreaterThan(0);
  expect(screen.getByText(/Name: not added/)).toBeInTheDocument();
  expect(screen.getByText(/No proposed facts awaiting review/i)).toBeInTheDocument();
});

test('saves personal information with success feedback', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  renderProfile('/profile');

  const headline = await screen.findByDisplayValue('Backend developer');
  fireEvent.change(headline, { target: { value: 'Senior backend developer' } });
  fireEvent.click(screen.getAllByRole('button', { name: 'Save changes' })[0]);

  await waitFor(() => expect(mocked.updateProfile).toHaveBeenCalledTimes(1));
  expect(mocked.updateProfile.mock.calls[0]?.[0]).toEqual({
    name: 'Jamie Rao',
    headline: 'Senior backend developer',
    location: 'Pune',
  });
  expect(await screen.findByText('Profile saved.')).toBeInTheDocument();
});

test('keeps typed values and shows the error when personal save fails', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  mocked.updateProfile.mockRejectedValue(new Error('Save failed on server'));
  renderProfile('/profile');

  const headline = await screen.findByDisplayValue('Backend developer');
  fireEvent.change(headline, { target: { value: 'Senior backend developer' } });
  fireEvent.click(screen.getAllByRole('button', { name: 'Save changes' })[0]);

  expect(await screen.findByText(/Save failed on server/)).toBeInTheDocument();
  expect(screen.getByLabelText('Professional headline')).toHaveValue('Senior backend developer');
});

test('adds a manual fact through its category group', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  renderProfile('/profile');

  fireEvent.click(await screen.findByRole('button', { name: 'Add skills fact' }));
  fireEvent.change(screen.getByLabelText(/New skills fact/i), { target: { value: 'Go' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add fact' }));

  await waitFor(() => expect(mocked.addFact).toHaveBeenCalledWith({ kind: 'skill', label: 'Go' }));
});

test('edits a confirmed fact category and value and saves through the API', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  renderProfile('/profile');

  fireEvent.click(await screen.findByRole('button', { name: 'Edit Python' }));
  const valueInput = screen.getByLabelText('Fact value');
  expect(valueInput).toHaveValue('Python');
  fireEvent.change(valueInput, { target: { value: 'Advanced Python' } });
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'experience' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save fact' }));

  await waitFor(() => expect(mocked.updateFact).toHaveBeenCalledWith('f2', { label: 'Advanced Python', kind: 'experience' }));
  await waitFor(() => expect(screen.queryByLabelText('Fact value')).not.toBeInTheDocument());
});

test('edits a proposed fact before confirming it, keeping it proposed', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  renderProfile('/profile');

  fireEvent.click(await screen.findByRole('button', { name: 'Edit Java' }));
  fireEvent.change(screen.getByLabelText('Fact value'), { target: { value: 'Advanced Java' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save fact' }));

  await waitFor(() => expect(mocked.updateFact).toHaveBeenCalledWith('f3', { label: 'Advanced Java', kind: 'skill' }));
  await waitFor(() => expect(screen.queryByLabelText('Fact value')).not.toBeInTheDocument());
  // Still awaiting confirmation afterwards (editing never confirms).
  expect(screen.getByRole('button', { name: 'Confirm Java' })).toBeInTheDocument();
});

test('disables saving an empty fact value and shows server errors without closing the editor', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  mocked.updateFact.mockRejectedValue(new Error('That fact already exists on this profile'));
  renderProfile('/profile');

  fireEvent.click(await screen.findByRole('button', { name: 'Edit Python' }));
  const save = screen.getByRole('button', { name: 'Save fact' });
  expect(save).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Fact value'), { target: { value: '' } });
  expect(save).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Fact value'), { target: { value: 'Java' } });
  expect(save).not.toBeDisabled();
  fireEvent.click(save);

  expect(await screen.findByText(/already exists/i)).toBeInTheDocument();
  expect(screen.getByLabelText('Fact value')).toBeInTheDocument();
});

test('shows a lost-workspace notice only when a fresh workspace was issued (created + 404) and this browser previously had a workspace', async () => {
  mocked.getProfile.mockRejectedValue(profileFetchError(404, 'created'));
  const first = renderProfile('/profile');
  expect(await screen.findByText(/No education yet/i)).toBeInTheDocument();
  expect(screen.queryByText(/find your previous Reachloom profile/i)).not.toBeInTheDocument();
  first.unmount();

  localStorage.setItem('reachloom_workspace_seen', '1');
  renderProfile('/profile');
  expect(await screen.findByText(/find your previous Reachloom profile in this browser/i)).toBeInTheDocument();
  expect(screen.getByText(/fresh profile in a new workspace/i)).toBeInTheDocument();
});

test('does not show the lost-workspace notice for a restored session with no profile (restored + 404 + marker)', async () => {
  localStorage.setItem('reachloom_workspace_seen', '1');
  mocked.getProfile.mockRejectedValue(profileFetchError(404, 'restored'));
  renderProfile('/profile');

  expect(await screen.findByText(/No education yet/i)).toBeInTheDocument();
  expect(screen.queryByText(/find your previous Reachloom profile/i)).not.toBeInTheDocument();
});

test('does not show the lost-workspace notice for a network error even with the marker set', async () => {
  localStorage.setItem('reachloom_workspace_seen', '1');
  mocked.getProfile.mockRejectedValue(new Error('Could not reach the Reachloom API server. Start the backend (npm run dev:backend) and try again.'));
  renderProfile('/profile');

  expect(await screen.findByText(/Could not reach the Reachloom API/i)).toBeInTheDocument();
  expect(screen.queryByText(/find your previous Reachloom profile/i)).not.toBeInTheDocument();
});

test('does not show the lost-workspace notice for a server error even when a workspace was created', async () => {
  localStorage.setItem('reachloom_workspace_seen', '1');
  mocked.getProfile.mockRejectedValue(Object.assign(new Error('Unexpected error'), { status: 500, workspaceStatus: 'created' }));
  renderProfile('/profile');

  expect(await screen.findByText(/No education yet/i)).toBeInTheDocument();
  expect(screen.queryByText(/find your previous Reachloom profile/i)).not.toBeInTheDocument();
});

test('loads a restored profile normally with no lost-workspace notice', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  renderProfile('/profile');

  expect(await screen.findByDisplayValue('Backend developer')).toBeInTheDocument();
  expect(screen.queryByText(/find your previous Reachloom profile/i)).not.toBeInTheDocument();
  await waitFor(() => expect(localStorage.getItem('reachloom_workspace_seen')).toBe('1'));
});

test('marks a browser as having a workspace once a profile loads', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  renderProfile('/profile');
  expect(await screen.findByDisplayValue('Backend developer')).toBeInTheDocument();
  await waitFor(() => expect(localStorage.getItem('reachloom_workspace_seen')).toBe('1'));
});

test('offers no reset control when a profile is saved', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  renderProfile('/profile');

  expect(await screen.findByDisplayValue('Backend developer')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /reset/i })).toBeNull();
  expect(screen.queryByRole('heading', { name: /reset profile/i })).toBeNull();
  expect(screen.queryByText(/Reset your profile permanently/i)).toBeNull();
});

test('flags a conflicting proposed fact and confirms-and-replaces only on explicit action', async () => {
  const conflictProfile: Profile = {
    ...savedProfile,
    facts: [
      { id: 'f1', kind: 'experience', label: 'Frontend Engineer Intern at Acme', detail: null, confidence: 1, confirmed: true },
      { id: 'f9', kind: 'experience', label: 'Frontend Engineer Intern at Globex', detail: null, confidence: 0.6, confirmed: false, conflictsWithFactId: 'f1' },
    ],
  };
  mocked.getProfile.mockResolvedValue(conflictProfile);
  renderProfile('/profile');

  expect(await screen.findByText(/May update your confirmed experience fact: Frontend Engineer Intern at Acme/i)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Confirm and replace Frontend Engineer Intern at Globex' }));
  await waitFor(() => expect(mocked.confirmFact).toHaveBeenCalledWith('f9'));
});

test('CV upload success reports added, duplicate and conflict counts', async () => {
  mocked.getProfile.mockRejectedValue(new Error('No profile for this session'));
  mocked.uploadResume.mockResolvedValue({
    profile: savedProfile,
    batch: { id: 'b1', totalExtracted: 6, addedCount: 3, duplicatesSkipped: 2, conflicts: 1 },
    addedCount: 3,
    duplicatesSkipped: 2,
    conflictCount: 1,
    retainedFile: false,
  });
  renderProfile('/profile');

  const file = new File(['%PDF-1.4 fake'], 'cv.pdf', { type: 'application/pdf' });
  fireEvent.change(screen.getByLabelText('CV file'), { target: { files: [file] } });
  fireEvent.click(await screen.findByRole('button', { name: 'Extract facts' }));

  expect(await screen.findByText(/3 new proposed facts added for review, 2 duplicates already on your profile skipped, and 1 may update a confirmed fact/i)).toBeInTheDocument();
});

test('CV upload shows a completed summary card; a second duplicate-only upload appends history and preserves confirmed facts', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  mocked.uploadResume.mockResolvedValueOnce(uploadResult(batch1)).mockResolvedValueOnce(uploadResult(batch2));
  renderProfile('/profile');

  const input = await screen.findByLabelText('CV file');
  fireEvent.change(input, { target: { files: [new File(['%PDF-1.4 fake'], 'jane-cv.pdf', { type: 'application/pdf' })] } });
  fireEvent.click(await screen.findByRole('button', { name: 'Extract facts' }));

  expect((await screen.findAllByText('jane-cv.pdf')).length).toBeGreaterThanOrEqual(1);
  expect(screen.getAllByText('Completed').length).toBeGreaterThanOrEqual(1);
  expect(
    screen.getByText('4 new proposed facts added for review, 3 duplicates already on your profile skipped, and 1 may update a confirmed fact. Review proposed facts below.'),
  ).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /upload another CV/i })).toBeInTheDocument();
  expect(screen.getByText('MCA')).toBeInTheDocument();

  // Second upload (duplicate-only): history gains the first batch as the
  // profile query refetch would return it.
  mocked.getProfile.mockResolvedValue({ ...savedProfile, extractionBatches: [batch1] });
  fireEvent.change(input, { target: { files: [new File(['%PDF-1.4 fake'], 'jane-cv-2026.pdf', { type: 'application/pdf' })] } });
  fireEvent.click(await screen.findByRole('button', { name: 'Extract facts' }));

  expect(await screen.findByText(/0 new proposed facts added for review, 9 duplicates already on your profile skipped/i)).toBeInTheDocument();
  expect(await screen.findByText('Upload history')).toBeInTheDocument();
  expect(screen.getByText('jane-cv.pdf')).toBeInTheDocument();
  expect(screen.getAllByText('jane-cv-2026.pdf').length).toBeGreaterThanOrEqual(1);
  expect(screen.getByText('MCA')).toBeInTheDocument();
});

test('failed CV upload shows an error with retry and does not appear completed until retry succeeds', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  mocked.uploadResume
    .mockRejectedValueOnce(new Error('Upload failed (422)'))
    .mockResolvedValueOnce(uploadResult({ ...batch1, id: 'b-retry', fileName: 'retry-cv.pdf' }));
  renderProfile('/profile');

  const input = await screen.findByLabelText('CV file');
  fireEvent.change(input, { target: { files: [new File(['%PDF-1.4 fake'], 'retry-cv.pdf', { type: 'application/pdf' })] } });
  fireEvent.click(await screen.findByRole('button', { name: 'Extract facts' }));

  expect(await screen.findByText(/Upload failed \(422\)/i)).toBeInTheDocument();
  expect(screen.queryByText('Completed')).toBeNull();

  fireEvent.click(await screen.findByRole('button', { name: /retry upload/i }));
  expect((await screen.findAllByText('Completed')).length).toBeGreaterThanOrEqual(1);
  expect(screen.getAllByText('retry-cv.pdf').length).toBeGreaterThanOrEqual(1);
});

test('upload history and latest summary persist from the loaded profile after refresh', async () => {
  mocked.getProfile.mockResolvedValue({ ...savedProfile, extractionBatches: [batch2, batch1] });
  renderProfile('/profile');

  expect(await screen.findByText('Upload history')).toBeInTheDocument();
  expect(screen.getAllByText('jane-cv-2026.pdf').length).toBeGreaterThanOrEqual(1);
  expect(screen.getByText('jane-cv.pdf')).toBeInTheDocument();
  expect(screen.getAllByText('Completed').length).toBeGreaterThanOrEqual(1);
  expect(screen.getByRole('button', { name: /upload another CV/i })).toBeInTheDocument();
});

const structuredProfile: Profile = {
  ...savedProfile,
  facts: [
    { id: 'e1', kind: 'education', label: 'B.Tech Computer Science, IIT Delhi', organization: 'IIT Delhi', grade: '8.7', startLabel: '2020', endLabel: '2024', detail: null, confidence: 1, confirmed: true },
    { id: 'x1', kind: 'experience', label: 'Software Engineer at Acme Technologies', organization: 'Acme Technologies', employmentType: 'Full-time', location: 'Pune, India', startLabel: 'Jan 2023', endLabel: 'Present', description: 'Built checkout features', technologies: ['React'], detail: null, confidence: 1, confirmed: true },
    { id: 'p1', kind: 'project', label: 'Reachloom', description: 'Founder discovery tool', technologies: ['React', 'TypeScript', 'PostgreSQL'], url: 'https://github.com/jane/reachloom', detail: null, confidence: 1, confirmed: true },
    { id: 's1', kind: 'skill', label: 'typescript', category: 'Languages', detail: null, confidence: 1, confirmed: true },
    { id: 's2', kind: 'skill', label: 'docker', category: 'Tools', detail: null, confidence: 1, confirmed: true },
    { id: 'c1', kind: 'certification', label: 'AWS Certified Cloud Practitioner', organization: 'Amazon Web Services', startLabel: '2024', detail: null, confidence: 1, confirmed: true },
    { id: 'i1', kind: 'interest', label: 'consumer AI', detail: null, confidence: 1, confirmed: true },
    { id: 'o1', kind: 'opensource', label: 'facebook/react', organization: 'facebook', category: 'Documentation contributor', description: 'Docs improvements', url: 'https://github.com/facebook/react', detail: null, confidence: 1, confirmed: true },
    { id: 'pp1', kind: 'project', label: 'Apollo', description: 'Realtime dashboard', technologies: ['React'], detail: null, confidence: 0.35, confirmed: false },
    { id: 'pe1', kind: 'education', label: 'B.Sc Mathematics', organization: 'Some University', detail: null, confidence: 0.8, confirmed: false },
    { id: 'ps1', kind: 'skill', label: 'GraphQL', category: 'Backend', detail: null, confidence: 0.9, confirmed: false },
  ],
};

test('renders all structured sections as readable cards with grouped skills', async () => {
  mocked.getProfile.mockResolvedValue(structuredProfile);
  renderProfile('/profile');

  expect(await screen.findByText('B.Tech Computer Science, IIT Delhi')).toBeInTheDocument();
  expect(screen.getByText(/Grade 8\.7/)).toBeInTheDocument();
  expect(screen.getByText('Software Engineer at Acme Technologies')).toBeInTheDocument();
  expect(screen.getByText('Built checkout features')).toBeInTheDocument();
  expect(screen.getByText(/Pune, India/)).toBeInTheDocument();
  expect(screen.getAllByText('Projects').length).toBeGreaterThanOrEqual(1);
  expect(screen.getByText('Founder discovery tool')).toBeInTheDocument();
  expect(screen.getByText('PostgreSQL')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /github\.com\/jane\/reachloom/ })).toBeInTheDocument();
  expect(screen.getByText('Languages')).toBeInTheDocument();
  expect(screen.getByText('Tools')).toBeInTheDocument();
  expect(screen.getByText('Amazon Web Services')).toBeInTheDocument();
  expect(screen.getByText('facebook/react')).toBeInTheDocument();
  expect(screen.getByText('Docs improvements')).toBeInTheDocument();
  expect(screen.getByText('Open-source contributions')).toBeInTheDocument();
});

test('shows guiding empty states for sections with no records yet', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  renderProfile('/profile');

  expect(await screen.findByText(/No projects yet/i)).toBeInTheDocument();
  expect(screen.getByText(/No certifications yet/i)).toBeInTheDocument();
  expect(screen.getByText(/No open-source contributions yet/i)).toBeInTheDocument();
});

test('adds a structured project through the section form', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  renderProfile('/profile');

  fireEvent.click(await screen.findByRole('button', { name: 'Add projects fact' }));
  fireEvent.change(screen.getByLabelText(/New projects fact/i), { target: { value: 'Apollo' } });
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Realtime dashboard' } });
  fireEvent.change(screen.getByLabelText(/Technologies \(comma-separated\)/), { target: { value: 'React, GraphQL' } });
  fireEvent.change(screen.getByLabelText('Repository / demo URL'), { target: { value: 'https://example.com/apollo' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add fact' }));

  await waitFor(() =>
    expect(mocked.addFact).toHaveBeenCalledWith({
      kind: 'project',
      label: 'Apollo',
      description: 'Realtime dashboard',
      technologies: ['React', 'GraphQL'],
      url: 'https://example.com/apollo',
    }),
  );
});

test('edits structured fields of a confirmed record and clears the URL', async () => {
  mocked.getProfile.mockResolvedValue(structuredProfile);
  renderProfile('/profile');

  fireEvent.click(await screen.findByRole('button', { name: 'Edit Reachloom' }));
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Updated discovery tool' } });
  fireEvent.change(screen.getByLabelText('Repository / demo URL'), { target: { value: '' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save fact' }));

  await waitFor(() =>
    expect(mocked.updateFact).toHaveBeenCalledWith(
      'p1',
      expect.objectContaining({ kind: 'project', label: 'Reachloom', description: 'Updated discovery tool', url: '' }),
    ),
  );
});

test('low-confidence proposed records are marked Needs review and editable before confirming', async () => {
  mocked.getProfile.mockResolvedValue(structuredProfile);
  renderProfile('/profile');

  expect(await screen.findByText('Needs review')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Edit Apollo' }));
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Realtime analytics dashboard' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save fact' }));

  await waitFor(() =>
    expect(mocked.updateFact).toHaveBeenCalledWith('pp1', expect.objectContaining({ description: 'Realtime analytics dashboard' })),
  );
  expect(await screen.findByRole('button', { name: 'Confirm Apollo' })).toBeInTheDocument();
});

test('groups proposed facts by section with counts and a safe reject-all path for proposals only', async () => {
  mocked.getProfile.mockResolvedValue(structuredProfile);
  renderProfile('/profile');

  expect(await screen.findByText('3 pending confirmation')).toBeInTheDocument();
  expect(screen.getAllByRole('heading', { name: /Projects/ }).length).toBeGreaterThanOrEqual(2);
  expect(screen.getByText('B.Sc Mathematics')).toBeInTheDocument();
  expect(screen.getByText('GraphQL')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Reject all proposed projects facts' }));
  expect(screen.getByText(/Reject all 1 proposed projects fact\? Confirmed records are not affected\./)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Reject all' }));

  await waitFor(() => expect(mocked.deleteFact).toHaveBeenCalledWith('pp1'));
  expect(mocked.deleteFact).not.toHaveBeenCalledWith('p1');
});

test('requires confirmation before deleting a fact', async () => {
  mocked.getProfile.mockResolvedValue(savedProfile);
  renderProfile('/profile');

  fireEvent.click(await screen.findByRole('button', { name: 'Delete Python' }));
  expect(screen.getByText('Delete this fact?')).toBeInTheDocument();
  expect(mocked.deleteFact).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: 'Confirm delete Python' }));

  await waitFor(() => expect(mocked.deleteFact).toHaveBeenCalledWith('f2'));
});
