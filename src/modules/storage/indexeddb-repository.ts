import { z } from "zod";
import { builtInCertifications, saaCertificationId } from "../certifications/catalog";
import type {
  Certification,
  CertificationWorkspaceState,
  ExamResult,
  Flashcard,
  LearningMaterial,
  LearningNote,
} from "../certifications/domain";
import { saaTheoryModules } from "../learning/saa-theory";
import { getLearningContent } from "../learning/content-registry";
import type { CertificationRepository, LearningBackup, BackupImportResult, SettingRecord } from "./repository";

const databaseName = "certification-hub";
const databaseVersion = 1;
const legacyProgressKey = "certification-hub-saa-demo-v1";
const legacyTheoryKey = "certification-hub-saa-theory-v1";
const migrationSettingKey = "migration:saa-localstorage-v1";
const storeNames = [
  "certifications",
  "workspaces",
  "notes",
  "materials",
  "flashcards",
  "examResults",
  "settings",
] as const;

const legacyProgressSchema = z.object({
  completedLabIds: z.array(z.string()),
  practiceAnswers: z.record(z.string(), z.string()),
  lastExamScore: z.number().min(0).max(100).nullable(),
});

const legacyTheorySchema = z.object({
  modules: z.array(z.object({
    id: z.string(),
    title: z.string().min(1),
    summary: z.string(),
    lessons: z.array(z.object({
      id: z.string(),
      title: z.string().min(1),
      durationMinutes: z.number().int().min(5).max(240),
      objective: z.string(),
      relatedLabIds: z.array(z.string()),
    })),
  })),
  completedLessonIds: z.array(z.string()),
  notes: z.record(z.string(), z.string()),
});

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed."));
  });
}

function getRecord<T>(store: IDBObjectStore, key: IDBValidKey): Promise<T | undefined> {
  return requestResult(store.get(key) as IDBRequest<T | undefined>);
}

function getRecords<T>(source: IDBObjectStore | IDBIndex, query?: IDBValidKey | IDBKeyRange): Promise<T[]> {
  return requestResult(source.getAll(query) as IDBRequest<T[]>);
}

function transactionResult(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("IndexedDB transaction was aborted."));
    transaction.onerror = () => reject(transaction.error ?? new Error("IndexedDB transaction failed."));
  });
}

function mergeModules(
  current: CertificationWorkspaceState["modules"],
  incoming: CertificationWorkspaceState["modules"],
): CertificationWorkspaceState["modules"] {
  const modules = new Map(current.map((theoryModule) => [theoryModule.id, theoryModule]));
  for (const theoryModule of incoming) {
    const saved = modules.get(theoryModule.id);
    if (!saved) {
      modules.set(theoryModule.id, theoryModule);
      continue;
    }
    const lessons = new Map(saved.lessons.map((lesson) => [lesson.id, lesson]));
    for (const lesson of theoryModule.lessons) {
      if (!lessons.has(lesson.id)) lessons.set(lesson.id, lesson);
    }
    modules.set(theoryModule.id, { ...saved, lessons: [...lessons.values()] });
  }
  return [...modules.values()];
}

function isUnstartedWorkspace(workspace: CertificationWorkspaceState): boolean {
  if (workspace.completedLabIds.length || workspace.completedLessonIds.length ||
    workspace.bookmarkedQuestionIds?.length || Object.keys(workspace.questionAnnotations ?? {}).length ||
    Object.keys(workspace.practiceAnswers).length || workspace.lastExamScore !== null) return false;

  const defaults = getLearningContent(workspace.certificationId).modules;
  return workspace.modules.length === 0 || JSON.stringify(workspace.modules) === JSON.stringify(defaults);
}

export class IndexedDbCertificationRepository implements CertificationRepository {
  private databasePromise?: Promise<IDBDatabase>;
  private initializationPromise?: Promise<void>;

  initialize(): Promise<void> {
    if (!this.initializationPromise) {
      this.initializationPromise = this.initializeDatabase().catch((error: unknown) => {
        this.initializationPromise = undefined;
        throw error;
      });
    }
    return this.initializationPromise;
  }

  async listCertifications(): Promise<Certification[]> {
    return this.withStore("certifications", "readonly", (store) => getRecords<Certification>(store));
  }

  async saveCertification(certification: Certification): Promise<void> {
    await this.withStore("certifications", "readwrite", async (store) => {
      await requestResult(store.put(certification));
    });
  }

