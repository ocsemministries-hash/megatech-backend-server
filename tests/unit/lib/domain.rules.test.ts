import { describe, expect, it } from "vitest";
import {
  assertTransition,
  canTransition,
  ORDER_TRANSITIONS,
  QUOTE_REQUEST_TRANSITIONS,
} from "@/lib/domain/domain.rules";

describe("domain status rules", () => {
  it("allows the normal quote request lifecycle", () => {
    expect(canTransition(QUOTE_REQUEST_TRANSITIONS, "NEW", "IN_REVIEW")).toBe(
      true,
    );
    expect(canTransition(QUOTE_REQUEST_TRANSITIONS, "QUOTED", "ACCEPTED")).toBe(
      true,
    );
    expect(
      canTransition(QUOTE_REQUEST_TRANSITIONS, "CLOSED", "IN_REVIEW"),
    ).toBe(false);
  });

  it("rejects invalid order transitions", () => {
    expect(() =>
      assertTransition(ORDER_TRANSITIONS, "PENDING", "COMPLETED"),
    ).toThrow("Invalid status transition: PENDING -> COMPLETED");
  });
});
