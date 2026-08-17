import { CloudflareImageGenerationProvider } from './providers/cloudflare';
import { MockImageGenerationProvider } from './providers/mock';
import type { ImageGenerationProvider } from './providers/types';

export interface Env {
  AI: Ai;
  IMAGE_PROVIDER?: 'mock' | 'cloudflare';
}

type GenerateRequestBody = { imageBase64?: unknown };

const CORS_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'Content-Type',
  'access-control-max-age': '86400',
};
const MAX_BASE64_LENGTH = 12_000_000;

function responseJson(data: unknown, init: ResponseInit = {}): Response {
  return Response.json(data, { ...init, headers: { ...CORS_HEADERS, ...init.headers } });
}

function errorResponse(status: number, code: string, message: string): Response {
  return responseJson({ error: { code, message } }, { status });
}

function normalizedBase64(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const normalized = value.trim().replace(/^data:image\/[^;]+;base64,/, '');
  if (!normalized || normalized.length > MAX_BASE64_LENGTH || !/^[A-Za-z0-9+/=\s]+$/.test(normalized)) return null;
  return normalized.replace(/\s/g, '');
}

function getProvider(env: Env): ImageGenerationProvider {
  return env.IMAGE_PROVIDER === 'cloudflare'
    ? new CloudflareImageGenerationProvider(env.AI)
    : new MockImageGenerationProvider();
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });

    const url = new URL(request.url);
    if (request.method === 'GET' && url.pathname === '/health') return responseJson({ ok: true });
    if (request.method !== 'POST' || url.pathname !== '/generate') return errorResponse(404, 'NOT_FOUND', 'Rota não encontrada.');

    let body: GenerateRequestBody;
    try {
      body = (await request.json()) as GenerateRequestBody;
    } catch {
      return errorResponse(400, 'INVALID_REQUEST', 'Envie um desenho válido.');
    }

    const imageBase64 = normalizedBase64(body.imageBase64);
    if (!imageBase64) return errorResponse(400, 'INVALID_IMAGE', 'Envie um desenho válido.');

    try {
      const image = await getProvider(env).generate({ imageBase64 });
      return responseJson(image);
    } catch {
      return errorResponse(503, 'GENERATION_UNAVAILABLE', 'Não foi possível dar vida ao desenho agora.');
    }
  },
} satisfies ExportedHandler<Env>;