  async getWorkspaceState(certificationId: string): Promise<CertificationWorkspaceState | undefined> {
    return this.withStore("workspaces", "readonly", (store) =>
      getRecord<CertificationWorkspaceState>(store, certificationId));
  }

  async saveWorkspaceState(state: CertificationWorkspaceState): Promise<void> {
    await this.withStore("workspaces", "readwrite", async (store) => {
      await requestResult(store.put(state));
    });
  }

  async seedQuestionBookmarks(state: CertificationWorkspaceState, key: string, ids: string[]): Promise<string[]> {
    const database = await this.openDatabase();
    const transaction = database.transaction(["workspaces", "settings"], "readwrite");
    const complete = transactionResult(transaction);
    const workspaces = transaction.objectStore("workspaces");
    const settings = transaction.objectStore("settings");
    const [current, marker] = await Promise.all([
      getRecord<CertificationWorkspaceState>(workspaces, state.certificationId),
      getRecord<SettingRecord>(settings, key),
    ]);
    const bookmarks = (current ?? state).bookmarkedQuestionIds ?? [];
    if (marker) {
      await complete;
      return bookmarks;
    }
    const merged = [...new Set([...bookmarks, ...ids])];
    workspaces.put({ ...(current ?? state), bookmarkedQuestionIds: merged, updatedAt: new Date().toISOString() });
    settings.put({ key, value: "complete" } satisfies SettingRecord);
    await complete;
    return merged;
  }

  async listNotes(certificationId: string): Promise<LearningNote[]> {
    return this.withStore("notes", "readonly", (store) =>
      getRecords<LearningNote>(store.index("byCertificationId"), certificationId));
  }

  async saveNote(note: LearningNote): Promise<void> {
    await this.withStore("notes", "readwrite", async (store) => {
      await requestResult(store.put(note));
    });
  }

  async listMaterials(certificationId: string): Promise<LearningMaterial[]> {
    return this.withStore("materials", "readonly", (store) =>
      getRecords<LearningMaterial>(store.index("byCertificationId"), certificationId));
  }

  async saveMaterial(material: LearningMaterial): Promise<void> {
    await this.withStore("materials", "readwrite", async (store) => {
      await requestResult(store.put(material));
    });
  }

  async setMaterialLab(id: string, certificationId: string, labId?: string, previousLabId?: string): Promise<LearningMaterial> {
    return this.withStore("materials", "readwrite", async (store) => {
      const material = await getRecord<LearningMaterial>(store, id);
      if (!material || material.certificationId !== certificationId) throw new Error("Không tìm thấy tài liệu của chứng chỉ này.");
      if (material.labId === labId) return material;
      if (material.labId !== previousLabId) throw new Error("Liên kết đã thay đổi. Hãy tải lại trang rồi thử lại.");
      const next = { ...material, labId };
      await requestResult(store.put(next));
      return next;
    });
  }

  async deleteMaterial(id: string): Promise<void> {
    await this.withStore("materials", "readwrite", async (store) => {
      await requestResult(store.delete(id));
    });
  }

  async listFlashcards(certificationId: string): Promise<Flashcard[]> {
    return this.withStore("flashcards", "readonly", (store) =>
      getRecords<Flashcard>(store.index("byCertificationId"), certificationId));
  }

  async saveFlashcard(flashcard: Flashcard): Promise<void> {
    await this.withStore("flashcards", "readwrite", async (store) => {
      await requestResult(store.put(flashcard));
    });
  }

  async deleteFlashcard(id: string): Promise<void> {
    await this.withStore("flashcards", "readwrite", async (store) => {
      await requestResult(store.delete(id));
    });
  }

  async listExamResults(certificationId: string): Promise<ExamResult[]> {
    return this.withStore("examResults", "readonly", (store) =>
      getRecords<ExamResult>(store.index("byCertificationId"), certificationId));
  }

  async saveExamResult(result: ExamResult): Promise<void> {
    await this.withStore("examResults", "readwrite", async (store) => {
      await requestResult(store.put(result));
    });
  }

  async getSetting(key: string): Promise<string | undefined> {
    const record = await this.withStore("settings", "readonly", (store) =>
      getRecord<SettingRecord>(store, key));
    return record?.value;
  }

