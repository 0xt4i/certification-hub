import { aifCertificationId, claudeArchitectCertificationId, claudeDeveloperCertificationId, claudeDeveloperProfessionalCertificationId, saaCertificationId } from "../certifications/catalog";
import type { LearningLab } from "./saa-data";
import type { TheoryModule } from "./domain";
import generatedContent from "./generated-content.json";
import type { NavigationTarget } from "./workspace-navigation";

export type CertificationLearningContent = {
  labs: LearningLab[];
  modules: TheoryModule[];
  assessment?: {
    examSize: number;
    examSizes?: readonly number[];
    durationSeconds: number | null;
    shuffleOptions?: boolean;
    studyModes?: boolean;
  };
};

type PublishedContent = Pick<CertificationLearningContent, "labs" | "modules"> & {
  lessonPaths: Record<string, string>;
  labPaths: Record<string, string>;
};

const published = new Map(Object.entries(generatedContent as Record<string, PublishedContent>));
const assessments = new Map<string, NonNullable<CertificationLearningContent["assessment"]>>([
  [aifCertificationId, { examSize: 65, durationSeconds: 90 * 60, shuffleOptions: true, studyModes: true }],
  [claudeDeveloperProfessionalCertificationId, { examSize: 70, durationSeconds: 120 * 60, shuffleOptions: true, studyModes: true }],
  [saaCertificationId, { examSize: 65, durationSeconds: 130 * 60, shuffleOptions: true, studyModes: true }],
  [claudeDeveloperCertificationId, { examSize: 53, durationSeconds: null, shuffleOptions: true, studyModes: true }],
  [claudeArchitectCertificationId, { examSize: 53, examSizes: [15, 30, 53, 60, 166], durationSeconds: null, shuffleOptions: true, studyModes: true }],
]);

export function getLearningContent(certificationId: string): CertificationLearningContent {
  const { labs = [], modules = [] } = published.get(certificationId) ?? {};
  const assessment = assessments.get(certificationId);
  return { labs, modules, ...(assessment ? { assessment } : {}) };
}

export function getQuestionBankUrl(certificationId: string): string | undefined {
  if (getLearningContent(certificationId).assessment) {
    return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/question-banks/${certificationId}.json`;
  }
}

export const learningAssetRoot = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/learning/`;

export function getLearningDocumentUrl(certificationId: string, section: "theory" | "labs", id: string) {
  const paths = published.get(certificationId)?.[section === "theory" ? "lessonPaths" : "labPaths"];
  if (paths && Object.hasOwn(paths, id)) return `${learningAssetRoot}${paths[id]}`;
}

const markdownTargets = new Map<string, NavigationTarget>();
for (const [certificationId, { lessonPaths, labPaths }] of published) {
  for (const [itemId, filename] of Object.entries(lessonPaths)) markdownTargets.set(`${learningAssetRoot}${filename}`, { certificationId, section: "theory", itemId });
  for (const [itemId, filename] of Object.entries(labPaths)) markdownTargets.set(`${learningAssetRoot}${filename}`, { certificationId, section: "labs", itemId });
}

export function getLearningDocumentTarget(pathname: string) {
  return markdownTargets.get(pathname);
}

export function localTheoryModules(defaults: TheoryModule[], modules: TheoryModule[]) {
  const publishedModules = new Set(defaults.map(({ id }) => id));
  const publishedLessons = new Set(defaults.flatMap(({ lessons }) => lessons.map(({ id }) => id)));
  return modules.flatMap((module) => {
    const lessons = module.lessons.filter(({ id }) => !publishedLessons.has(id));
    return lessons.length || !publishedModules.has(module.id) ? [{ ...module, lessons }] : [];
  });
}

export function mergeTheoryModules(defaults: TheoryModule[], saved: TheoryModule[]): TheoryModule[] {
  const modules = new Map(defaults.map((module) => [module.id, module]));
  for (const savedModule of localTheoryModules(defaults, saved)) {
    const original = modules.get(savedModule.id);
    if (!original) {
      modules.set(savedModule.id, savedModule);
      continue;
    }
    modules.set(savedModule.id, { ...original, lessons: [...original.lessons, ...savedModule.lessons] });
  }
  return [...modules.values()];
}
