import { describe, expect, it } from "vitest";
import { learningBackupSchema } from "./backup-schema";
import { maximumMaterialSizeBytes } from "../materials/validation";

const emptyBackup = {
  format: "certification-hub-backup",
  version: 1,
  exportedAt: "2026-01-01T00:00:00.000Z",
  certifications: [],
  workspaces: [],
  notes: [],
  materials: [],
  flashcards: [],
  examResults: [],
  settings: [],
};

describe("learning backup validation", () => {
  it("accepts a versioned empty backup", () => {
    expect(learningBackupSchema.safeParse(emptyBackup).success).toBe(true);
  });

  it("rejects unsupported versions and unsafe material links", () => {
    expect(learningBackupSchema.safeParse({ ...emptyBackup, version: 2 }).success).toBe(false);
    const unsafeMaterial = {
      id: "doc-1",
      certificationId: "cert-1",
      title: "Unsafe link",
      source: "link",
      createdAt: "2026-01-01T00:00:00.000Z",
      url: "javascript:alert(1)",
    };
    expect(learningBackupSchema.safeParse({ ...emptyBackup, materials: [unsafeMaterial] }).success).toBe(false);
  });

  it("preserves document data in an upload backup record", () => {
    const material = {
      id: "doc-1",
      certificationId: "cert-1",
      title: "Study notes",
      source: "upload",
      createdAt: "2026-01-01T00:00:00.000Z",
      fileName: "notes.txt",
      mimeType: "text/plain",
      size: 3,
      fileData: "YWJj",
    };
    expect(learningBackupSchema.safeParse({ ...emptyBackup, materials: [material] }).success).toBe(true);
  });

  it("accepts an attachment at the upload limit, including base64 padding", () => {
    const material = {
      id: "doc-limit",
      certificationId: "cert-1",
      title: "Large study notes",
      source: "upload",
      createdAt: emptyBackup.exportedAt,
      fileName: "notes.txt",
      mimeType: "text/plain",
      size: maximumMaterialSizeBytes,
      fileData: Buffer.alloc(maximumMaterialSizeBytes).toString("base64"),
    };
    expect(learningBackupSchema.safeParse({ ...emptyBackup, materials: [material] }).success).toBe(true);
    expect(learningBackupSchema.safeParse({ ...emptyBackup, materials: [{ ...material, fileData: "AA=A", size: 2 }] }).success).toBe(false);
  });
});
