export type GeneratedImage = {
  imageBase64: string;
  mimeType: 'image/png' | 'image/jpeg';
};

export interface ImageGenerationProvider {
  generate(input: { imageBase64: string }): Promise<GeneratedImage>;
}
