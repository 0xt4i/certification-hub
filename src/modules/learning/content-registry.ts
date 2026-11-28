import { saaCertificationId } from "../certifications/catalog";
import type { LearningLab, PracticeQuestion } from "./saa-data";
import { saaLabs, saaQuestions } from "./saa-data";
import type { TheoryModule } from "./domain";
import { saaTheoryModules } from "./saa-theory";

export type CertificationLearningContent = {
  labs: LearningLab[];
  questions: PracticeQuestion[];
  modules: TheoryModule[];
};

const emptyContent: CertificationLearningContent = {
  labs: [],
  questions: [],
  modules: [],
};

const contentByCertification: Record<string, CertificationLearningContent> = {
  [saaCertificationId]: {
    labs: saaLabs,
    questions: saaQuestions,
    modules: saaTheoryModules,
  },
};

export function getLearningContent(certificationId: string): CertificationLearningContent {
  return contentByCertification[certificationId] ?? emptyContent;
}
