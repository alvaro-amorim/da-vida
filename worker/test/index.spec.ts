import { createExecutionContext, env, SELF, waitOnExecutionContext } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';

import worker from '../src/index';

describe('Dá Vida Worker', () => {
  it('returns health without invoking AI', async () => {
    const context = createExecutionContext();
    const response = await worker.fetch(new Request('http://example.com/health'), env, context);
    await waitOnExecutionContext(context);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it('supports CORS preflight', async () => {
    const response = await worker.fetch(new Request('http://example.com/generate', { method: 'OPTIONS' }), env, createExecutionContext());
    expect(response.status).toBe(204);
    expect(response.headers.get('access-control-allow-origin')).toBe('*');
  });

  it('uses the mock provider for a valid drawing', async () => {
    const imageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL9dQAAAABJRU5ErkJggg==';
    const response = await worker.fetch(
      new Request('http://example.com/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ imageBase64 }),
      }),
      env,
      createExecutionContext(),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ imageBase64, mimeType: 'image/png' });
  });

  it('returns a safe error for invalid bodies', async () => {
    const response = await worker.fetch(new Request('http://example.com/generate', { method: 'POST', body: '{}' }), env, createExecutionContext());
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: { code: 'INVALID_IMAGE', message: 'Envie um desenho válido.' } });
  });

  it('serves health through the integration worker', async () => {
    const response = await SELF.fetch('https://example.com/health');
    expect(await response.json()).toEqual({ ok: true });
  });
});
