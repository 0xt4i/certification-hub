import { createContext, useContext } from "react";
import type { WebsiteLanguage } from "./website-language";
import { translateUi, websiteLanguageSchema } from "./website-language";

export const WebsiteLanguageContext = createContext<WebsiteLanguage>("vi");

export function useWebsiteLocale() {
  return useContext(WebsiteLanguageContext) === "en" ? "en-US" : "vi-VN";
}

export function useUiText() {
  const language = useContext(WebsiteLanguageContext);
  return (message: string, ...values: (string | number)[]) => translateUi(language, message, ...values);
}

export function WebsiteLanguageSelect({ language, onChange }: { language: WebsiteLanguage; onChange: (language: WebsiteLanguage) => void }) {
  const t = useUiText();
  return <select aria-label={t("Ngôn ngữ trang web")} value={language} className="website-language-select"
    onChange={(event) => {
      const next = websiteLanguageSchema.safeParse(event.currentTarget.value);
      if (next.success) onChange(next.data);
    }}>
    <option lang="vi" value="vi">Tiếng Việt</option>
    <option lang="en" value="en">English</option>
  </select>;
}
