export type AiProviderName = 'gemini' | 'openai' | 'openrouter';

export type AiTextOptions = {
  prompt: string;
  systemInstruction?: string;
  model?: string;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
  responseFormatJson?: boolean;
};

export type ProductContentInput = {
  name: string;
  shortDescription?: string;
  description?: string;
  specifications?: string[];
  brand?: string;
  category?: string;
  sku?: string;
};

export type ProductContentSuggestion = {
  title: string;
  shortDescription: string;
  description: string;
  technicalSpecs: string[];
};

export type MagazinePageContentInput = {
  title: string;
  subtitle?: string;
  body?: string;
  context?: string;
  audience?: string;
  tone?: string;
  length?: string;
};

export type MagazinePageContentSuggestion = {
  subtitle: string;
  body: string;
  imageAltText: string;
};

export type AiServiceOptions = {
  provider?: AiProviderName;
  model?: string;
  timeoutMs?: number;
};

export interface AiTextProvider {
  generateText(options: AiTextOptions): Promise<string>;
}
