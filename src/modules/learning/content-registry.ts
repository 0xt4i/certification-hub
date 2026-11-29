import { claudeArchitectCertificationId, claudeDeveloperCertificationId, saaCertificationId } from "../certifications/catalog";
import claudeArchitectQuestions from "./ccar-f-questions.json";
import claudeQuestions from "./ccdv-f-questions.json";
import { claudeQuestionTopics } from "./claude-topics";
import type { LearningLab, PracticeQuestion } from "./saa-data";
import { saaLabs } from "./saa-data";
import type { TheoryModule } from "./domain";
import { saaTheoryModules } from "./saa-theory";

export type CertificationLearningContent = {
  labs: LearningLab[];
  questions: PracticeQuestion[];
  modules: TheoryModule[];
  assessment?: {
    examSize: number;
    examSizes?: readonly number[];
    durationSeconds: number | null;
    shuffleOptions?: boolean;
    studyModes?: boolean;
  };
};

const emptyContent: CertificationLearningContent = {
  labs: [],
  questions: [],
  modules: [],
};

const contentByCertification = new Map<string, CertificationLearningContent>([
  [saaCertificationId, {
    labs: saaLabs,
    questions: [],
    modules: saaTheoryModules,
    assessment: { examSize: 65, durationSeconds: 130 * 60, shuffleOptions: true, studyModes: true },
  }],
  [claudeDeveloperCertificationId, {
    labs: [],
    questions: claudeQuestions.map((question) => ({
      ...question, domain: claudeQuestionTopics.get(question.id) ?? "CCDV-F", explanation: "",
    })),
    modules: [],
    assessment: { examSize: 53, durationSeconds: null, shuffleOptions: true, studyModes: true },
  }],
  [claudeArchitectCertificationId, {
    labs: [],
    questions: claudeArchitectQuestions,
    modules: [],
    assessment: { examSize: 53, examSizes: [15, 30, 53, 60, 166], durationSeconds: null, shuffleOptions: true, studyModes: true },
  }],
]);

export function getLearningContent(certificationId: string): CertificationLearningContent {
  return contentByCertification.get(certificationId) ?? emptyContent;
}

const saaLessonIds = new Set(saaTheoryModules.flatMap((module) => module.lessons.map((lesson) => lesson.id)));

export function getLessonContentUrl(certificationId: string, lessonId: string): string | undefined {
  if (certificationId === saaCertificationId && saaLessonIds.has(lessonId)) {
    return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/learning/aws-saa-c03/${lessonId}.md`;
  }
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
