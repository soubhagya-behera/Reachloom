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
  expect(screen.getAllByText('Reachloom').length).toBeGreaterThan(0);
  expect(screen.getByRole('link', { name: /Overview/ })).toHaveAttribute('href', '/');
  expect(screen.getByRole('link', { name: /Background/ })).toHaveAttribute('href', '/profile');
  expect(screen.getByRole('link', { name: /Discover/ })).toBeInTheDocument();
});
