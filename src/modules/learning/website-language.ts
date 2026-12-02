import { z } from "zod";
import english from "./website-messages.en.json";

export const websiteLanguageSchema = z.enum(["vi", "en"]);
export type WebsiteLanguage = z.infer<typeof websiteLanguageSchema>;
export const websiteLanguageSetting = "websiteLanguage";

export function readWebsiteLanguage(saved: unknown, legacy: unknown): WebsiteLanguage {
  const result = websiteLanguageSchema.safeParse(saved);
  return result.success ? result.data : legacy === "original" || legacy === "en" ? "en" : "vi";
}

type TextValue = string | number;
const englishMessages: Record<string, string> = english;

export function translateUi(language: WebsiteLanguage, message: string, ...values: TextValue[]) {
  const localized = language === "en" && Object.hasOwn(englishMessages, message) ? englishMessages[message] : message;
  return values.length ? localized.replace(/\{(\d+)\}/g, (_, index: string) => String(values[Number(index)] ?? "")) : localized;
}
