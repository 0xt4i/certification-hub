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

  it("reads older workspaces and preserves question bookmarks when present", () => {
    const workspace = {
      certificationId: "anthropic-ccdv-f",
      completedLabIds: [],
      practiceAnswers: {},
      lastExamScore: null,
      modules: [],
      completedLessonIds: [],
      updatedAt: emptyBackup.exportedAt,
    };
    const old = { ...emptyBackup, workspaces: [workspace] };
    expect(learningBackupSchema.parse(old).workspaces).toEqual([workspace]);
    const bookmarked = { ...workspace, bookmarkedQuestionIds: ["20748", "20750"] };
    expect(learningBackupSchema.parse({ ...old, workspaces: [bookmarked] }).workspaces).toEqual([bookmarked]);
    const annotated = {
      ...bookmarked,
      questionAnnotations: { "20748": { note: "Ôn kỹ", highlights: [{ field: "prompt", start: 0, end: 6 }] } },
    };
    const exam = {
      id: "sample-exam", certificationId: workspace.certificationId, correct: 1, total: 1, percentage: 100,
      completedAt: emptyBackup.exportedAt,
      review: { questions: [{ id: "20748", optionIds: ["83881", "83882"] }], answers: { "20748": "83881" }, flaggedIds: [] },
    };
    const parsed = learningBackupSchema.parse({ ...old, workspaces: [annotated], examResults: [exam] });
    expect(parsed.workspaces).toEqual([annotated]);
    expect(parsed.examResults).toEqual([exam]);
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
    const attached = { ...material, labId: "kinesis-streaming" };
    expect(learningBackupSchema.parse({ ...emptyBackup, materials: [attached] }).materials).toEqual([attached]);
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
