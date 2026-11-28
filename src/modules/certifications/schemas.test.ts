import { describe, expect, it } from "vitest";
import { vendorSchema } from "./schemas";

describe("vendorSchema", () => {
  it("accepts a valid provider-neutral vendor", () => {
    expect(vendorSchema.safeParse({
      name: "Example Vendor",
      slug: "example-vendor",
      status: "active",
    }).success).toBe(true);
  });

  it("rejects an invalid slug", () => {
    expect(vendorSchema.safeParse({
      name: "Example Vendor",
      slug: "Example Vendor",
      status: "active",
    }).success).toBe(false);
  });
});
