import { z } from "zod";
import type { PracticeQuestion } from "./saa-data";
import type { WebsiteLanguage } from "./website-language";

export const questionLanguageSetting = "questionLanguage";
export const contentLanguageSchema = z.string().regex(/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/).refine((value) => {
  try { return Intl.getCanonicalLocales(value).length === 1; }
  catch { return false; }
});

export function getQuestionSourceLanguage(question: PracticeQuestion) {
  return question.sourceLanguage ?? (question.promptVi ? "en" : bodyLanguage(question.prompt));
}

export function bodyLanguage(text: string): WebsiteLanguage {
  return /[ĂăĐđĨĩŨũƠơƯư\u1EA0-\u1EF9]/.test(text) ? "vi" : "en";
}

function getPromptTranslation(question: PracticeQuestion, language: string) {
  return question.translations?.[language]?.prompt ?? (language === "vi" ? question.promptVi : undefined);
}

export function getOptionTranslation(question: PracticeQuestion, option: PracticeQuestion["options"][number], language: string) {
  const options = question.translations?.[language]?.options;
  return options && Object.hasOwn(options, option.id) ? options[option.id] : language === "vi" ? option.translationVi : undefined;
}

export function getQuestionPrompt(question: PracticeQuestion, preference: WebsiteLanguage) {
  return getDisplayedQuestion(question, preference).translatedPrompt ?? question.prompt;
}

export function getDisplayedQuestion(question: PracticeQuestion, preference: WebsiteLanguage) {
  const sourceLanguage = getQuestionSourceLanguage(question);
  const translatedPrompt = preference === sourceLanguage ? undefined : getPromptTranslation(question, preference);
  const language = translatedPrompt && question.options.every((option) => getOptionTranslation(question, option, preference))
    ? preference : undefined;
  return {
    language,
    translatedPrompt: language ? translatedPrompt : undefined,
    displayLanguage: language ?? sourceLanguage,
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
