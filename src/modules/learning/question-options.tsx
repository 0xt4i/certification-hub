import { useContext } from "react";
import type { Ref } from "react";
import type { QuestionHighlight } from "../certifications/domain";
import { bodyLanguage, getDisplayedQuestion, getOptionTranslation, getQuestionSourceLanguage, translatedQuestionField } from "./question-language";
import { useUiText, WebsiteLanguageContext } from "./website-language-context";
import { answerOptions, correctOptions } from "./saa-data";
import type { PracticeQuestion, QuizAnswers } from "./saa-data";

export function QuestionExplanation({ question }: { question: PracticeQuestion }) {
  const t = useUiText();
  const language = useContext(WebsiteLanguageContext);
  const { displayLanguage } = getDisplayedQuestion(question, language);
  const explanationLanguage = question.explanation && bodyLanguage(question.explanation) === language ? language : displayLanguage;
  const matches = (text?: string) => Boolean(text && bodyLanguage(text) === explanationLanguage);

  return <div className="space-y-3 text-sm leading-6 text-ink">
    {matches(question.explanation) && <div lang={explanationLanguage}>
      <p className="font-semibold">{t("Vì sao đáp án đúng")}</p>
      <p>{question.explanation}</p>
    </div>}
    {question.explanation && !matches(question.explanation) && <p>{t("Phần giải thích chưa có bản dịch cho phiên bản câu hỏi này.")}</p>}
    {!!question.keywords?.length && <div>
      <p className="font-semibold">{t("Từ khóa ôn tập")}</p>
      <ul className="mt-1 flex flex-wrap gap-2">{question.keywords.map((keyword) => (
        <li key={keyword} className="rounded-md bg-surface-muted px-2 py-0.5 text-xs leading-5 text-ink">{keyword}</li>
      ))}</ul>
    </div>}
    {!!question.explanationImages?.length && <ul className="hub-actions">
      {question.explanationImages.map((url, index) => <li key={url}>
        <a href={url} target="_blank" rel="noreferrer" className="text-accent-ink underline">{t("Hình minh họa")}{" "}{index + 1}</a>
      </li>)}
    </ul>}
    {matches(question.summary) && <p><strong className="font-semibold">{t("Tóm tắt")}</strong><br/>{question.summary}</p>}
    {question.options.some(({ explanation }) => matches(explanation)) && <div>
      <p className="font-semibold">{t("Giải thích từng lựa chọn")}</p>
      <ol className="mt-1 space-y-2">
        {question.options.map(({ id, explanation }, index) => matches(explanation) && <li key={id}>
          <strong className="mr-2 font-semibold">{String.fromCharCode(65 + index)}.</strong>{explanation}
        </li>)}
      </ol>
    </div>}
  </div>;
}

export function MarkedQuestionText({ text, field, highlights }: { text: string; field: string; highlights?: QuestionHighlight[] }) {
  const segments = [];
  let cursor = 0;
  const ranges = (highlights ?? []).filter((range) => range.field === field && range.end <= text.length)
    .sort((left, right) => left.start - right.start);
  for (const { start, end } of ranges) {
    if (end <= cursor) continue;
    const from = Math.max(cursor, start);
    if (cursor < from) segments.push(text.slice(cursor, from));
    segments.push(<mark className="rounded-sm bg-warning-soft text-warning" key={from}>{text.slice(from, end)}</mark>);
    cursor = end;
  }
  return <span data-question-field={field}>{segments}{text.slice(cursor)}</span>;
}

export function QuestionPrompt({ question, highlights, headingRef, className }: {
  question: PracticeQuestion;
  highlights?: QuestionHighlight[];
  headingRef?: Ref<HTMLHeadingElement>;
  className: string;
}) {
  const { language, translatedPrompt } = getDisplayedQuestion(question, useContext(WebsiteLanguageContext));
  const translation = language && translatedPrompt ? { text: translatedPrompt, field: translatedQuestionField(language, "prompt"), language } : undefined;
  const primary = translation ?? { text: question.prompt, field: "prompt", language: getQuestionSourceLanguage(question) };
  return <h3 ref={headingRef} tabIndex={headingRef ? -1 : undefined} className={className} lang={primary.language}>
      <MarkedQuestionText text={primary.text} field={primary.field} highlights={highlights}/>
    </h3>;
}

export function OptionList({
  question,
  selected,
  onSelect,
  revealAnswer,
  highlights,
}: {
  question: PracticeQuestion;
  selected?: QuizAnswers[string];
  onSelect: (optionId: string) => void;
  revealAnswer: boolean;
  highlights?: QuestionHighlight[];
}) {
  const t = useUiText();
  const correct = correctOptions(question);
  const chosen = answerOptions(selected);
  const { language } = getDisplayedQuestion(question, useContext(WebsiteLanguageContext));
  const sourceLanguage = getQuestionSourceLanguage(question);
  return (
    <div className="mt-4 grid gap-2">
      {correct.length > 1 && <p className="text-sm font-semibold text-muted">{t("Chọn")}{" "}{correct.length}{" "}{t("đáp án")}</p>}
      {question.options.map((option, index) => {
        const text = language ? getOptionTranslation(question, option, language) : undefined;
        const translation = language && text ? { text, field: translatedQuestionField(language, option.id), language } : undefined;
        const primary = translation ?? { text: option.text, field: option.id, language: sourceLanguage };
        const isCorrect = correct.includes(option.id);
        const isSelected = chosen.includes(option.id);
        const color = revealAnswer && isCorrect
          ? "border-success-line bg-success-soft"
          : revealAnswer && isSelected
            ? "border-danger-line bg-danger-soft"
            : isSelected
              ? "border-accent bg-accent-soft"
              : "border-line-strong hover:border-line-strong";

        return (
          <button
            key={option.id}
            type="button"
            disabled={revealAnswer || (correct.length > 1 && chosen.length >= correct.length && !isSelected)}
            aria-pressed={isSelected}
            onClick={(event) => {
              const selection = highlights && window.getSelection();
              if (selection && !selection.isCollapsed && selection.anchorNode && event.currentTarget.contains(selection.anchorNode)) return;
              onSelect(option.id);
            }}
            className={`flex w-full items-start gap-3 rounded-lg border px-3 py-3 text-left text-sm text-ink transition ${color} disabled:cursor-default`}
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-semibold uppercase text-ink">
              {String.fromCharCode(65 + index)}
            </span>
            <span className={highlights ? "select-text" : undefined}>
              <span lang={primary.language} className="whitespace-pre-line">
                <MarkedQuestionText text={primary.text} field={primary.field} highlights={highlights}/>
              </span>
              {revealAnswer && isCorrect && <span className="mt-1 block text-xs font-semibold text-success">{t("Đáp án đúng")}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
