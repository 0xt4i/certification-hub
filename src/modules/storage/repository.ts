import type {
  Certification,
  CertificationWorkspaceState,
  ExamResult,
  Flashcard,
  LearningMaterial,
  LearningNote,
} from "../certifications/domain";

export type SettingRecord = {
  key: string;
  value: string;
};

export type BackupMaterial = Omit<LearningMaterial, "file"> & {
  fileData?: string;
};

export type LearningBackup = {
  format: "certification-hub-backup";
  version: 1;
  exportedAt: string;
  certifications: Certification[];
  workspaces: CertificationWorkspaceState[];
  notes: LearningNote[];
  materials: BackupMaterial[];
  flashcards: Flashcard[];
  examResults: ExamResult[];
  settings: SettingRecord[];
};

export type BackupImportResult = {
  imported: number;
  skipped: number;
};

export interface CertificationRepository {
  initialize(): Promise<void>;
  listCertifications(): Promise<Certification[]>;
  saveCertification(certification: Certification): Promise<void>;
  getWorkspaceState(certificationId: string): Promise<CertificationWorkspaceState | undefined>;
  saveWorkspaceState(state: CertificationWorkspaceState): Promise<void>;
  seedQuestionBookmarks(state: CertificationWorkspaceState, key: string, ids: string[]): Promise<string[]>;
  listNotes(certificationId: string): Promise<LearningNote[]>;
  saveNote(note: LearningNote): Promise<void>;
  listMaterials(certificationId: string): Promise<LearningMaterial[]>;
  saveMaterial(material: LearningMaterial): Promise<void>;
  setMaterialLab(id: string, certificationId: string, labId?: string, previousLabId?: string): Promise<LearningMaterial>;
  deleteMaterial(id: string): Promise<void>;
  listFlashcards(certificationId: string): Promise<Flashcard[]>;
  saveFlashcard(flashcard: Flashcard): Promise<void>;
  deleteFlashcard(id: string): Promise<void>;
  listExamResults(certificationId: string): Promise<ExamResult[]>;
  saveExamResult(result: ExamResult): Promise<void>;
  getSetting(key: string): Promise<string | undefined>;
  listSettings(prefix: string): Promise<SettingRecord[]>;
  saveSetting(key: string, value: string): Promise<void>;
  deleteSetting(key: string): Promise<void>;
  createBackup(): Promise<LearningBackup>;
  importBackup(backup: LearningBackup): Promise<BackupImportResult>;
}
