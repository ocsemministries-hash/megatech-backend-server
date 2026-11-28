import { AiIntegrationError } from './ai.errors';
import { aiConfig, getAiApiKey, getAiModel } from './ai.config';
import { askChatGpt } from './ask-chatgpt';
import { askGemini } from './ask-gemini';
import { askOpenRouter } from './ask-openrouter';
import type { AiProviderName, AiServiceOptions, AiTextOptions, ProductContentInput, ProductContentSuggestion } from './ai.types';

const productSystemInstruction = 'You write accurate B2B industrial product catalogue content. Do not invent certifications, ratings, dimensions, performance claims, or standards. Preserve supplied facts. If a fact is missing, use cautious wording such as "available on request". Return valid JSON only. Do not use em dashes.';

const asObject = (text: string): Record<string, unknown> => {
  try {
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    const parsed = JSON.parse(start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Not an object');
    return parsed as Record<string, unknown>;
  } catch {
    throw new AiIntegrationError('The AI returned an invalid structured response.', 'INVALID_OUTPUT');
  }
};

const asString = (value: unknown): string => typeof value === 'string' ? value.trim() : '';
const asStringArray = (value: unknown): string[] => Array.isArray(value) ? value.map(asString).filter(Boolean).slice(0, 30) : [];

export class AiService {
  private readonly provider: AiProviderName;
  private readonly model?: string;
  private readonly timeoutMs: number;

  constructor(options: AiServiceOptions = {}) {
    this.provider = options.provider ?? aiConfig.provider;
    this.model = options.model ?? getAiModel(this.provider);
    this.timeoutMs = options.timeoutMs ?? aiConfig.timeoutMs;
  }

  async generateText(options: Omit<AiTextOptions, 'model' | 'timeoutMs'> = { prompt: '' }): Promise<string> {
    if (!options.prompt.trim()) throw new AiIntegrationError('An AI prompt is required.', 'INVALID_OUTPUT');
    const providerOptions = { ...options, model: this.model, timeoutMs: this.timeoutMs, maxOutputTokens: options.maxOutputTokens ?? aiConfig.maxOutputTokens };
    if (this.provider === 'openai') return askChatGpt(providerOptions);
    if (this.provider === 'openrouter') return askOpenRouter(providerOptions);
    return askGemini(providerOptions);
  }

  async suggestProductContent(input: ProductContentInput): Promise<ProductContentSuggestion> {
    if (!input.name.trim()) throw new AiIntegrationError('A product title is required.', 'INVALID_OUTPUT');
    if (!getAiApiKey(this.provider)) throw new AiIntegrationError(`${this.provider} is not configured on the server.`, 'NOT_CONFIGURED');

    const prompt = JSON.stringify({
      task: 'Improve or complete the product catalogue content using only the supplied product context.',
      output: { title: 'string', shortDescription: 'string', description: 'string', technicalSpecs: ['string'] },
      product: input,
    });
    const raw = await this.generateText({ prompt, systemInstruction: productSystemInstruction, temperature: 0.3, responseFormatJson: true });
    const parsed = asObject(raw);
    const suggestion = {
      title: asString(parsed.title),
      shortDescription: asString(parsed.shortDescription),
      description: asString(parsed.description),
      technicalSpecs: asStringArray(parsed.technicalSpecs),
    };
    if (!suggestion.title || !suggestion.description) throw new AiIntegrationError('The AI response did not include usable product content.', 'INVALID_OUTPUT');
    return suggestion;
  }
}

export * from './ai.errors';
export * from './ai.types';