  async saveSetting(key: string, value: string): Promise<void> {
    await this.withStore("settings", "readwrite", async (store) => {
      await requestResult(store.put({ key, value } satisfies SettingRecord));
    });
  }

  async listSettings(prefix: string): Promise<SettingRecord[]> {
    const range = IDBKeyRange.bound(prefix, `${prefix}\uffff`);
    return this.withStore("settings", "readonly", (store) => getRecords<SettingRecord>(store, range));
  }

  async deleteSetting(key: string): Promise<void> {
    await this.withStore("settings", "readwrite", async (store) => {
      await requestResult(store.delete(key));
    });
  }

  async createBackup(): Promise<LearningBackup> {
    const database = await this.openDatabase();
    const transaction = database.transaction([...storeNames], "readonly");
    const completed = transactionResult(transaction);
    const certifications = await getRecords<Certification>(transaction.objectStore("certifications"));
    const workspaces = await getRecords<CertificationWorkspaceState>(transaction.objectStore("workspaces"));
    const notes = await getRecords<LearningNote>(transaction.objectStore("notes"));
    const storedMaterials = await getRecords<LearningMaterial>(transaction.objectStore("materials"));
    const flashcards = await getRecords<Flashcard>(transaction.objectStore("flashcards"));
    const examResults = await getRecords<ExamResult>(transaction.objectStore("examResults"));
    const settings = await getRecords<SettingRecord>(transaction.objectStore("settings"));
    await completed;

    const materials = await Promise.all(storedMaterials.map(async ({ file, ...material }) => ({
      ...material,
      ...(file ? { fileData: await blobToBase64(file) } : {}),
    })));

    return {
      format: "certification-hub-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      certifications,
      workspaces,
      notes,
      materials,
      flashcards,
      examResults,
      settings,
    };
  }

  async importBackup(backup: LearningBackup): Promise<BackupImportResult> {
    const importedMaterials = await Promise.all(backup.materials.map(async ({ fileData, ...material }) => ({
      ...material,
      ...(fileData ? { file: base64ToBlob(fileData, material.mimeType ?? "application/octet-stream") } : {}),
    })));
    const database = await this.openDatabase();
    const transaction = database.transaction([...storeNames], "readwrite");
    const completed = transactionResult(transaction);
    const imports: Array<{ store: IDBObjectStore; values: object[] }> = [
      { store: transaction.objectStore("certifications"), values: backup.certifications },
      { store: transaction.objectStore("workspaces"), values: backup.workspaces },
      { store: transaction.objectStore("notes"), values: backup.notes },
      { store: transaction.objectStore("flashcards"), values: backup.flashcards },
      { store: transaction.objectStore("examResults"), values: backup.examResults },
      { store: transaction.objectStore("settings"), values: backup.settings },
      { store: transaction.objectStore("materials"), values: importedMaterials },
    ];

    let imported = 0;
    let skipped = 0;
    for (const { store, values } of imports) {
      for (const value of values) {
        const key = getRecordKey(value);
        const existing = await requestResult(store.get(key));
        if (existing === undefined) {
          await requestResult(store.add(value));
          imported += 1;
        } else if (store.name === "workspaces" &&
          isUnstartedWorkspace(existing) && !isUnstartedWorkspace(value as CertificationWorkspaceState)) {
          // Older builds saved a blank workspace during initialization.
          await requestResult(store.put(value));
          imported += 1;
        } else {
          skipped += 1;
        }
      }
    }
    await completed;
    return { imported, skipped };
  }

  private async initializeDatabase(): Promise<void> {
    await this.withStore("certifications", "readwrite", async (store) => {
      const current = await getRecords<Certification>(store);
      const ids = new Set(current.map((certification) => certification.id));
      for (const certification of builtInCertifications) {
        if (!ids.has(certification.id)) await requestResult(store.add(certification));
      }
    });
    await this.migrateLegacyLocalStorage();
  }

