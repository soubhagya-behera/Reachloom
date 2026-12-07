import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LandingPage } from './LandingPage';

function renderLanding() {
  return render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>,
  );
}

test('renders the editorial hero and enters the workspace', () => {
  const { container } = renderLanding();
  expect(container.querySelector('h1')?.textContent).toContain('worth');
  expect(screen.getByText(/Find founders/)).toBeInTheDocument();
  const enterLinks = screen.getAllByRole('link', { name: /Enter Reachloom/ });
  expect(enterLinks.length).toBeGreaterThanOrEqual(2);
  enterLinks.forEach((link) => expect(link).toHaveAttribute('href', '/app'));
  expect(document.title).toContain('Reachloom');
});

test('every nav anchor resolves to a real section and GitHub stays external', () => {
  const { container } = renderLanding();
  for (const id of ['top', 'problem', 'twin', 'capabilities', 'status', 'architecture']) {
    expect(container.querySelector(`#${id}`)).not.toBeNull();
  }
  const github = screen.getByRole('link', { name: 'GitHub' });
  expect(github).toHaveAttribute('href', 'https://github.com/soubhagya-behera/Reachloom');
  expect(github).toHaveAttribute('target', '_blank');
});

test('renders all eight journey steps and ten capability cards', () => {
  const { container } = renderLanding();
  expect(container.querySelectorAll('.step')).toHaveLength(8);
  expect(container.querySelectorAll('.card')).toHaveLength(10);
  expect(container.textContent).toContain('never automatically sends cold emails');
});

test('does not mount its own silk canvas (App owns the persistent one)', () => {
  const { container } = renderLanding();
  expect(container.querySelector('canvas.rl-bg-canvas')).toBeNull();
});
