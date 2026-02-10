import type { ProcessResult } from '../types/intent';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

export async function processTranscript(text: string): Promise<ProcessResult> {
  const res = await fetch(`${API_BASE}/api/assistant/process`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message =
      (body && typeof body.error === 'string' && body.error) || res.statusText;
    throw new Error(message);
  }

  const data = (await res.json()) as ProcessResult;
  return data;
}