  private async migrateLegacyLocalStorage(): Promise<void> {
    if (await this.getSetting(migrationSettingKey)) return;
    if (typeof window === "undefined") throw new Error("Legacy migration requires a browser environment.");

    const progressText = window.localStorage.getItem(legacyProgressKey);
    const theoryText = window.localStorage.getItem(legacyTheoryKey);
    if (progressText === null && theoryText === null) {
      await this.saveSetting(migrationSettingKey, "complete");
      return;
    }
    let progress: z.infer<typeof legacyProgressSchema> | undefined;
    let theory: z.infer<typeof legacyTheorySchema> | undefined;

    if (progressText) {
      const parsed = legacyProgressSchema.safeParse(JSON.parse(progressText));
      if (!parsed.success) throw new Error("The existing SAA progress could not be migrated because its saved data is invalid.");
      progress = parsed.data;
    }
    if (theoryText) {
      const parsed = legacyTheorySchema.safeParse(JSON.parse(theoryText));
      if (!parsed.success) throw new Error("The existing SAA theory data could not be migrated because its saved data is invalid.");
      theory = parsed.data;
    }

    const current = await this.getWorkspaceState(saaCertificationId);
    const migrated: CertificationWorkspaceState = {
      certificationId: saaCertificationId,
      completedLabIds: [...new Set([...(progress?.completedLabIds ?? []), ...(current?.completedLabIds ?? [])])],
      practiceAnswers: { ...(progress?.practiceAnswers ?? {}), ...(current?.practiceAnswers ?? {}) },
      bookmarkedQuestionIds: current?.bookmarkedQuestionIds,
      questionAnnotations: current?.questionAnnotations,
      lastExamScore: current?.lastExamScore ?? progress?.lastExamScore ?? null,
      modules: mergeModules(current?.modules ?? [], theory?.modules ?? saaTheoryModules),
      completedLessonIds: [...new Set([...(theory?.completedLessonIds ?? []), ...(current?.completedLessonIds ?? [])])],
      updatedAt: new Date().toISOString(),
    };
    await this.saveWorkspaceState(migrated);

    for (const [lessonId, content] of Object.entries(theory?.notes ?? {})) {
      const id = `${saaCertificationId}:${lessonId}`;
      const currentNote = await this.withStore("notes", "readonly", (store) => getRecord<LearningNote>(store, id));
      if (!currentNote) {
        await this.saveNote({
          id,
          certificationId: saaCertificationId,
          lessonId,
          content,
          updatedAt: new Date().toISOString(),
        });
      }
    }

    await this.saveSetting(migrationSettingKey, "complete");
  }

  private async openDatabase(): Promise<IDBDatabase> {
    if (typeof indexedDB === "undefined") throw new Error("This browser does not support IndexedDB.");
    if (!this.databasePromise) {
      this.databasePromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(databaseName, databaseVersion);
        request.onupgradeneeded = () => {
          const database = request.result;
          createStore(database, "certifications", "id");
          createStore(database, "workspaces", "certificationId");
          createStore(database, "notes", "id", "certificationId");
          createStore(database, "materials", "id", "certificationId");
          createStore(database, "flashcards", "id", "certificationId");
          createStore(database, "examResults", "id", "certificationId");
          createStore(database, "settings", "key");
        };
        request.onsuccess = () => {
          request.result.onversionchange = () => request.result.close();
          resolve(request.result);
        };
        request.onerror = () => reject(request.error ?? new Error("Could not open the local learning database."));
        request.onblocked = () => reject(new Error("The learning database is blocked by another open tab."));
      });
    }
    return this.databasePromise;
  }

  private async withStore<T>(
    storeName: string,
    mode: IDBTransactionMode,
    action: (store: IDBObjectStore) => Promise<T>,
  ): Promise<T> {
    const database = await this.openDatabase();
    const transaction = database.transaction(storeName, mode);
    const completed = transactionResult(transaction);
    const result = await action(transaction.objectStore(storeName));
    await completed;
    return result;
  }
}

function createStore(
  database: IDBDatabase,
  name: string,
  keyPath: string,
  certificationIndex = "",
): void {
  const store = database.objectStoreNames.contains(name)
    ? undefined
    : database.createObjectStore(name, { keyPath });
  if (store && certificationIndex) store.createIndex("byCertificationId", certificationIndex, { unique: false });
}

async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function base64ToBlob(value: string, mimeType: string): Blob {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type: mimeType });
}

function getRecordKey(value: object): IDBValidKey {
  if ("id" in value && typeof value.id === "string") return value.id;
  if ("certificationId" in value && typeof value.certificationId === "string") return value.certificationId;
  if ("key" in value && typeof value.key === "string") return value.key;
  throw new Error("Backup record is missing its storage key.");
}

export const certificationRepository: CertificationRepository = new IndexedDbCertificationRepository();
