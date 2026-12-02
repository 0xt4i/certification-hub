import type { Certification, Flashcard, LearningMaterial } from "../certifications/domain";
import { saaCertificationId } from "../certifications/catalog";
import { certificationRepository } from "../storage/indexeddb-repository";
import { getLearningContent } from "./content-registry";
import type { CertificationLearningContent } from "./content-registry";
import { applyLabEdits, contentEditPrefix, readContentEdits } from "./content-customizations";
import { loadBuiltInQuestionBank } from "./question-bank";
import { getQuestionPrompt } from "./question-language";
import type { PracticeQuestion } from "./saa-data";
import { combineSaaBanks } from "./saa-question-bank";
import { readSavedSaaBank, saaBankSetting } from "./saa-question-import";
import { parseStudyPlan, studyPlanKey } from "./study-plan";
import type { StudyTask } from "./study-plan";
import { labJournalTarget, labModuleTarget } from "./lab-routes";
import type { SearchEntry } from "./workspace-navigation";
import { translateUi } from "./website-language";
import type { WebsiteLanguage } from "./website-language";

type SearchSource = Pick<CertificationLearningContent, "labs" | "handsOn"> & {
  questions: PracticeQuestion[];
  materials: LearningMaterial[];
  flashcards: Flashcard[];
  tasks?: StudyTask[];
};

export function buildContentSearchEntries(source: SearchSource, questionLanguage: WebsiteLanguage, certification?: Certification): SearchEntry[] {
  const entries: SearchEntry[] = [];
  const t = (message: string) => translateUi(questionLanguage, message);
  const location = certification ? ` · ${certification.examCode || certification.name}` : "";
  const certificationId = certification?.id;
  const labNavigationTitle = source.handsOn?.navigationTitle ?? t("Phòng lab");
  if (source.handsOn && certificationId) {
    for (const labModule of source.handsOn.modules) {
      entries.push({ ...labModuleTarget(certificationId, labModule.id), title: labModule.title,
        detail: `${labNavigationTitle}${location}`, keywords: [labModule.english?.title, labModule.description].join(" ") });
    }
  }
  for (const lab of source.labs) {
    entries.push({ section: "labs", itemId: lab.id, certificationId, title: lab.title,
      detail: `${lab.publication ? labNavigationTitle : t("Nhật ký lab")}${location}`,
      keywords: [...lab.services, lab.english?.title, lab.objective, lab.sourceUrl, lab.publication ? null : lab.journal].join(" ") });
    if (certificationId && lab.publication && lab.journal?.trim()) entries.push({ ...labJournalTarget(certificationId, lab.id),
      title: lab.title, detail: `${t("Nhật ký thực hành")}${location}`, keywords: lab.journal });
  }
  for (const question of source.questions) entries.push({
    section: "practice", itemId: question.id, certificationId, title: getQuestionPrompt(question, questionLanguage),
    detail: `${t(question.domain)}${location}`, keywords: [question.prompt, question.promptVi,
      ...(question.keywords ?? []), ...Object.values(question.translations ?? {}).map(({ prompt }) => prompt)].join(" "),
  });
  for (const material of source.materials) entries.push({ section: "materials", itemId: material.id, certificationId, title: material.title, detail: `${t("Tài liệu")}${location}`, keywords: material.fileName });
  for (const card of source.flashcards) entries.push({ section: "flashcards", itemId: card.id, certificationId, title: card.front, detail: `Flashcard${location}`, keywords: card.back });
  for (const task of source.tasks ?? []) entries.push({ section: "planner", itemId: task.id, certificationId, title: task.title, detail: `${t("Buổi học")}${location}`, keywords: task.date });
  return entries;
}

export async function readCertificationSearchEntries(certifications: Certification[], questionLanguage: WebsiteLanguage) {
  const records = await Promise.allSettled(certifications.map(async (certification) => {
    const { id } = certification;
    const [materials, flashcards, savedPlan, builtInBank, importedBank, savedContent] = await Promise.all([
      certificationRepository.listMaterials(id), certificationRepository.listFlashcards(id),
      certificationRepository.getSetting(studyPlanKey(id)),
      loadBuiltInQuestionBank(id).catch(() => null),
      id === saaCertificationId ? certificationRepository.getSetting(saaBankSetting).then(readSavedSaaBank).catch(() => null) : undefined,
      certificationRepository.listSettings(contentEditPrefix(id)),
    ]);
    const content = getLearningContent(id, questionLanguage);
    const { edits, invalid } = readContentEdits(id, savedContent);
    let tasks: StudyTask[] = [];
    let incomplete = builtInBank === null || importedBank === null || invalid;
    try { tasks = parseStudyPlan(savedPlan); }
    catch { incomplete = true; }
    const entries = buildContentSearchEntries({
      questions: id === saaCertificationId ? combineSaaBanks(builtInBank ?? [], importedBank ?? []) : builtInBank ?? [],
      labs: applyLabEdits(content.labs, edits, questionLanguage),
      handsOn: content.handsOn,
      materials,
      flashcards,
      tasks,
    }, questionLanguage, certification);
    return { entries, incomplete };
  }));
  return {
    entries: records.flatMap((record) => record.status === "fulfilled" ? record.value.entries : []),
    incomplete: records.some((record) => record.status === "rejected" || record.value.incomplete),
  };
}
