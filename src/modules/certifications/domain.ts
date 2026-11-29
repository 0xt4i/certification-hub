import type { TheoryModule } from "../learning/domain";
import type { QuizAnswers } from "../learning/saa-data";

export type Certification = {
  id: string;
  vendor: string;
  name: string;
  examCode: string;
  level: string;
  description: string;
  isBuiltIn: boolean;
  createdAt?: string;
};

export type CertificationWorkspaceState = {
  certificationId: string;
  completedLabIds: string[];
  practiceAnswers: QuizAnswers;
  bookmarkedQuestionIds?: string[];
  questionAnnotations?: Record<string, QuestionAnnotation>;
  lastExamScore: number | null;
  modules: TheoryModule[];
  completedLessonIds: string[];
  updatedAt: string;
};

export type QuestionHighlight = { field: string; start: number; end: number };

export type QuestionAnnotation = {
  note: string;
  highlights: QuestionHighlight[];
};

export type LearningNote = {
  id: string;
  certificationId: string;
  lessonId: string;
  content: string;
  updatedAt: string;
};

export type LearningMaterial = {
  id: string;
  certificationId: string;
  labId?: string;
  title: string;
  source: "upload" | "link";
  createdAt: string;
  fileName?: string;
  mimeType?: string;
  size?: number;
  url?: string;
  file?: Blob;
};

export type Flashcard = {
  id: string;
  certificationId: string;
  front: string;
  back: string;
  createdAt: string;
  updatedAt: string;
};

export type ExamResult = {
  id: string;
  certificationId: string;
  correct: number;
  total: number;
  percentage: number;
  completedAt: string;
  review?: {
    questions: { id: string; optionIds: string[] }[];
    answers: QuizAnswers;
    flaggedIds: string[];
  };
};
