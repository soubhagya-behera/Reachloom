import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

test('renders the workspace navigation', () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/profile']}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  expect(screen.getAllByRole('link', { name: /Reachloom overview/ }).length).toBeGreaterThan(0);
  expect(screen.getByRole('link', { name: /Overview/ })).toHaveAttribute('href', '/app');
  expect(screen.getByRole('link', { name: /Background/ })).toHaveAttribute('href', '/profile');
  expect(screen.getByRole('link', { name: /Discover/ })).toBeInTheDocument();
});

test('renders the landing page at / with Enter Reachloom into the workspace', () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  const enterLinks = screen.getAllByRole('link', { name: /Enter Reachloom/ });
  expect(enterLinks.length).toBeGreaterThanOrEqual(1);
  enterLinks.forEach((link) => expect(link).toHaveAttribute('href', '/app'));
  expect(screen.queryByRole('link', { name: /Overview/ })).not.toBeInTheDocument();
});

test('mounts exactly one persistent silk canvas above the routes', () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const { container } = render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/app']}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  const canvases = container.querySelectorAll('canvas.rl-bg-canvas');
  expect(canvases).toHaveLength(1);
  expect(canvases[0]).toHaveAttribute('aria-hidden', 'true');
});
