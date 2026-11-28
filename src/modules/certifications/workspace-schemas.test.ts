import { describe, expect, it } from "vitest";
import { customCertificationInputSchema } from "./workspace-schemas";

describe("custom certification input", () => {
  it("trims and validates provider-neutral certification details", () => {
    const parsed = customCertificationInputSchema.safeParse({
      vendor: "  Microsoft  ",
      name: "  Azure Fundamentals  ",
      examCode: "AZ-900",
      level: "Fundamentals",
      description: "",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.vendor).toBe("Microsoft");
  });

  it("requires both a vendor and a certification name", () => {
    expect(customCertificationInputSchema.safeParse({
      vendor: "",
      name: "",
      examCode: "",
      level: "",
      description: "",
    }).success).toBe(false);
  });
});
