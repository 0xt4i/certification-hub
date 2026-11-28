import type { QuestionHighlight } from "../certifications/domain";
import type { PracticeQuestion } from "./saa-data";

export function QuestionExplanation({ question }: { question: PracticeQuestion }) {
  return <div className="space-y-3 text-sm leading-6 text-ink">
    <p>{question.explanation}</p>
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

export function OptionList({
  question,
  selected,
  onSelect,
  revealAnswer,
  highlights,
}: {
  question: PracticeQuestion;
  selected?: string;
  onSelect: (optionId: string) => void;
  revealAnswer: boolean;
  highlights?: QuestionHighlight[];
}) {
  return (
    <div className="mt-4 grid gap-2">
      {question.options.map((option, index) => {
        const isCorrect = option.id === question.correctOptionId;
        const isSelected = selected === option.id;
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
            disabled={revealAnswer}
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
              <MarkedQuestionText text={option.text} field={option.id} highlights={highlights}/>
              {revealAnswer && isCorrect && <span className="mt-1 block text-xs font-semibold text-success">Đáp án đúng</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
