import { describe, expect, it } from "vitest";
import { integrationRegistry } from "./registry";

describe("integrationRegistry", () => {
  it("reports unsupported capabilities accurately", () => {
    expect(integrationRegistry.supports("missing-provider", "discover_resources")).toBe(false);
  });
});
