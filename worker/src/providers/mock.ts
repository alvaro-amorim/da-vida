import type { ImageGenerationProvider } from './types';

/** Keeps the end-to-end flow demonstrable without external AI inference. */
export class MockImageGenerationProvider implements ImageGenerationProvider {
  async generate({ imageBase64 }: { imageBase64: string }) {
    return { imageBase64, mimeType: 'image/png' as const };
  }
}
