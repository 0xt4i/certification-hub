import type { Certification, Flashcard, LearningMaterial } from "../certifications/domain";
import { saaCertificationId } from "../certifications/catalog";
import { certificationRepository } from "../storage/indexeddb-repository";
import { getLearningContent, mergeTheoryModules } from "./content-registry";
import type { CertificationLearningContent } from "./content-registry";
import { applyLabEdits, applyLessonEdits, contentEditPrefix, readContentEdits } from "./content-customizations";
import { getLessonNote } from "./domain";
import { loadBuiltInQuestionBank } from "./question-bank";
import { getQuestionPrompt } from "./question-language";
import type { PracticeQuestion } from "./saa-data";
import { combineSaaBanks } from "./saa-question-bank";
import { readSavedSaaBank, saaBankSetting } from "./saa-question-import";
import { parseStudyPlan, studyPlanKey } from "./study-plan";
import type { StudyTask } from "./study-plan";
import type { SearchEntry } from "./workspace-navigation";

type SearchSource = Pick<CertificationLearningContent, "labs" | "modules"> & {
  questions: PracticeQuestion[];
  materials: LearningMaterial[];
  notes: Record<string, string>;
  flashcards: Flashcard[];
  tasks?: StudyTask[];
};

export function buildContentSearchEntries(source: SearchSource, questionLanguage: string, certification?: Certification): SearchEntry[] {
  const entries: SearchEntry[] = [];
  const location = certification ? ` · ${certification.examCode || certification.name}` : "";
  const certificationId = certification?.id;
  for (const theoryModule of source.modules) {
    entries.push({ section: "theory", itemId: theoryModule.id, certificationId, title: theoryModule.title, detail: `Module${location}`, keywords: theoryModule.summary });
    for (const lesson of theoryModule.lessons) {
      const note = getLessonNote(source.notes, lesson.id);
      entries.push({ section: "theory", itemId: lesson.id, certificationId, title: lesson.title, detail: `${theoryModule.title}${location}`, keywords: `${lesson.objective} ${note}` });
    }
  }
  for (const lab of source.labs) entries.push({ section: "labs", itemId: lab.id, certificationId, title: lab.title, detail: `Bài lab${location}`, keywords: lab.services.join(" ") });
  for (const question of source.questions) entries.push({
    section: "practice", itemId: question.id, certificationId, title: getQuestionPrompt(question, questionLanguage),
    detail: `${question.domain}${location}`, keywords: [question.prompt, question.promptVi,
      ...(question.keywords ?? []), ...Object.values(question.translations ?? {}).map(({ prompt }) => prompt)].join(" "),
  });
  for (const material of source.materials) entries.push({ section: "materials", itemId: material.id, certificationId, title: material.title, detail: `Tài liệu${location}`, keywords: material.fileName });
  for (const card of source.flashcards) entries.push({ section: "flashcards", itemId: card.id, certificationId, title: card.front, detail: `Flashcard${location}`, keywords: card.back });
  for (const task of source.tasks ?? []) entries.push({ section: "planner", itemId: task.id, certificationId, title: task.title, detail: `Buổi học${location}`, keywords: task.date });
  return entries;
}

export async function readCertificationSearchEntries(certifications: Certification[], questionLanguage: string) {
  const records = await Promise.allSettled(certifications.map(async (certification) => {
    const { id } = certification;
    const [state, notes, materials, flashcards, savedPlan, builtInBank, importedBank, savedContent] = await Promise.all([
      certificationRepository.getWorkspaceState(id), certificationRepository.listNotes(id),
      certificationRepository.listMaterials(id), certificationRepository.listFlashcards(id),
      certificationRepository.getSetting(studyPlanKey(id)),
      loadBuiltInQuestionBank(id).catch(() => null),
      id === saaCertificationId ? certificationRepository.getSetting(saaBankSetting).then(readSavedSaaBank).catch(() => null) : undefined,
      certificationRepository.listSettings(contentEditPrefix(id)),
    ]);
    const content = getLearningContent(id);
    const { edits, invalid } = readContentEdits(id, savedContent);
    let tasks: StudyTask[] = [];
    let incomplete = builtInBank === null || importedBank === null || invalid;
    try { tasks = parseStudyPlan(savedPlan); }
    catch { incomplete = true; }
    const entries = buildContentSearchEntries({
      questions: id === saaCertificationId ? combineSaaBanks(builtInBank ?? [], importedBank ?? []) : builtInBank ?? [],
      modules: applyLessonEdits(mergeTheoryModules(content.modules, state?.modules ?? []), edits),
      labs: applyLabEdits(content.labs, edits),
      notes: Object.fromEntries(notes.map((note) => [note.lessonId, note.content])),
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
