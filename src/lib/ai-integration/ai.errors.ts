export class AiIntegrationError extends Error {
  readonly code:
    "NOT_CONFIGURED" | "TIMEOUT" | "PROVIDER_ERROR" | "INVALID_OUTPUT";
  readonly details?: string;

  constructor(
    message: string,
    code: "NOT_CONFIGURED" | "TIMEOUT" | "PROVIDER_ERROR" | "INVALID_OUTPUT",
    details?: string,
  ) {
    super(message);
    this.code = code;
    this.details = details?.slice(0, 500);
    this.name = "AiIntegrationError";
  }
}
