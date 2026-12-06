import { afterEach, describe, expect, it, vi } from 'vitest';

const fetchMock = vi.fn();

async function loadApi() {
  vi.resetModules();
  return import('./api');
}

function jsonResponse(ok: boolean, status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return {
    ok,
    status,
    json: async () => body,
    headers: { get: (name: string) => headers[name.toLowerCase()] ?? null },
  } as Response;
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('api transport', () => {
  it('turns a network failure into an actionable connection error (never a bare Failed to fetch)', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const { api, httpStatusOfError, isConnectionError, workspaceStatusOfError } = await loadApi();

    const error = await api.getProfile().catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toMatch(/Could not reach the Reachloom API server/);
    expect(isConnectionError(error)).toBe(true);
    expect(httpStatusOfError(error)).toBeUndefined();
    expect(workspaceStatusOfError(error)).toBeUndefined();
  });

  it('preserves HTTP status and x-reachloom-workspace header on 404 errors', async () => {
    const { api, ApiError, httpStatusOfError, workspaceStatusOfError } = await loadApi();

    fetchMock.mockResolvedValue(
      jsonResponse(false, 404, { error: { message: 'No profile for this session' } }, { 'x-reachloom-workspace': 'created' }),
    );
    const createdError = await api.getProfile().catch((caught: unknown) => caught);
    expect(createdError).toBeInstanceOf(ApiError);
    expect((createdError as Error).message).toBe('No profile for this session');
    expect(httpStatusOfError(createdError)).toBe(404);
    expect(workspaceStatusOfError(createdError)).toBe('created');

    fetchMock.mockResolvedValue(
      jsonResponse(false, 404, { error: { message: 'No profile for this session' } }, { 'x-reachloom-workspace': 'restored' }),
    );
    const restoredError = await api.getProfile().catch((caught: unknown) => caught);
    expect(httpStatusOfError(restoredError)).toBe(404);
    expect(workspaceStatusOfError(restoredError)).toBe('restored');
  });

  it('preserves the server error message for HTTP failures (no-profile detection depends on it)', async () => {
    fetchMock.mockResolvedValue(jsonResponse(false, 404, { error: { message: 'No profile for this session' } }));
    const { api, isConnectionError } = await loadApi();

    await expect(api.getProfile()).rejects.toThrow('No profile for this session');
    expect(isConnectionError(new Error('No profile for this session'))).toBe(false);
  });

  it('uses same-origin relative URLs when VITE_API_URL is unset (Vite proxy in local dev)', async () => {
    vi.stubEnv('VITE_API_URL', '');
    fetchMock.mockResolvedValue(jsonResponse(true, 200, { id: 'p1' }));
    const { api } = await loadApi();

    await api.getProfile();
    expect(fetchMock).toHaveBeenCalledWith('/api/profile', expect.anything());
  });

  it('trims trailing slashes from a configured VITE_API_URL', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:4000///');
    fetchMock.mockResolvedValue(jsonResponse(true, 200, { id: 'p1' }));
    const { api } = await loadApi();

    await api.getProfile();
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:4000/api/profile', expect.anything());
  });

  it('surfaces the server validation message on resume upload rejection', async () => {
    fetchMock.mockResolvedValue(jsonResponse(false, 422, { error: { message: 'File is not a PDF' } }));
    const { api } = await loadApi();

    const file = new File(['not-a-pdf'], 'cv.pdf', { type: 'application/pdf' });
    await expect(api.uploadResume(file)).rejects.toThrow('File is not a PDF');
  });
});
