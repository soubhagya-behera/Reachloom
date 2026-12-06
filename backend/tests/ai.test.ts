import { describe, expect, it } from 'vitest';
import { isGrounded, polishDraft } from '../src/services/aiService.js';

describe('optional AI polish', () => {
  it('returns null when Ollama is disabled', async () => {
    const result = await polishDraft({ subject: 'Hello', body: 'A grounded email body.', allowedText: 'Hello grounded email body' });
    expect(result).toBeNull();
  });

  it('rejects invented emails, links and unsupported names', () => {
    const allowed = 'Ashutosh RevRag consumer AI Bengaluru';
    expect(isGrounded({ subject: 'Consumer AI', body: 'Hi Ashutosh, I like RevRag consumer AI work in Bengaluru.' }, allowed)).toBe(true);
    expect(isGrounded({ subject: 'Consumer AI', body: 'Contact me at fake@example.com about RevRag.' }, allowed)).toBe(false);
    expect(isGrounded({ subject: 'Consumer AI', body: 'I saw https://example.com and RevRag.' }, allowed)).toBe(false);
    expect(isGrounded({ subject: 'Consumer AI', body: 'I admire Nikhil at RevRag.' }, allowed)).toBe(false);
  });

  it('rejects Re: subjects and internal matching terminology', () => {
    const allowed = 'Ashutosh RevRag service domain experience shared fintech Bengaluru';
    expect(
      isGrounded({ subject: 'Re: building in fintech', body: 'Hi Ashutosh, I came across RevRag and would welcome a conversation.' }, allowed),
    ).toBe(false);
    expect(
      isGrounded({ subject: 'Introduction — RevRag', body: 'Hi Ashutosh, a shared experience domain: service stood out at RevRag.' }, allowed),
    ).toBe(false);
    expect(
      isGrounded({ subject: 'Introduction — RevRag', body: 'Hi Ashutosh, I came across RevRag and would welcome a conversation.' }, allowed),
    ).toBe(true);
  });

  it('does not treat sentence-initial capitalisation as a proper noun', () => {
    const allowed = 'Ashutosh RevRag fintech AI Bengaluru';
    expect(
      isGrounded(
        {
          subject: 'Building in Fintech AI',
          body: 'Hi Ashutosh, I came across RevRag. My background is product engineer. Would you be open to a short conversation?',
        },
        allowed,
      ),
    ).toBe(true);
    expect(
      isGrounded({ subject: 'Fintech AI', body: 'I admire Nikhil at RevRag.' }, allowed),
    ).toBe(false);
  });
});
