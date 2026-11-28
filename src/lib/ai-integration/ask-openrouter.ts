import OpenAI from 'openai';
import { ENV } from '@/config/env';
import { AiIntegrationError } from './ai.errors';
import { aiConfig, getAiApiKey, getAiModel } from './ai.config';
import type { AiTextOptions } from './ai.types';

export async function askOpenRouter(options: AiTextOptions): Promise<string> {
  const apiKey = getAiApiKey('openrouter');
  if (!apiKey) throw new AiIntegrationError('OpenRouter is not configured on the server.', 'NOT_CONFIGURED');

  const client = new OpenAI({
    apiKey,
    baseURL: 'https://openrouter.ai/api/v1',
    timeout: options.timeoutMs ?? aiConfig.timeoutMs,
    defaultHeaders: {
      'HTTP-Referer': ENV.FRONTEND_WEB_URL,
      'X-Title': 'MegaTech Admin',
    },
  });

  try {
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];
    if (options.systemInstruction) messages.push({ role: 'system', content: options.systemInstruction });
    messages.push({ role: 'user', content: options.prompt });
    const response = await client.chat.completions.create({
      model: options.model ?? getAiModel('openrouter') ?? 'deepseek/deepseek-v4-flash',
      messages,
      ...(options.maxOutputTokens ? { max_tokens: options.maxOutputTokens } : {}),
      ...(options.temperature === undefined ? {} : { temperature: options.temperature }),
    });
    const text = response.choices[0]?.message?.content?.trim() ?? '';
    if (!text) throw new AiIntegrationError('OpenRouter returned an empty response.', 'INVALID_OUTPUT');
    return text;
  } catch (error) {
    if (error instanceof AiIntegrationError) throw error;
    if (error instanceof OpenAI.APIError && error.status === 408) throw new AiIntegrationError('The AI request timed out.', 'TIMEOUT');
    const detail = error instanceof OpenAI.APIError
      ? [error.status ? `HTTP ${error.status}` : '', error.code, error.message].filter(Boolean).join(': ')
      : error instanceof Error ? error.message : 'Unknown provider error';
    throw new AiIntegrationError(`OpenRouter could not generate a response: ${detail}`, 'PROVIDER_ERROR', detail);
  }
}
