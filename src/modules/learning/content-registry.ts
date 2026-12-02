import { aifCertificationId, claudeArchitectCertificationId, claudeDeveloperCertificationId, claudeDeveloperProfessionalCertificationId, saaCertificationId } from "../certifications/catalog";
import type { LearningLab } from "./saa-data";
import type { TheoryModule } from "./domain";
import type { LabProgram } from "./lab-program-schema";
import type { WebsiteLanguage } from "./website-language";
import generatedContent from "./generated-content.json";
import type { NavigationTarget } from "./workspace-navigation";

export type CertificationLearningContent = {
  labs: LearningLab[];
  modules: TheoryModule[];
  handsOn?: LabProgram;
  assessment?: {
    examSize: number;
    examSizes?: readonly number[];
    durationSeconds: number | null;
    shuffleOptions?: boolean;
    studyModes?: boolean;
  };
};

type PublishedContent = Pick<CertificationLearningContent, "labs" | "modules" | "handsOn"> & {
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

export function getLabProgramIds() {
  return Array.from(published).filter(([, content]) => content.handsOn).map(([id]) => id);
}

export function getLearningContent(certificationId: string, language?: WebsiteLanguage): CertificationLearningContent {
  const { labs = [], modules = [], handsOn } = published.get(certificationId) ?? {};
  const assessment = assessments.get(certificationId);
  const program = handsOn && language === "en" ? {
    ...handsOn, ...handsOn.english,
    modules: handsOn.modules.map((module) => ({ ...module, ...module.english })),
  } : handsOn;
  const localizedLabs = language === "en" ? labs.map((lab) => lab.english ? { ...lab, ...lab.english } : lab) : labs;
  return { labs: localizedLabs, modules, ...(program ? { handsOn: program } : {}), ...(assessment ? { assessment } : {}) };
}

export function getQuestionBankUrl(certificationId: string): string | undefined {
  if (getLearningContent(certificationId).assessment) {
    return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/question-banks/${certificationId}.json`;
  }
}

export const learningAssetRoot = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/learning/`;

export function getLearningDocumentUrl(certificationId: string, section: "theory" | "labs", id: string, language?: WebsiteLanguage) {
  if (section !== "labs") return undefined;
  const content = published.get(certificationId);
  const english = language === "en" && content?.labs.find((lab) => lab.id === id)?.publication?.englishPath;
  if (english) return `${learningAssetRoot}${english}`;
  const paths = content?.labPaths;
  if (paths && Object.hasOwn(paths, id)) return `${learningAssetRoot}${paths[id]}`;
}

const markdownTargets = new Map<string, NavigationTarget>();
for (const [certificationId, { modules, lessonPaths, labPaths, labs, handsOn }] of published) {
  for (const lesson of modules.flatMap(({ lessons }) => lessons)) {
    const filename = lessonPaths[lesson.id];
    if (filename) markdownTargets.set(`${learningAssetRoot}${filename}`, { certificationId, section: "labs", itemId: lesson.relatedLabIds[0] });
  }
  for (const [itemId, filename] of Object.entries(labPaths)) markdownTargets.set(`${learningAssetRoot}${filename}`, { certificationId, section: "labs", itemId });
  for (const lab of labs) {
    for (const filename of [lab.publication?.englishPath, lab.publication?.legacyPath]) {
      if (filename) markdownTargets.set(`${learningAssetRoot}${filename}`, { certificationId, section: "labs", itemId: lab.id });
    }
  }
  for (const labModule of handsOn?.modules ?? []) {
    const target = { certificationId, section: "labs", itemId: `hands-on-module-${labModule.id}` } as const;
    markdownTargets.set(`${learningAssetRoot}${labModule.documentPath}`, target);
    if (labModule.english) markdownTargets.set(`${learningAssetRoot}${labModule.english.documentPath}`, target);
  }
}

export function getLearningDocumentTarget(pathname: string) {
  try { return markdownTargets.get(decodeURIComponent(pathname)); }
  catch { return undefined; }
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
