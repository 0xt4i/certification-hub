import { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/hub-ui";
import type { QuestionAnnotation, QuestionHighlight } from "../certifications/domain";
import { getDisplayedQuestion, getOptionTranslation, getQuestionField, getQuestionPrompt } from "./question-language";
import { useUiText, WebsiteLanguageContext } from "./website-language-context";
import { correctOptions, isAnswerCorrect, isQuestionAnswered } from "./saa-data";
import type { PracticeQuestion, QuizAnswers } from "./saa-data";
import { OptionList, QuestionExplanation, QuestionPrompt } from "./question-options";

const emptyAnnotation: QuestionAnnotation = { note: "", highlights: [] };
const textLimit = 2000;
type StudyTool = "translate" | "highlight" | "note";

type BrowserTranslator = {
  create(options: { sourceLanguage: string; targetLanguage: string; signal: AbortSignal }): Promise<{
    translate(text: string, options: { signal: AbortSignal }): Promise<string>;
    destroy(): void;
  }>;
};

function readSelection(reader: HTMLElement): QuestionHighlight | undefined {
  const selection = window.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) return;
  const range = selection.getRangeAt(0);
  const element = range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement;
  const field = element?.closest<HTMLElement>("[data-question-field]");
  if (!field || !reader.contains(field) || !field.contains(range.endContainer) || !range.toString().trim()) return;
  const prefix = document.createRange();
  prefix.selectNodeContents(field);
  prefix.setEnd(range.startContainer, range.startOffset);
  const start = prefix.toString().length;
  return { field: field.dataset.questionField!, start, end: start + range.toString().length };
}

