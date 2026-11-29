import { z } from "zod";
import type { PracticeQuestion } from "./saa-data";

export const questionLanguageSetting = "questionLanguage";
export const defaultQuestionLanguage = "vi";
export const contentLanguageSchema = z.string().regex(/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/).refine((value) => {
  try { return Intl.getCanonicalLocales(value).length === 1; }
  catch { return false; }
});

export function preferredTranslation(preference: string) {
  return preference === "original" ? undefined : preference.replace(/^both:/, "");
}

export const questionLanguageSchema = z.string().refine((value) => {
  const language = preferredTranslation(value);
  return language === undefined || contentLanguageSchema.safeParse(language).success;
});

export function getQuestionSourceLanguage(question: PracticeQuestion) {
  return question.sourceLanguage ?? (question.promptVi ? "en" : undefined);
}

function getPromptTranslation(question: PracticeQuestion, language: string) {
  return question.translations?.[language]?.prompt ?? (language === "vi" ? question.promptVi : undefined);
}

export function getOptionTranslation(question: PracticeQuestion, option: PracticeQuestion["options"][number], language: string) {
  const options = question.translations?.[language]?.options;
  return options && Object.hasOwn(options, option.id) ? options[option.id] : language === "vi" ? option.translationVi : undefined;
}

function questionDisplayLanguage(question: PracticeQuestion, preference: string) {
  const language = preferredTranslation(preference);
  return language !== getQuestionSourceLanguage(question) ? language : undefined;
}

export function getQuestionPrompt(question: PracticeQuestion, preference: string) {
  const language = questionDisplayLanguage(question, preference);
  return language && !preference.startsWith("both:") ? getPromptTranslation(question, language) ?? question.prompt : question.prompt;
}

export function getDisplayedQuestion(question: PracticeQuestion, preference: string) {
  const language = questionDisplayLanguage(question, preference);
  return {
    language,
    translatedPrompt: language ? getPromptTranslation(question, language) : undefined,
    translatedOptions: language !== undefined && question.options.every((option) => getOptionTranslation(question, option, language)),
    showOriginal: preference.startsWith("both:"),
  };
}

export function translatedQuestionField(language: string, field: string) {
  return `translation:${language}:${field}`;
}

export function getQuestionField(question: PracticeQuestion, field: string) {
  const match = /^translation:([^:]+):(.+)$/.exec(field);
  const key = match?.[2] ?? field;
  const option = question.options.find(({ id }) => id === key);
  if (match) {
    const language = match[1];
    const text = key === "prompt" ? getPromptTranslation(question, language) : option && getOptionTranslation(question, option, language);
    return { text, language };
  }
  return { text: key === "prompt" ? question.prompt : option?.text, language: getQuestionSourceLanguage(question) ?? "en" };
}
