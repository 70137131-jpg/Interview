import { describe, expect, it } from "vitest";
import { assertTransition, canTransition, InvalidTransitionError } from "@/server/domain/order-state";

describe("order state machine", () => {
  it("allows only the documented forward and retry transitions", () => {
    expect(canTransition("PENDING", "PROVISIONING")).toBe(true);
    expect(canTransition("PROVISIONING", "ACTIVE")).toBe(true);
    expect(canTransition("PROVISIONING", "FAILED")).toBe(true);
    expect(canTransition("FAILED", "PENDING")).toBe(true);
    expect(canTransition("ACTIVE", "PENDING")).toBe(false);
    expect(canTransition("FAILED", "ACTIVE")).toBe(false);
  });

  it("rejects invalid transitions with the from and to statuses", () => {
    expect(() => assertTransition("ACTIVE", "FAILED")).toThrow(InvalidTransitionError);
    expect(() => assertTransition("PENDING", "ACTIVE")).toThrow("Cannot transition an order from PENDING to ACTIVE.");
  });
});
