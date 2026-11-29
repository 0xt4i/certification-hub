import { createContext } from "react";
import { defaultQuestionLanguage, preferredTranslation, questionLanguageSchema } from "./question-language";

export const QuestionLanguageContext = createContext(defaultQuestionLanguage);

type QuestionLanguageSelectProps = {
  value: string;
  languages: string[];
  onChange: (language: string) => void;
};

const languageNames = new Intl.DisplayNames("vi", { type: "language" });

export function QuestionLanguageSelect({ value, languages, onChange }: QuestionLanguageSelectProps) {
  const preferred = preferredTranslation(value);
  const choices = [...new Set([defaultQuestionLanguage, ...languages, ...(preferred ? [preferred] : [])])];
  return <label className="flex min-w-0 max-w-full flex-wrap items-center gap-2 text-xs text-muted">
    <span>Ngôn ngữ câu hỏi</span>
    <select className="w-full min-w-0 max-w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink sm:w-auto"
      value={value} onChange={(event) => {
        const selected = questionLanguageSchema.safeParse(event.currentTarget.value);
        if (selected.success) onChange(selected.data);
      }}>
      <option value="original">Chỉ bản gốc</option>
      {choices.map((language) => {
        const name = languageNames.of(language) ?? language;
        return <optgroup key={language} label={name}>
          <option value={language}>Chỉ {name}</option>
          <option value={`both:${language}`}>Bản gốc và {name}</option>
        </optgroup>;
      })}
    </select>
  </label>;
}
