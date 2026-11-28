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

const contentByCertification = new Map<string, CertificationLearningContent>([
  [saaCertificationId, {
    labs: saaLabs,
    questions: saaQuestions,
    modules: saaTheoryModules,
  }],
]);

export function getLearningContent(certificationId: string): CertificationLearningContent {
  return contentByCertification.get(certificationId) ?? emptyContent;
}

export function mergeTheoryModules(defaults: TheoryModule[], saved: TheoryModule[]): TheoryModule[] {
  const modules = new Map(defaults.map((module) => [module.id, module]));
  for (const savedModule of saved) {
    const original = modules.get(savedModule.id);
    if (!original) {
      modules.set(savedModule.id, savedModule);
      continue;
    }
    const lessons = new Map(original.lessons.map((lesson) => [lesson.id, lesson]));
    for (const lesson of savedModule.lessons) lessons.set(lesson.id, lesson);
    modules.set(savedModule.id, { ...original, ...savedModule, lessons: [...lessons.values()] });
  }
  return [...modules.values()];
}
