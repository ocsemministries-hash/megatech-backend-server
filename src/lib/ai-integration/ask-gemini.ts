import { GoogleGenAI } from "@google/genai";
import { AiIntegrationError } from "./ai.errors";
import { aiConfig, getAiApiKey } from "./ai.config";
import type { AiTextOptions } from "./ai.types";

export interface AskGeminiOptions {
  prompt: string;
  systemInstruction?: string;
  model?: string;
  apiKey?: string;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
  responseFormatJson?: boolean;
}

export async function askGemini(
  input: string | AskGeminiOptions,
): Promise<string> {
  const options: AskGeminiOptions =
    typeof input === "string" ? { prompt: input } : input;

  const apiKey = options.apiKey?.trim() || getAiApiKey("gemini");
  if (!apiKey)
    throw new AiIntegrationError(
      "Gemini is not configured on the server.",
      "NOT_CONFIGURED",
    );

  const ai = new GoogleGenAI({ apiKey });
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? aiConfig.timeoutMs,
  );

  try {
    const response = await ai.models.generateContent({
      model: options.model ?? "gemini-3.8-flash",
      contents: options.prompt,
      config: {
        ...(options.systemInstruction
          ? { systemInstruction: options.systemInstruction }
          : {}),
        ...(options.maxOutputTokens
          ? { maxOutputTokens: options.maxOutputTokens }
          : {}),
        ...(options.temperature === undefined
          ? {}
          : { temperature: options.temperature }),
        ...(options.responseFormatJson
          ? { responseMimeType: "application/json" }
          : {}),
        abortSignal: controller.signal,
      },
    });

    const text = response.text?.trim() ?? "";
    if (!text)
      throw new AiIntegrationError(
        "Gemini returned an empty response.",
        "INVALID_OUTPUT",
      );
    return text;
  } catch (error) {
    if (controller.signal.aborted)
      throw new AiIntegrationError("The AI request timed out.", "TIMEOUT");
    if (error instanceof AiIntegrationError) throw error;
    const detail =
      error instanceof Error ? error.message : "Unknown provider error";
    throw new AiIntegrationError(
      `Gemini could not generate a response: ${detail}`,
      "PROVIDER_ERROR",
      detail,
    );
  } finally {
    clearTimeout(timeout);
  }
}
