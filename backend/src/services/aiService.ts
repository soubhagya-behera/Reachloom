import { z } from 'zod';
import { env } from '../config/env.js';

export type GenerationMode = 'template' | 'ollama_polished';

const polishSchema = z.object({
  subject: z.string().trim().min(1).max(200),
  body: z.string().trim().min(80).max(5000),
});

const COMMON_WORDS = new Set([
  'hi',
  'hello',
  'hey',
  'i',
  'we',
  'you',
  'your',
  'our',
  'the',
  'a',
  'an',
  'and',
  'but',
  'for',
  'with',
  'from',
  'this',
  'that',
  'about',
  'would',
  'could',
  'thanks',
  'regards',
  'best',
  'team',
  'really',
  'just',
  'what',
  'how',
  'know',
  'like',
]);

export function isGrounded(candidate: z.infer<typeof polishSchema>, allowedText: string): boolean {
  if (/^\s*re:/i.test(candidate.subject)) return false;
  const combined = `${candidate.subject} ${candidate.body}`;
  if (/@|https?:\/\/|verified|guaranteed/i.test(combined)) return false;
  if (/shared (skill|experience|education)|experience domain|location overlap|early-stage preference|match (score|reason)/i.test(combined)) return false;
  const allowed = new Set(allowedText.toLowerCase().split(/[^a-z0-9+#.-]+/));
  const properNouns = [...combined.matchAll(/[A-Z][a-zA-Z]{2,}/g)]
    .filter((match) => {
      const before = combined.slice(0, match.index).trimEnd();
      return before.length > 0 && !/[.!?:]$/.test(before);
    })
    .map((match) => match[0]);
  return properNouns.every(
    (word) => COMMON_WORDS.has(word.toLowerCase()) || allowed.has(word.toLowerCase()),
  );
}

export async function polishDraft(
  input: { subject: string; body: string; allowedText: string },
): Promise<{ subject: string; body: string } | null> {
  if (env.OLLAMA_ENABLED !== 'true' || !env.OLLAMA_MODEL) return null;

  try {
    const response = await fetch(`${env.OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: env.OLLAMA_MODEL,
        prompt: `Rewrite the email below for clarity. Use only facts present in ALLOWED FACTS. Do not add names, companies, claims, emails, links or numbers. Never prefix the subject with Re:. Do not mention matching scores, reasons, factors or internal labels. Return JSON with exactly the keys subject and body.\n\nALLOWED FACTS:\n${input.allowedText}\n\nSUBJECT:\n${input.subject}\n\nBODY:\n${input.body}`,
        format: 'json',
        stream: false,
        options: { temperature: 0, num_predict: 220 },
      }),
      signal: AbortSignal.timeout(env.OLLAMA_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { response?: string };
    const parsed = polishSchema.safeParse(JSON.parse(payload.response ?? ''));
    if (!parsed.success || !isGrounded(parsed.data, input.allowedText)) return null;
    return parsed.data;
  } catch {
    return null;
  }
}
