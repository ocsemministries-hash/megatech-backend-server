import type { AiProviderName } from "./ai.types";
import { ENV } from "@/config/env";

const asPositiveNumber = (
  value: string | undefined,
  fallback: number,
): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const aiConfig = {
  provider: ENV.AI_PROVIDER as AiProviderName,
  model: ENV.AI_MODEL,
  timeoutMs: asPositiveNumber(String(ENV.AI_TIMEOUT_MS), 30_000),
  maxOutputTokens: asPositiveNumber(String(ENV.AI_MAX_OUTPUT_TOKENS), 1_200),
};

export const getAiApiKey = (provider: AiProviderName): string =>
  provider === "openai"
    ? ENV.OPENAI_API_KEY.trim()
    : provider === "openrouter"
      ? ENV.OPENROUTER_API_KEY.trim()
      : ENV.GEMINI_API_KEY.trim();

export const getAiModel = (provider: AiProviderName): string | undefined =>
  provider === "openrouter" ? ENV.OPENROUTER_MODEL : aiConfig.model;

type ProviderModels = { models: string[]; error?: string };
type ModelCacheEntry = ProviderModels & { expiresAt: number };
export type ConfiguredAiProvider = {
  id: AiProviderName;
  label: string;
  models: string[];
  defaultModel?: string;
  freeOnly?: boolean;
  modelError?: string;
};

const modelCache = new Map<AiProviderName, ModelCacheEntry>();
const MODEL_CACHE_TTL_MS = 5 * 60 * 1000;

const fetchProviderModels = async (
  provider: AiProviderName,
): Promise<ProviderModels> => {
  const cached = modelCache.get(provider);
  if (cached && cached.expiresAt > Date.now()) return cached;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), aiConfig.timeoutMs);
  try {
    let models: string[];
    if (provider === "gemini") {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(getAiApiKey(provider))}`,
        { signal: controller.signal },
      );
      const body = (await response.json()) as {
        models?: Array<{
          name?: string;
          supportedGenerationMethods?: string[];
        }>;
      };
      if (!response.ok)
        throw new Error(`HTTP ${response.status}: ${JSON.stringify(body)}`);
      models = (body.models ?? [])
        .filter((model) =>
          model.supportedGenerationMethods?.includes("generateContent"),
        )
        .map((model) => model.name?.replace(/^models\//, ""))
        .filter((model): model is string => Boolean(model));
    } else if (provider === "openrouter") {
      const response = await fetch("https://openrouter.ai/api/v1/models", {
        headers: { Authorization: `Bearer ${getAiApiKey(provider)}` },
        signal: controller.signal,
      });
      const body = (await response.json()) as {
        data?: Array<{
          id?: string;
          pricing?: { prompt?: string; completion?: string };
        }>;
      };
      if (!response.ok)
        throw new Error(`HTTP ${response.status}: ${JSON.stringify(body)}`);
      models = (body.data ?? [])
        .filter(
          (model) =>
            model.id &&
            Number(model.pricing?.prompt) === 0 &&
            Number(model.pricing?.completion) === 0,
        )
        .map((model) => model.id as string)
        .sort();
    } else {
      const response = await fetch("https://api.openai.com/v1/models", {
        headers: { Authorization: `Bearer ${getAiApiKey(provider)}` },
        signal: controller.signal,
      });
      const body = (await response.json()) as { data?: Array<{ id?: string }> };
      if (!response.ok)
        throw new Error(`HTTP ${response.status}: ${JSON.stringify(body)}`);
      models = (body.data ?? [])
        .map((model) => model.id)
        .filter((model): model is string => Boolean(model))
        .filter((model) => /gpt|o[1-9]|o[3-9]|chatgpt/i.test(model))
        .sort();
    }
    const result = { models, expiresAt: Date.now() + MODEL_CACHE_TTL_MS };
    modelCache.set(provider, result);
    return result;
  } catch (error) {
    const result = {
      models: [],
      error:
        error instanceof Error
          ? error.message.slice(0, 240)
          : "Unable to load models",
      expiresAt: Date.now() + 30_000,
    };
    modelCache.set(provider, result);
    return result;
  } finally {
    clearTimeout(timeout);
  }
};

export const getConfiguredAiProviders = async (): Promise<
  ConfiguredAiProvider[]
> => {
  const configured: Array<{
    id: AiProviderName;
    label: string;
    defaultModel?: string;
    freeOnly?: boolean;
  }> = [];
  if (ENV.GEMINI_API_KEY.trim())
    configured.push({
      id: "gemini",
      label: "Google Gemini",
      defaultModel: aiConfig.model ?? "gemini-3.8-flash",
    });
  if (ENV.OPENAI_API_KEY.trim())
    configured.push({
      id: "openai",
      label: "OpenAI",
      defaultModel: aiConfig.model ?? "gpt-4o-mini",
    });
  if (ENV.OPENROUTER_API_KEY.trim())
    configured.push({
      id: "openrouter",
      label: "OpenRouter DeepSeek Free",
      defaultModel: ENV.OPENROUTER_MODEL,
      freeOnly: true,
    });
  return Promise.all(
    configured.map(async (provider) => {
      const result = await fetchProviderModels(provider.id);
      return { ...provider, models: result.models, modelError: result.error };
    }),
  );
};
