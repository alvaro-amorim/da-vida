export type GeneratedImage = {
  imageBase64: string;
  mimeType: string;
};

type GenerationErrorBody = {
  error?: {
    code?: string;
    message?: string;
  };
};

export class ImageGenerationError extends Error {
  constructor(message = 'A magia não funcionou dessa vez.') {
    super(message);
    this.name = 'ImageGenerationError';
  }
}

const REQUEST_TIMEOUT_MS = 55_000;

function apiUrl(path: string): string {
  const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/$/, '');

  if (!baseUrl) {
    throw new ImageGenerationError('Configure a conexão para dar vida ao desenho.');
  }

  return `${baseUrl}${path}`;
}

export async function generateImage({ imageBase64 }: { imageBase64: string }): Promise<GeneratedImage> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(apiUrl('/generate'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64: imageBase64.replace(/^data:image\/[^;]+;base64,/, '') }),
      signal: controller.signal,
    });

    const body = (await response.json().catch(() => null)) as GeneratedImage | GenerationErrorBody | null;

    if (!response.ok) {
      const message = body && 'error' in body ? body.error?.message : undefined;
      throw new ImageGenerationError(message);
    }

    if (!body || !('imageBase64' in body) || typeof body.imageBase64 !== 'string') {
      throw new ImageGenerationError();
    }

    return {
      imageBase64: body.imageBase64,
      mimeType: 'mimeType' in body && typeof body.mimeType === 'string' ? body.mimeType : 'image/png',
    };
  } catch (error) {
    if (error instanceof ImageGenerationError) {
      throw error;
    }

    throw new ImageGenerationError();
  } finally {
    clearTimeout(timeoutId);
  }
}
