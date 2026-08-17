import type { ImageGenerationProvider } from './types';

const IMAGE_TO_IMAGE_MODEL = '@cf/black-forest-labs/flux-2-klein-4b';
const OUTPUT_WIDTH = 768;
const OUTPUT_HEIGHT = 768;
const MAX_ATTEMPTS = 3;
const RETRY_DELAYS_MS = [500, 1_500] as const;

const PROMPT = `Transform image 0, which is a child's drawing, into a polished,
colorful and magical children's book illustration.

Preserve the exact main subjects, composition, relative positions,
silhouette and intention of image 0.

The result must clearly look like the same drawing brought to life,
not a completely different scene.

Interpret simple and imperfect child-drawn lines creatively.
Add depth, pleasant colors, soft lighting and friendly details while
remaining faithful to image 0.

Cute modern children's illustration, joyful, safe, friendly.
No text, no letters, no watermark, no scary elements, no violence.`;

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function isTemporaryError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /capacity|temporar|timeout|overloaded|rate limit/i.test(message);
}

function base64ToBytes(imageBase64: string): Uint8Array {
  const normalized = imageBase64.replace(/^data:image\/[^;]+;base64,/, '');
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function createMultipartInput(imageBase64: string): { body: object; contentType: string } {
  const image = new Blob([base64ToBytes(imageBase64)], { type: 'image/png' });
  const form = new FormData();
  form.append('input_image_0', image, 'drawing.png');
  form.append('prompt', PROMPT);
  form.append('width', String(OUTPUT_WIDTH));
  form.append('height', String(OUTPUT_HEIGHT));

  const serializedForm = new Response(form);
  const contentType = serializedForm.headers.get('content-type');
  if (!serializedForm.body || !contentType) {
    throw new Error('Unable to serialize FLUX multipart form data.');
  }

  return { body: serializedForm.body as unknown as object, contentType };
}

export class CloudflareImageGenerationProvider implements ImageGenerationProvider {
  constructor(private readonly ai: Ai) {}

  async generate({ imageBase64 }: { imageBase64: string }) {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      try {
        const response = await this.ai.run(IMAGE_TO_IMAGE_MODEL, {
          multipart: createMultipartInput(imageBase64),
        });

        if (!response.image) {
          throw new Error('FLUX.2 Klein 4B returned no generated image.');
        }

        return { imageBase64: response.image, mimeType: 'image/png' as const };
      } catch (error) {
        console.error('Cloudflare Workers AI generation failed:', error);
        if (attempt === MAX_ATTEMPTS - 1 || !isTemporaryError(error)) throw error;
        await wait(RETRY_DELAYS_MS[attempt]);
      }
    }

    throw new Error('Image generation unavailable');
  }
}
