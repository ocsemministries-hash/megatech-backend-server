import { AiIntegrationError } from "./ai.errors";
import { aiConfig, getAiApiKey, getAiModel } from "./ai.config";
import { askChatGpt } from "./ask-chatgpt";
import { askGemini } from "./ask-gemini";
import { askOpenRouter } from "./ask-openrouter";
import type {
  AiProviderName,
  AiServiceOptions,
  AiTextOptions,
  ProductContentInput,
  ProductContentSuggestion,
  MagazinePageContentInput,
  MagazinePageContentSuggestion,
} from "./ai.types";

const productSystemInstruction =
  'You write accurate B2B industrial product catalogue content. Do not invent certifications, ratings, dimensions, performance claims, or standards. Preserve supplied facts. If a fact is missing, use cautious wording such as "available on request". Return one valid JSON object only. Every field must contain finished copy or a real array of specifications. Never return placeholders such as ..., string, text, or N/A. Do not use em dashes.';

const asObject = (text: string): Record<string, unknown> => {
  try {
    const cleaned = text
      .replace(/```(?:json)?/gi, "")
      .replace(/```/g, "")
      .trim();
    const candidates = [cleaned];
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start)
      candidates.push(cleaned.slice(start, end + 1));
    let parsed: unknown;
    for (const candidate of candidates) {
      try {
        parsed = JSON.parse(candidate);
        break;
      } catch {
        /* Try the next extracted JSON candidate. */
      }
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      throw new Error("Not an object");
    return parsed as Record<string, unknown>;
  } catch {
    throw new AiIntegrationError(
      "The AI returned an invalid structured response.",
      "INVALID_OUTPUT",
    );
  }
};

const asString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";
const asStringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.map(asString).filter(Boolean).slice(0, 30) : [];
const isPlaceholder = (value: string): boolean =>
  !value ||
  /^(?:\.{2,}|\.\.\.|string|text|n\/a|none|null|undefined)$/i.test(
    value.trim(),
  );

export class AiService {
  private readonly provider: AiProviderName;
  private readonly model?: string;
  private readonly timeoutMs: number;

  constructor(options: AiServiceOptions = {}) {
    this.provider = options.provider ?? aiConfig.provider;
    this.model = options.model ?? getAiModel(this.provider);
    this.timeoutMs = options.timeoutMs ?? aiConfig.timeoutMs;
  }

  async generateText(
    options: Omit<AiTextOptions, "model" | "timeoutMs"> = { prompt: "" },
  ): Promise<string> {
    if (!options.prompt.trim())
      throw new AiIntegrationError(
        "An AI prompt is required.",
        "INVALID_OUTPUT",
      );
    const providerOptions = {
      ...options,
      model: this.model,
      timeoutMs: this.timeoutMs,
      maxOutputTokens: options.maxOutputTokens ?? aiConfig.maxOutputTokens,
    };
    if (this.provider === "openai") return askChatGpt(providerOptions);
    if (this.provider === "openrouter") return askOpenRouter(providerOptions);
    return askGemini(providerOptions);
  }

  async suggestProductContent(
    input: ProductContentInput,
  ): Promise<ProductContentSuggestion> {
    if (!input.name.trim())
      throw new AiIntegrationError(
        "A product title is required.",
        "INVALID_OUTPUT",
      );
    if (!getAiApiKey(this.provider))
      throw new AiIntegrationError(
        `${this.provider} is not configured on the server.`,
        "NOT_CONFIGURED",
      );

    const prompt = JSON.stringify({
      task: "Improve or complete the product catalogue content using only the supplied product context.",
      outputInstructions:
        "Return one JSON object with these fields: title, shortDescription, description, and technicalSpecs. Values must be finished catalogue copy. technicalSpecs must be an array of factual specification strings. Never output field names as values or use placeholders.",
      product: input,
    });
    const parseProduct = (raw: string): ProductContentSuggestion => {
      const parsed = asObject(raw);
      return {
        title: asString(parsed.title),
        shortDescription: asString(parsed.shortDescription),
        description: asString(parsed.description),
        technicalSpecs: asStringArray(parsed.technicalSpecs),
      };
    };
    let suggestion: ProductContentSuggestion;
    try {
      suggestion = parseProduct(
        await this.generateText({
          prompt,
          systemInstruction: productSystemInstruction,
          temperature: 0.25,
          responseFormatJson: true,
        }),
      );
    } catch (error) {
      if (
        error instanceof AiIntegrationError &&
        error.code === "INVALID_OUTPUT"
      ) {
        suggestion = parseProduct(
          await this.generateText({
            prompt: `${prompt}\n\nIMPORTANT: Return actual product copy now. Do not use ..., string, text, or N/A.`,
            systemInstruction: productSystemInstruction,
            temperature: 0.15,
            responseFormatJson: true,
          }),
        );
      } else throw error;
    }
    if (
      isPlaceholder(suggestion.title) ||
      isPlaceholder(suggestion.description) ||
      suggestion.description.length < 40
    )
      throw new AiIntegrationError(
        "The selected AI model returned unusable product content. Try another model or retry.",
        "INVALID_OUTPUT",
      );
    return suggestion;
  }

  async suggestMagazinePageContent(
    input: MagazinePageContentInput,
  ): Promise<MagazinePageContentSuggestion> {
    if (!input.title.trim())
      throw new AiIntegrationError(
        "A page heading is required.",
        "INVALID_OUTPUT",
      );
    if (!getAiApiKey(this.provider))
      throw new AiIntegrationError(
        `${this.provider} is not configured on the server.`,
        "NOT_CONFIGURED",
      );
    const prompt = JSON.stringify({
      task: "Write finished editorial copy for a MegaTech Power Initiative product magazine page using only the supplied context.",
      outputInstructions:
        "Return one JSON object with three fields: subtitle, body, and imageAltText. Every value must be actual generated copy. Never return ellipses, placeholder words, field names, or type labels.",
      constraints: {
        tone: input.tone || "professional",
        length: input.length || "medium",
        audience: input.audience || "technical training and education buyers",
        noEmDashes: true,
        noInventedFacts: true,
      },
      page: input,
    });
    const systemInstruction =
      "You are a precise B2B editorial copywriter for MegaTech Power Initiative. Preserve supplied facts, avoid unsupported claims, return valid JSON only, and do not use em dashes or placeholders such as ..., string, text, or N/A.";
    let parsed = asObject(
      await this.generateText({
        prompt,
        systemInstruction,
        temperature: 0.35,
        responseFormatJson: true,
      }),
    );
    let suggestion = {
      subtitle: asString(parsed.subtitle),
      body: asString(parsed.body),
      imageAltText: asString(parsed.imageAltText),
    };
    if (isPlaceholder(suggestion.body) || suggestion.body.length < 40) {
      const retryPrompt = `${prompt}\n\nIMPORTANT: The previous output was unusable. Generate complete finished copy now. The body must be at least 80 characters and must not contain ... or any placeholder.`;
      parsed = asObject(
        await this.generateText({
          prompt: retryPrompt,
          systemInstruction,
          temperature: 0.2,
          responseFormatJson: true,
        }),
      );
      suggestion = {
        subtitle: asString(parsed.subtitle),
        body: asString(parsed.body),
        imageAltText: asString(parsed.imageAltText),
      };
    }
    if (isPlaceholder(suggestion.body) || suggestion.body.length < 40)
      throw new AiIntegrationError(
        "The selected AI model returned placeholder content. Try another model or retry.",
        "INVALID_OUTPUT",
      );
    return suggestion;
  }
}

export * from "./ai.errors";
export * from "./ai.types";
