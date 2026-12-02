import { getLearningContent } from "./content-registry";
import { saaCertificationId } from "../certifications/catalog";
import type { LabPublication } from "./lab-program-schema";

export type PracticeQuestion = {
  id: string;
  domain: string;
  origin?: "original" | "lab-derived";
  prompt: string;
  promptVi?: string;
  sourceLanguage?: string;
  translations?: Record<string, { prompt: string; options: Record<string, string> }>;
  options: { id: string; text: string; explanation?: string; translationVi?: string }[];
  correctOptionId: string;
  correctOptionIds?: string[];
  collection?: string;
  serviceIds?: string[];
  explanation: string;
  explanationImages?: string[];
  duplicateOf?: string;
  summary?: string;
  keywords?: string[];
};

export type QuizAnswers = Record<string, string | string[]>;

export function correctOptions(question: PracticeQuestion): string[] {
  return question.correctOptionIds ?? [question.correctOptionId];
}

export function answerOptions(answer?: QuizAnswers[string]): string[] {
  return Array.isArray(answer) ? answer : answer ? [answer] : [];
}

export function isAnswerCorrect(question: PracticeQuestion, answer?: QuizAnswers[string]): boolean {
  const correct = correctOptions(question);
  const selected = new Set(answerOptions(answer));
  return selected.size === correct.length && correct.every((id) => selected.has(id));
}

export function isQuestionAnswered(question: PracticeQuestion, answer?: QuizAnswers[string]): boolean {
  return answerOptions(answer).length === correctOptions(question).length;
}

export function toggleQuestionAnswer(current: QuizAnswers, question: PracticeQuestion, optionId: string, deselectSingle = false): QuizAnswers {
  const next = { ...current };
  if (correctOptions(question).length === 1) {
    if (deselectSingle && current[question.id] === optionId) delete next[question.id];
    else next[question.id] = optionId;
    return next;
  }
  const selected = answerOptions(current[question.id]);
  const updated = selected.includes(optionId) ? selected.filter((id) => id !== optionId) : [...selected, optionId];
  if (updated.length) next[question.id] = updated;
  else delete next[question.id];
  return next;
}

export type LearningLab = {
  id: string;
  title: string;
  trackId: string;
  trackName: string;
  moduleCode: string;
  moduleName: string;
  sourceType?: "original" | "community-reference";
  sourceUrl?: string;
  journal?: string;
  journalDate?: string;
  publication?: LabPublication;
  services: string[];
  region?: string;
  costNote?: string;
  domain: string;
  difficulty: string;
  duration: string;
  objective: string;
  scenario: string;
  steps: string[];
  markdown?: string;
  relatedQuestionIds: string[];
  english?: Pick<LearningLab, "title" | "objective" | "domain" | "duration" | "scenario" | "steps" | "costNote" | "markdown">;
};

export const saaLabs = getLearningContent(saaCertificationId).labs;

export function groupLabsByModule(labs: LearningLab[]): {
  trackId: string;
  trackName: string;
  moduleCode: string;
  moduleName: string;
  labs: LearningLab[];
}[] {
  const groups = new Map<string, {
    trackId: string;
    trackName: string;
    moduleCode: string;
    moduleName: string;
    labs: LearningLab[];
  }>();

  for (const lab of labs) {
    const key = `${lab.trackId}:${lab.moduleCode}`;
    const group = groups.get(key) ?? {
      trackId: lab.trackId,
      trackName: lab.trackName,
      moduleCode: lab.moduleCode,
      moduleName: lab.moduleName,
      labs: [],
    };
    group.labs.push(lab);
    groups.set(key, group);
  }

  return Array.from(groups.values());
}

export function scoreQuestions(
  questions: PracticeQuestion[],
  answers: QuizAnswers,
): { correct: number; total: number; percentage: number } {
  const correct = questions.filter((question) => isAnswerCorrect(question, answers[question.id])).length;
  return {
    correct,
    total: questions.length,
    percentage: questions.length === 0 ? 0 : Math.round((correct / questions.length) * 100),
  };
}
