import OpenAI from "openai";
import { AiIntegrationError } from "./ai.errors";
import { aiConfig, getAiApiKey } from "./ai.config";

export interface AskChatGptOptions {
  prompt: string;
  systemPrompt?: string;
  model?: string;
  apiKey?: string;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
  responseFormatJson?: boolean;
}

export async function askChatGpt(
  input: string | AskChatGptOptions,
): Promise<string> {
  const options: AskChatGptOptions =
    typeof input === "string" ? { prompt: input } : input;

  const apiKey = options.apiKey?.trim() || getAiApiKey("openai");
  if (!apiKey)
    throw new AiIntegrationError(
      "OpenAI is not configured on the server.",
      "NOT_CONFIGURED",
    );

  const client = new OpenAI({
    apiKey,
    timeout: options.timeoutMs ?? aiConfig.timeoutMs,
  });

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];

  if (options.systemPrompt) {
    messages.push({ role: "developer", content: options.systemPrompt });
  }

  messages.push({ role: "user", content: options.prompt });

  try {
    const response = await client.chat.completions.create({
      model: options.model ?? "gpt-4o-mini",
      messages,
      ...(options.maxOutputTokens
        ? { max_tokens: options.maxOutputTokens }
        : {}),
      ...(options.temperature === undefined
        ? {}
        : { temperature: options.temperature }),
      ...(options.responseFormatJson
        ? { response_format: { type: "json_object" as const } }
        : {}),
    });

    const text = response.choices[0]?.message?.content?.trim() ?? "";
    if (!text)
      throw new AiIntegrationError(
        "OpenAI returned an empty response.",
        "INVALID_OUTPUT",
      );
    return text;
  } catch (error) {
    if (error instanceof AiIntegrationError) throw error;
    if (error instanceof OpenAI.APIError && error.status === 408)
      throw new AiIntegrationError("The AI request timed out.", "TIMEOUT");
    const detail =
      error instanceof OpenAI.APIError
        ? [
            error.status ? `HTTP ${error.status}` : "",
            error.code,
            error.message,
          ]
            .filter(Boolean)
            .join(": ")
        : error instanceof Error
          ? error.message
          : "Unknown provider error";
    throw new AiIntegrationError(
      `OpenAI could not generate a response: ${detail}`,
      "PROVIDER_ERROR",
      detail,
    );
  }
}