function QuestionTools({ question, selection, annotation, tool, onToolChange, onSave }: {
  question: PracticeQuestion;
  selection?: QuestionHighlight;
  annotation: QuestionAnnotation;
  tool: StudyTool;
  onToolChange: (tool: StudyTool) => void;
  onSave: (value: QuestionAnnotation) => void;
}) {
  const t = useUiText();
  const targetLanguage = useContext(WebsiteLanguageContext);
  const sourceLanguage = targetLanguage === "vi" ? "en" : "vi";
  const [input, setInput] = useState("");
  const [translation, setTranslation] = useState<{ state: "loading" | "ready" | "fallback"; text: string; sourceLanguage: string }>();
  const [highlightMessage, setHighlightMessage] = useState("");
  const toolGroup = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  function selectedText(range: QuestionHighlight) {
    return getQuestionField(question, range.field).text?.slice(range.start, range.end) ?? "";
  }
  const selected = selection ? selectedText(selection).trim() : "";
  const selectedLanguage = selection ? getQuestionField(question, selection.field).language : sourceLanguage;
  const selectionMatchesTarget = selectedLanguage.split("-")[0] === targetLanguage;

  async function translate(value: string, source: string = sourceLanguage) {
    const text = value.trim().slice(0, textLimit);
    if (!text) return;
    setInput(text);
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const translator = (window as Window & { Translator?: BrowserTranslator }).Translator;
    if (!translator) {
      setTranslation({ state: "fallback", text, sourceLanguage: source });
      return;
    }
    setTranslation({ state: "loading", text, sourceLanguage: source });
    try {
      const engine = await translator.create({ sourceLanguage: source, targetLanguage, signal: controller.signal });
      try {
        const result = await engine.translate(text, { signal: controller.signal });
        if (!controller.signal.aborted) setTranslation({ state: "ready", text: result, sourceLanguage: source });
      } finally {
        engine.destroy();
      }
    } catch {
      if (!controller.signal.aborted) setTranslation({ state: "fallback", text, sourceLanguage: source });
    }
  }

  function saveHighlight() {
    if (!selection || !selected) return;
    if (annotation.highlights.some(({ field, start, end }) => field === selection.field && start === selection.start && end === selection.end)) {
      setHighlightMessage("Đoạn này đã được tô sáng.");
      return;
    }
    if (annotation.highlights.length >= 40) {
      setHighlightMessage("Mỗi câu lưu tối đa 40 đoạn tô sáng.");
      return;
    }
    onSave({ ...annotation, highlights: [...annotation.highlights, selection] });
    setHighlightMessage("Đã lưu đoạn tô sáng.");
  }

  return <section id="question-study-tools" tabIndex={-1} className="hub-panel question-tools" aria-label={t("Công cụ đọc câu hỏi")}>
    <div ref={toolGroup} role="group" aria-label={t("Chọn công cụ")} className="hub-actions question-tool-group">
      <Button aria-pressed={tool === "translate"} variant={tool === "translate" ? "primary" : "quiet"} onClick={() => onToolChange("translate")}>{t("Dịch")}</Button>
      <Button aria-pressed={tool === "highlight"} variant={tool === "highlight" ? "primary" : "quiet"} onClick={() => onToolChange("highlight")}>{t("Tô sáng")}</Button>
      <Button aria-pressed={tool === "note"} variant={tool === "note" ? "primary" : "quiet"} onClick={() => onToolChange("note")}>{t("Ghi chú")}</Button>
    </div>
    {tool === "translate" && <div className="question-tool-content">
      <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); void translate(input); }}>
        <label htmlFor="question-translate-input" className="block text-sm font-semibold">{t("Dịch Anh–Việt")}</label>
        <textarea id="question-translate-input" className="question-input" rows={3} maxLength={textLimit} value={input}
          placeholder={t("Nhập hoặc dán đoạn tiếng Anh")} onChange={(event) => {
            request.current?.abort();
            setInput(event.target.value);
            setTranslation(undefined);
          }}/>
        <Button type="submit" disabled={!input.trim() || translation?.state === "loading"}>{t("Dịch đoạn đã nhập")}</Button>
      </form>
      <Button className="mt-2" onClick={() => void translate(selected, selectedLanguage)} disabled={!selected || selectionMatchesTarget || translation?.state === "loading"}>{t("Dịch đoạn đang chọn")}</Button>
      {!selected && <p className="mt-2 text-xs text-muted">{t("Chọn một đoạn trong câu hỏi hoặc một lựa chọn để dịch.")}</p>}
      {selected && selectionMatchesTarget && <p className="mt-2 text-xs text-muted">{t("Đoạn đã chọn đang hiển thị bằng tiếng Việt.")}</p>}
      {translation && <div role="status" className="mt-3 space-y-2 text-sm leading-6">
        {translation.state === "loading" && <p>{t("Đang chuẩn bị bản dịch…")}</p>}
        {translation.state === "ready" && <p className="whitespace-pre-wrap">{translation.text}</p>}
        {translation.state === "fallback" && <>
          <p>{t("Trình duyệt này chưa dịch tại chỗ. Bạn có thể mở đoạn văn trong Google Dịch.")}</p>
          <a target="_blank" rel="noreferrer" className="font-semibold text-accent-ink underline"
            href={`https://translate.google.com/?sl=${encodeURIComponent(translation.sourceLanguage)}&tl=${targetLanguage}&text=${encodeURIComponent(translation.text)}&op=translate`}>{t("Mở Google Dịch")}</a>
        </>}
      </div>}
    </div>}
    {tool === "highlight" && <div className="question-tool-content">
      <p className="mb-3 text-sm text-muted">{selected || t("Chọn đoạn cần tô sáng trong câu hỏi hoặc một lựa chọn.")}</p>
      <Button onClick={saveHighlight} disabled={!selected}>{t("Tô sáng đoạn đã chọn")}</Button>
      <p role="status" className="mt-2 text-xs text-muted">{t(highlightMessage)}</p>
      <ul className="mt-2 space-y-2">
        {annotation.highlights.map((range, index) => <li key={`${range.field}:${range.start}:${range.end}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg bg-surface-muted px-3 py-2 text-sm leading-5">
          <span className="[overflow-wrap:anywhere]">{selectedText(range)}</span>
          <Button variant="quiet" className="whitespace-nowrap" aria-label={t("Xóa tô sáng đoạn {0}", index + 1)}
            onClick={() => onSave({ ...annotation, highlights: annotation.highlights.filter((item) => item !== range) })}>{t("Xóa")}</Button>
        </li>)}
      </ul>
      {annotation.highlights.length > 0 && <Button variant="quiet" className="mt-2" onClick={() => {
        onSave({ ...annotation, highlights: [] });
        setHighlightMessage("Đã xóa tất cả tô sáng của câu này.");
        toolGroup.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')?.focus({ preventScroll: true });
      }}>{t("Xóa tất cả tô sáng")}</Button>}
    </div>}
    {tool === "note" && <div className="question-tool-content">
      <label htmlFor="question-note-input" className="mb-2 block text-sm font-semibold">{t("Ghi chú cho câu này")}</label>
      <textarea id="question-note-input" className="question-input" rows={5} maxLength={4000} value={annotation.note}
        onChange={(event) => onSave({ ...annotation, note: event.target.value })}/>
      <p className="mt-1 text-xs text-muted">{t("Tự lưu trên thiết bị này.")}</p>
    </div>}
  </section>;
}

export function QuestionStudyReader({ questions, index, answers, revealedQuestionIds, onRevealChange, bookmarks, annotations, onMove, onChoose, onClear, onSave, relatedLearning }: {
  questions: PracticeQuestion[];
  index: number;
  answers: QuizAnswers;
  revealedQuestionIds: ReadonlySet<string>;
  onRevealChange: (id: string, visible: boolean) => void;
  bookmarks: { ids: string[]; onToggle: (id: string) => void };
  annotations: Record<string, QuestionAnnotation>;
  onMove: (index: number) => void;
  onChoose: (question: PracticeQuestion, optionId: string) => void;
  onClear: (questionId: string) => void;
  onSave: (id: string, annotation: QuestionAnnotation) => void;
  relatedLearning?: ReactNode;
}) {
  const question = questions[index];
  const heading = useRef<HTMLHeadingElement>(null);
  const requestedIndex = useRef<number | null>(null);
  const [tool, setTool] = useState<StudyTool>("translate");

  function focusQuestion() {
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest("article")?.scrollIntoView({ block: "start" });
  }

  useLayoutEffect(() => {
    if (requestedIndex.current !== index) return;
    requestedIndex.current = null;
    focusQuestion();
  }, [index]);

  function move(nextIndex: number) {
    if (nextIndex === index) {
      focusQuestion();
      return;
    }
    requestedIndex.current = nextIndex;
    onMove(nextIndex);
  }
  if (!question) return null;
  return <QuestionStudyCard key={question.id} {...{
    question, questions, index, selectedId: answers[question.id], answers, bookmarks, onChoose, onClear, heading, tool, onToolChange: setTool,
    reveal: revealedQuestionIds.has(question.id),
    onAnswerVisibilityChange: (visible: boolean) => onRevealChange(question.id, visible),
    revealedQuestionIds, relatedLearning,
    annotation: annotations[question.id] ?? emptyAnnotation, onSave: (annotation) => onSave(question.id, annotation), move,
  }}/>;
}

function QuestionStudyCard({ question, questions, index, selectedId, answers, bookmarks, annotation, onSave, onChoose, onClear, heading, move, tool, onToolChange, reveal, revealedQuestionIds, onAnswerVisibilityChange, relatedLearning }: {
  question: PracticeQuestion;
  questions: PracticeQuestion[];
  index: number;
  selectedId?: QuizAnswers[string];
  answers: QuizAnswers;
  bookmarks: { ids: string[]; onToggle: (id: string) => void };
  annotation: QuestionAnnotation;
  onSave: (annotation: QuestionAnnotation) => void;
  onChoose: (question: PracticeQuestion, optionId: string) => void;
  onClear: (questionId: string) => void;
  heading: React.RefObject<HTMLHeadingElement | null>;
  move: (index: number) => void;
  tool: StudyTool;
  onToolChange: (tool: StudyTool) => void;
  reveal: boolean;
  revealedQuestionIds: ReadonlySet<string>;
  onAnswerVisibilityChange: (visible: boolean) => void;
  relatedLearning?: ReactNode;
}) {
  const t = useUiText();
  const questionLanguage = useContext(WebsiteLanguageContext);
  const [selection, setSelection] = useState<{ range: QuestionHighlight; preference: string }>();
  const [clipboardMessage, setClipboardMessage] = useState("");
  const reader = useRef<HTMLElement>(null);
  const questionMap = useRef<HTMLDivElement>(null);
  const marked = new Set(bookmarks.ids);
  const answered = new Set(questions.filter((item) => isQuestionAnswered(item, answers[item.id])).map(({ id }) => id));
  const reviewed = new Map(questions.filter(({ id }) => revealedQuestionIds.has(id) && answered.has(id))
    .map((item) => [item.id, isAnswerCorrect(item, answers[item.id])] as const));
  const correct = [...reviewed.values()].filter(Boolean).length;
  useLayoutEffect(() => {
    const list = questionMap.current;
    const active = list?.querySelector('[aria-current="step"]');
    if (!list || !active) return;
    const listBox = list.getBoundingClientRect();
    const activeBox = active.getBoundingClientRect();
    if (activeBox.top < listBox.top) list.scrollTop += activeBox.top - listBox.top;
    else if (activeBox.bottom > listBox.bottom) list.scrollTop += activeBox.bottom - listBox.bottom;
  }, [index]);
  useEffect(() => {
    function capture() {
      const range = reader.current && readSelection(reader.current);
      if (range) setSelection({ range, preference: questionLanguage });
    }
    document.addEventListener("selectionchange", capture);
    return () => document.removeEventListener("selectionchange", capture);
  }, [questionLanguage]);

  async function copyQuestion() {
    const { language } = getDisplayedQuestion(question, questionLanguage);
    const options = question.options.map((option, index) => {
      const translation = language ? getOptionTranslation(question, option, language) : undefined;
      return `${String.fromCharCode(65 + index)}. ${translation ?? option.text}${correctOptions(question).includes(option.id) ? t(" (đáp án trong bộ luyện tập)") : ""}`;
    });
    try {
      await navigator.clipboard.writeText([
        t("Giải thích câu hỏi sau bằng tiếng Việt và nêu lý do loại từng lựa chọn."),
        getQuestionPrompt(question, questionLanguage),
        ...options,
      ].join("\n\n"));
      setClipboardMessage("Đã sao chép câu hỏi.");
    } catch {
      setClipboardMessage("Trình duyệt không cho phép sao chép tự động. Bạn có thể chọn văn bản và sao chép thủ công.");
    }
  }
  return <div className="question-study-layout">
    <article ref={reader} id={`hub-item-${question.id}`} tabIndex={-1} className="hub-panel question-study-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-accent-ink">{t("Câu")}{" "}{index + 1}/{questions.length} · {t(question.domain)}</p>
        <Button variant="quiet" aria-pressed={marked.has(question.id)} onClick={() => bookmarks.onToggle(question.id)}>
          {marked.has(question.id) ? t("Bỏ đánh dấu") : t("Đánh dấu câu")}
        </Button>
      </div>
      <a href="#question-study-tools" className="question-tool-jump mt-2 inline-block text-sm text-accent-ink underline">{t("Dịch, tô sáng và ghi chú")}</a>
      <QuestionPrompt question={question} highlights={annotation.highlights} headingRef={heading}
        className="mt-3 select-text whitespace-pre-line text-lg font-semibold leading-relaxed"/>
      <OptionList question={question} selected={selectedId} onSelect={(id) => onChoose(question, id)}
        revealAnswer={reveal} highlights={annotation.highlights}/>
      {reveal && selectedId && <p role="status" className="mt-3 text-sm font-semibold">
        {isAnswerCorrect(question, selectedId) ? t("Chính xác") : t("Chưa chính xác")}
      </p>}
      <div className="hub-actions mt-5">
        <Button disabled={index === 0} onClick={() => move(index - 1)}>{t("Câu trước")}</Button>
        <Button variant="secondary" aria-pressed={reveal} onClick={() => onAnswerVisibilityChange(!reveal)}>{reveal ? t("Ẩn đáp án") : t("Hiện đáp án")}</Button>
        <Button disabled={index + 1 === questions.length} onClick={() => move(index + 1)}>{t("Câu tiếp")}</Button>
        {selectedId && <Button variant="quiet" onClick={() => onClear(question.id)}>{t("Làm lại câu này")}</Button>}
      </div>
      {reveal && <details className="question-filters mt-4">
        <summary>{t("Giải thích")}</summary>
        {question.explanation ? <div className="mt-2"><QuestionExplanation question={question}/></div> : <>
          <p className="mt-2 leading-6">{t("Bộ câu hỏi gốc chỉ cung cấp đáp án đúng. Bạn có thể sao chép câu hỏi để tra cứu thêm.")}</p>
          <Button variant="quiet" className="mt-2" onClick={() => void copyQuestion()}>{t("Sao chép để hỏi AI")}</Button>
        </>}
        {clipboardMessage && <p role="status" className="mt-2">{t(clipboardMessage)}</p>}
      </details>}
      {relatedLearning}
    </article>
    <aside className="space-y-4">
      <QuestionTools key={questionLanguage} question={question} selection={selection?.preference === questionLanguage ? selection.range : undefined} annotation={annotation} onSave={onSave} tool={tool} onToolChange={onToolChange}/>
      <nav className="hub-panel question-tools" aria-label={t("Chuyển đến câu ôn tập")}>
        <h3 className="font-semibold">{t("Danh sách câu hỏi")}</h3>
        <p className="mt-1 text-sm text-muted">{answered.size}/{questions.length}{" "}{t("đã trả lời")}{reviewed.size > 0 && t(" · Đúng {0}/{1} câu đã xem", correct, reviewed.size)}</p>
        <div ref={questionMap} className="question-map mt-3">
          {questions.map(({ id }, position) => {
            const result = reviewed.get(id);
            const status = result === true ? ", đúng" : result === false ? ", sai" : answered.has(id) ? ", đã trả lời" : "";
            return <button type="button" key={id} aria-current={position === index ? "step" : undefined}
              aria-label={t("Câu {0}{1}{2}", position + 1, status, marked.has(id) ? ", đã đánh dấu" : "")}
              data-result={result === undefined ? undefined : result ? "correct" : "incorrect"}
              data-answered={answered.has(id)} onClick={() => move(position)}>{position + 1}{marked.has(id) && "★"}</button>;
          })}
        </div>
      </nav>
    </aside>
  </div>;
}
