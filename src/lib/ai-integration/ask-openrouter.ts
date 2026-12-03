import OpenAI from "openai";
import { ENV } from "@/config/env";
import { AiIntegrationError } from "./ai.errors";
import { aiConfig, getAiApiKey, getAiModel } from "./ai.config";
import type { AiTextOptions } from "./ai.types";

export async function askOpenRouter(options: AiTextOptions): Promise<string> {
  const apiKey = getAiApiKey("openrouter");
  if (!apiKey)
    throw new AiIntegrationError(
      "OpenRouter is not configured on the server.",
      "NOT_CONFIGURED",
    );

  const client = new OpenAI({
    apiKey,
    baseURL: "https://openrouter.ai/api/v1",
    timeout: options.timeoutMs ?? aiConfig.timeoutMs,
    defaultHeaders: {
      "HTTP-Referer": ENV.FRONTEND_WEB_URL,
      "X-Title": "MegaTech Admin",
    },
  });

  try {
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];
    if (options.systemInstruction)
      messages.push({ role: "system", content: options.systemInstruction });
    messages.push({ role: "user", content: options.prompt });
    const response = await client.chat.completions.create({
      model:
        options.model ??
        getAiModel("openrouter") ??
        "deepseek/deepseek-v4-flash",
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
      ...(/(deepseek|reasoning|think)/i.test(String(options.model ?? ""))
        ? { reasoning: { effort: "low" } }
        : {}),
    } as any);
    const message = response.choices[0]?.message as
      | (OpenAI.Chat.Completions.ChatCompletionMessage & {
          reasoning?: string;
          reasoning_details?: Array<{ text?: string }>;
        })
      | undefined;
    const content = Array.isArray(message?.content)
      ? message.content
          .map((part) =>
            typeof part === "string"
              ? part
              : "text" in part
                ? (part.text ?? "")
                : "",
          )
          .join("")
      : (message?.content ?? "");
    const reasoning =
      message?.reasoning ??
      message?.reasoning_details?.map((part) => part.text ?? "").join("") ??
      "";
    const text = `${content || reasoning}`.trim();
    if (!text) {
      const choice = response.choices[0] as
        { finish_reason?: string; native_finish_reason?: string } | undefined;
      const detail = [
        choice?.finish_reason ? `finish_reason=${choice.finish_reason}` : "",
        choice?.native_finish_reason
          ? `native_finish_reason=${choice.native_finish_reason}`
          : "",
        response.model ? `model=${response.model}` : "",
      ]
        .filter(Boolean)
        .join(", ");
      throw new AiIntegrationError(
        `OpenRouter returned no usable text${detail ? ` (${detail})` : ""}. Try another model or retry.`,
        "INVALID_OUTPUT",
        detail,
      );
    }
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
      `OpenRouter could not generate a response: ${detail}`,
      "PROVIDER_ERROR",
      detail,
    );
  }
}
