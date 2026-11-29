import { useContext } from "react";
import type { Ref } from "react";
import type { QuestionHighlight } from "../certifications/domain";
import { getDisplayedQuestion, getOptionTranslation, getQuestionSourceLanguage, translatedQuestionField } from "./question-language";
import { QuestionLanguageContext } from "./question-language-select";
import { answerOptions, correctOptions } from "./saa-data";
import type { PracticeQuestion, QuizAnswers } from "./saa-data";

export function QuestionExplanation({ question }: { question: PracticeQuestion }) {
  const { language, translatedOptions } = getDisplayedQuestion(question, useContext(QuestionLanguageContext));
  const correctIds = new Set(correctOptions(question));
  const translations = question.options.flatMap(({ id, translationVi }, index) =>
    translationVi && correctIds.has(id) ? [{ id, letter: String.fromCharCode(65 + index), text: translationVi }] : []);

  return <div className="space-y-3 text-sm leading-6 text-ink">
    {language === "vi" && translations.length > 0 && !translatedOptions && <div className="rounded-lg border border-success-line bg-success-soft p-3" lang="vi">
      <p className="font-semibold">Bản dịch đáp án đúng</p>
      <ul className="mt-1 space-y-1">{translations.map(({ id, letter, text }) => (
        <li key={id}><strong className="mr-2">{letter}.</strong><span>{text}</span></li>
      ))}</ul>
    </div>}
    {question.explanation && <div>
      {translations.length > 0 && <p className="font-semibold">Vì sao đáp án đúng</p>}
      <p>{question.explanation}</p>
    </div>}
    {!!question.keywords?.length && <div>
      <p className="font-semibold">Từ khóa ôn tập</p>
      <ul className="mt-1 flex flex-wrap gap-2">{question.keywords.map((keyword) => (
        <li key={keyword} className="rounded-md bg-surface-muted px-2 py-0.5 text-xs leading-5 text-ink">{keyword}</li>
      ))}</ul>
    </div>}
    {!!question.explanationImages?.length && <ul className="hub-actions">
      {question.explanationImages.map((url, index) => <li key={url}>
        <a href={url} target="_blank" rel="noreferrer" className="text-accent-ink underline">Hình minh họa {index + 1}</a>
      </li>)}
    </ul>}
    {question.summary && <p><strong className="font-semibold">Tóm tắt</strong><br/>{question.summary}</p>}
    {question.options.some(({ explanation }) => explanation) && <div>
      <p className="font-semibold">Giải thích từng lựa chọn</p>
      <ol className="mt-1 space-y-2">
        {question.options.map(({ id, explanation }, index) => explanation && <li key={id}>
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
  const { language, translatedPrompt, showOriginal } = getDisplayedQuestion(question, useContext(QuestionLanguageContext));
  const translation = language && translatedPrompt ? { text: translatedPrompt, field: translatedQuestionField(language, "prompt"), language } : undefined;
  const primary = (!showOriginal && translation) || { text: question.prompt, field: "prompt", language: getQuestionSourceLanguage(question) };
  return <>
    <h3 ref={headingRef} tabIndex={headingRef ? -1 : undefined} className={className} lang={primary.language}>
      <MarkedQuestionText text={primary.text} field={primary.field} highlights={highlights}/>
    </h3>
    {showOriginal && translation && <p lang={translation.language} className="mt-2 whitespace-pre-line border-s-2 border-line ps-3 text-sm leading-6 text-muted">
      <MarkedQuestionText text={translation.text} field={translation.field} highlights={highlights}/>
    </p>}
  </>;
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
  const correct = correctOptions(question);
  const chosen = answerOptions(selected);
  const { language, translatedOptions, showOriginal } = getDisplayedQuestion(question, useContext(QuestionLanguageContext));
  const sourceLanguage = getQuestionSourceLanguage(question);
  return (
    <div className="mt-4 grid gap-2">
      {correct.length > 1 && <p className="text-sm font-semibold text-muted">Chọn {correct.length} đáp án</p>}
      {question.options.map((option, index) => {
        const text = language && translatedOptions ? getOptionTranslation(question, option, language) : undefined;
        const translation = language && text ? { text, field: translatedQuestionField(language, option.id), language } : undefined;
        const primary = (!showOriginal && translation) || { text: option.text, field: option.id, language: sourceLanguage };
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
              {showOriginal && translation && <span lang={translation.language} className="mt-1 block whitespace-pre-line text-muted">
                <MarkedQuestionText text={translation.text} field={translation.field} highlights={highlights}/>
              </span>}
              {revealAnswer && isCorrect && <span className="mt-1 block text-xs font-semibold text-success">Đáp án đúng</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
