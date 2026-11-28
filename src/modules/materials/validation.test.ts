import { describe, expect, it } from "vitest";
import { materialFileSchema, materialLinkSchema, materialTitleSchema, maximumMaterialSizeBytes } from "./validation";

describe("material input validation", () => {
  it("accepts supported document formats within the size limit", () => {
    expect(materialFileSchema.safeParse({ name: "notes.md", type: "text/markdown", size: 1024 }).success).toBe(true);
    expect(materialFileSchema.safeParse({ name: "guide.pdf", type: "application/pdf", size: maximumMaterialSizeBytes }).success).toBe(true);
  });

  it("rejects unsupported, mismatched, and oversized uploads", () => {
    expect(materialFileSchema.safeParse({ name: "payload.html", type: "text/html", size: 1024 }).success).toBe(false);
    expect(materialFileSchema.safeParse({ name: "notes.pdf", type: "text/html", size: 1024 }).success).toBe(false);
    expect(materialFileSchema.safeParse({ name: "large.pdf", type: "application/pdf", size: maximumMaterialSizeBytes + 1 }).success).toBe(false);
  });

  it("accepts only HTTP(S) links and non-empty titles", () => {
    expect(materialLinkSchema.safeParse("https://example.com/guide").success).toBe(true);
    expect(materialLinkSchema.safeParse("not a URL").success).toBe(false);
    expect(materialLinkSchema.safeParse("javascript:alert(1)").success).toBe(false);
    expect(materialTitleSchema.safeParse("  Course notes  ").data).toBe("Course notes");
    expect(materialTitleSchema.safeParse(" ").success).toBe(false);
  });
});
