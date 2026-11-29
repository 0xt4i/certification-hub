import { useEffect, useMemo, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Certification, ExamResult, LearningMaterial, QuestionAnnotation } from "../certifications/domain";
import { getLearningDocumentUrl } from "./content-registry";
import { QuestionConnections, ReturnToQuestion } from "./connection-actions";
import type { LearningConnections } from "./learning-connections";
import type { LabContentInput } from "./content-customizations";
import { LabContentEditor } from "./lab-content-editor";
import { LearningMarkdown } from "./learning-markdown";
import { LabMaterials } from "../materials/lab-materials";
import type { NewMaterialInput } from "../materials/material-form";
import { groupLabsByModule, isAnswerCorrect, isQuestionAnswered, scoreQuestions, toggleQuestionAnswer } from "./saa-data";
import type { LearningLab, PracticeQuestion, QuizAnswers } from "./saa-data";
import type { NavigationTarget, PracticeScope, QuestionLocation } from "./workspace-navigation";
import { foldSearchText } from "./workspace-navigation";
import { randomizeQuestions } from "./quiz-session";
import { Button } from "@/components/hub-ui";
import { OptionList, QuestionExplanation, QuestionPrompt } from "./question-options";
import { QuestionStudyReader } from "./question-study-reader";

export function LabsView({ certificationId, labs, connections, materials, completedLabIds, targetLabId, returnToQuestion, restorableLabIds, toggleLab, onNavigate, onUpload, onLink, onSaveLab, onResetLab }: {
  certificationId: string;
  labs: LearningLab[];
  connections: LearningConnections;
  materials: LearningMaterial[];
  completedLabIds: string[];
  targetLabId?: string;
  returnToQuestion?: QuestionLocation;
  restorableLabIds: Set<string>;
  toggleLab: (id: string) => void;
  onNavigate: (target: NavigationTarget) => void;
  onUpload: (input: NewMaterialInput, labId: string) => Promise<void>;
  onLink: (id: string, labId?: string, previousLabId?: string) => Promise<void>;
  onSaveLab: (id: string, value: LabContentInput) => Promise<void>;
  onResetLab: (id: string) => Promise<void>;
}) {
  const labGroups = useMemo(() => groupLabsByModule(labs), [labs]);
  const availableMaterials = materials.filter(({ labId }) => !labId);
  const [editingLab, setEditingLab] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  function openEditor(id: string) {
    setMessage("");
    setEditingLab(id);
  }

  async function saveLab(id: string, data: LabContentInput) {
    await onSaveLab(id, data);
    setEditingLab(null);
    setMessage("Đã lưu lab.");
  }

  return (
  <div className="space-y-5">
    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
      <div>
        <h2 className="text-xl font-bold">Bài thực hành theo module</h2>
        <p className="mt-1 text-sm text-muted">Bài lab và tiến độ được phân tách theo từng chứng chỉ.</p>
      </div>
      <div className="hub-actions">
        <span className="text-sm text-muted">{completedLabIds.length}/{labs.length} hoàn thành</span>
        <Button icon="plus" variant="primary" disabled={editingLab !== null} onClick={() => openEditor("new")}>Thêm lab</Button>
      </div>
    </div>
    {message && <p role="status" className="text-sm text-success">{message}</p>}
    {editingLab === "new" && <LabContentEditor onCancel={() => setEditingLab(null)} onSave={(data) => saveLab(crypto.randomUUID(), data)}/>}
    {labGroups.length > 0 ? labGroups.map((group) => (
      <section key={`${group.trackId}:${group.moduleCode}`} className="space-y-3">
        <div className="flex flex-col justify-between gap-2 rounded-xl border border-line bg-surface px-4 py-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-accent-ink">{group.trackName}</p>
            <h3 className="mt-1 font-semibold">{group.moduleCode} · {group.moduleName}</h3>
          </div>
          <span className="text-xs text-dim">{group.labs.length} lab{group.labs.length === 1 ? "" : "s"}</span>
        </div>
        <div className="space-y-4">
          {group.labs.map((lab) => {
            const done = completedLabIds.includes(lab.id);
            const practiceCount = connections.questionsByLab.get(lab.id)?.length ?? 0;
            const relatedLessons = connections.lessonsByLab.get(lab.id) ?? [];
            const hasConnections = practiceCount > 0 || relatedLessons.length > 0;
            return (
              <article key={lab.id} id={`hub-item-${lab.id}`} tabIndex={-1} className="rounded-xl border border-line bg-surface p-5 md:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-semibold">{lab.title}</h3>
                <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] text-ink">{lab.difficulty}</span>
                {lab.sourceType === "community-reference" && <span className="rounded-full bg-info-soft px-2.5 py-1 text-[11px] text-info">Tham khảo lab cộng đồng · bản tóm lược</span>}
                {done && <span className="rounded-full bg-success-soft px-2.5 py-1 text-[11px] text-success">Đã hoàn thành</span>}
              </div>
              <p className="mt-2 text-sm text-accent-ink">{[lab.domain, lab.duration].filter(Boolean).join(" · ")}</p>
              <p className="mt-2 text-xs text-muted">
                Track: <span className="text-ink">{lab.trackName}</span>
                {" · "}Module: <span className="text-ink">{lab.moduleCode} · {lab.moduleName}</span>
              </p>
              {(lab.services.length > 0 || lab.region) && <p className="mt-1 text-xs leading-5 text-dim">
                {[lab.services.length ? `Dịch vụ hoặc công cụ: ${lab.services.join(", ")}` : "", lab.region ? `Khu vực gợi ý: ${lab.region}` : ""].filter(Boolean).join(" · ")}
              </p>}
              <p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-6 text-ink">{lab.objective}</p>
              {returnToQuestion && targetLabId === lab.id && <div className="mt-2"><ReturnToQuestion target={returnToQuestion} onNavigate={onNavigate}/></div>}
            </div>
            <div className="hub-actions h-fit shrink-0">
              <Button disabled={editingLab !== null} aria-expanded={editingLab === lab.id} onClick={() => openEditor(lab.id)}>Sửa lab</Button>
              <button
              type="button"
              aria-pressed={done}
                    onClick={() => toggleLab(lab.id)}
              className={`h-fit shrink-0 rounded-lg px-4 py-2 text-sm font-medium ${done ? "border border-line-strong text-ink hover:border-danger-line hover:text-danger" : "bg-action text-white hover:bg-action-hover"}`}
            >
              {done ? "Bỏ đánh dấu hoàn thành" : "Đánh dấu hoàn thành"}
              </button>
            </div>
          </div>
          {editingLab === lab.id && <LabContentEditor lab={lab} onCancel={() => setEditingLab(null)} onSave={(data) => saveLab(lab.id, data)}
            onReset={restorableLabIds.has(lab.id) ? async () => {
              await onResetLab(lab.id);
              setEditingLab(null);
              setMessage("Đã khôi phục lab.");
            } : undefined}/>}
          {lab.costNote && <p className="mt-4 rounded-lg border border-warning-line bg-warning-soft px-3 py-2 text-xs leading-5 text-warning">Lưu ý chi phí: {lab.costNote}</p>}
          <div className={`mt-5 grid gap-5 ${hasConnections ? "lg:grid-cols-[1fr_0.9fr]" : ""}`}>
            <div className="min-w-0 rounded-lg border border-line bg-surface-muted p-4">
              {lab.scenario && <>
                <p className="text-xs font-semibold uppercase tracking-wide text-dim">Tình huống</p>
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink">{lab.scenario}</p>
              </>}
              {lab.steps.length > 0 && <ol className="mt-4 space-y-3">
                {lab.steps.map((step, index) => (
                  <li key={index} className="flex gap-3 text-sm leading-5 text-ink">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-muted text-xs text-muted">{index + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>}
              {lab.markdown?.trim() && <LearningMarkdown markdown={lab.markdown} documentUrl={getLearningDocumentUrl(certificationId, "labs", lab.id)} onNavigate={onNavigate}/>}
            </div>
            {hasConnections && <div className="space-y-3 rounded-lg border border-line bg-accent-soft p-4">
              {relatedLessons.length > 0 && <details className="question-filters">
                <summary>Lý thuyết liên quan · {relatedLessons.length} bài</summary>
                <ul className="mt-2 space-y-1">{relatedLessons.map((lesson) => (
                  <li key={lesson.id}><Button variant="quiet" onClick={() => onNavigate({ section: "theory", itemId: lesson.id })}>{lesson.title}</Button></li>
                ))}</ul>
              </details>}
              {practiceCount > 0 && <Button variant="primary" icon="practice" onClick={() => onNavigate({ section: "practice", practiceScope: { kind: "lab", id: lab.id } })}>
                Luyện {practiceCount} câu theo lab
              </Button>}
            </div>}
          </div>
          <LabMaterials title={lab.title} materials={materials.filter(({ labId }) => labId === lab.id)} availableMaterials={availableMaterials}
            onUpload={(input) => onUpload(input, lab.id)}
            onAttach={(id) => onLink(id, lab.id)}
            onDetach={(id) => onLink(id, undefined, lab.id)}/>
              </article>
            );
          })}
        </div>
      </section>
    )) : editingLab !== "new" && (
      <article className="rounded-xl border border-dashed border-line-strong p-8 text-center">
        <h3 className="font-semibold">Chưa có lab cho chứng chỉ này</h3>
        <p className="mt-2 text-sm text-dim">Bấm Thêm lab để viết tình huống và các bước thực hành.</p>
      </article>
    )}
  </div>
  );
}

const studyPageSize = 10;

export function PracticeView({ labs, questions, connections, scope, practiceAnswers, questionModuleFilter, setQuestionModuleFilter, setPracticeAnswers, bookmarks, questionAnnotations, saveQuestionAnnotation, onClearHighlights, targetQuestionId, openQuestionReader, onNavigate }: {
  labs: LearningLab[];
  questions: PracticeQuestion[];
  connections: LearningConnections;
  scope?: { selection: PracticeScope; title: string; returnTarget: NavigationTarget };
  practiceAnswers: QuizAnswers;
  questionModuleFilter: string;
  setQuestionModuleFilter: (value: string) => void;
  setPracticeAnswers: Dispatch<SetStateAction<QuizAnswers>>;
  bookmarks?: { ids: string[]; onToggle: (id: string) => void };
  questionAnnotations: Record<string, QuestionAnnotation>;
  saveQuestionAnnotation: (id: string, annotation: QuestionAnnotation) => void;
  onClearHighlights: () => void;
  targetQuestionId?: string;
  openQuestionReader?: boolean;
  onNavigate: (target: NavigationTarget) => void;
}) {
  const [markedOnly, setMarkedOnly] = useState(false);
  const [shuffledQuestions, setShuffledQuestions] = useState<PracticeQuestion[]>();
  const [reviewAnswers, setReviewAnswers] = useState<QuizAnswers>();
  const [singleQuestion, setSingleQuestion] = useState(Boolean(scope || openQuestionReader));
  const [clearedHighlights, setClearedHighlights] = useState(false);
  const hasHighlights = Object.values(questionAnnotations).some(({ highlights }) => highlights.length > 0);
  const [currentQuestion, setCurrentQuestion] = useState(() => Math.max(0, questions.findIndex(({ id }) => id === targetQuestionId)));
  const [readerSession, setReaderSession] = useState(0);
  const [revealedQuestionIds, setRevealedQuestionIds] = useState(() => new Set<string>());
  const [topic, setTopic] = useState("");
  const [collection, setCollection] = useState("");
  const [query, setQuery] = useState("");
  const [randomStudySize, setRandomStudySize] = useState(scope ? 10 : 53);
  const [pageIndex, setPageIndex] = useState(() => Math.max(0, Math.floor(
    questions.findIndex(({ id }) => id === targetQuestionId) / studyPageSize,
  )));
  const heading = useRef<HTMLHeadingElement>(null);
  const markedIds = new Set(bookmarks?.ids);
  const markedQuestions = bookmarks ? questions.filter(({ id }) => markedIds.has(id)) : [];
  const studyQuestions = markedOnly ? markedQuestions : questions;
  const topics = [...new Set(questions.map(({ domain }) => domain))];
  const collections = [...new Set(questions.flatMap((question) => question.collection ? [question.collection] : []))];
  const normalizedQuery = foldSearchText(query.trim());
  function matches(question: PracticeQuestion) {
    return (!topic || topic === question.domain) && (!collection || collection === question.collection) && (!normalizedQuery ||
      [question.id, question.domain, ...(question.keywords ?? []), question.prompt, question.promptVi,
        ...question.options.flatMap(({ text, translationVi }) => [text, translationVi]),
        ...Object.values(question.translations ?? {}).flatMap(({ prompt, options }) => [prompt, ...Object.values(options)])]
        .some((text) => text && foldSearchText(text).includes(normalizedQuery)));
  }
  const filteredQuestions = bookmarks ? studyQuestions.filter(matches) : studyQuestions;
  const sampleSize = Math.min(randomStudySize, filteredQuestions.length);
  const questionModuleOptions = Array.from(new Map(labs.map((lab) => [
    lab.moduleCode,
    { code: lab.moduleCode, label: `${lab.trackName} · ${lab.moduleCode} ${lab.moduleName}` },
  ])).values());
  const activeQuestions = bookmarks
    ? (shuffledQuestions ?? filteredQuestions).filter((question) => (!markedOnly || markedIds.has(question.id)) && matches(question))
    : questionModuleFilter === "all" ? questions : questions.filter((question) =>
      connections.byQuestion.get(question.id)?.labs.some((lab) => lab.moduleCode === questionModuleFilter));
  const pageCount = Math.ceil(activeQuestions.length / studyPageSize);
  const page = Math.min(pageIndex, Math.max(0, pageCount - 1));
  const start = bookmarks ? page * studyPageSize : 0;
  const visibleQuestions = bookmarks ? activeQuestions.slice(start, start + studyPageSize) : activeQuestions;
  const readerIndex = Math.min(currentQuestion, Math.max(0, activeQuestions.length - 1));
  const readerQuestion = activeQuestions[readerIndex];
  const answers = reviewAnswers ?? practiceAnswers;

  function renderQuestionConnections(question: PracticeQuestion) {
    return <QuestionConnections related={connections.byQuestion.get(question.id)}
      from={{ section: "practice", itemId: question.id, practiceScope: scope?.selection }} onNavigate={onNavigate}/>;
  }

  function changeScope(onlyMarked: boolean) {
    setMarkedOnly(onlyMarked);
    setShuffledQuestions(undefined);
    setReviewAnswers(onlyMarked ? {} : undefined);
    setPageIndex(0);
    setCurrentQuestion(0);
    setReaderSession((session) => session + 1);
    setRevealedQuestionIds(new Set());
    setTopic("");
    setCollection("");
    setQuery("");
  }

  function shuffleStudy(limit?: number) {
    setShuffledQuestions(randomizeQuestions(filteredQuestions, { limit }));
    setReviewAnswers({});
    setPageIndex(0);
    setCurrentQuestion(0);
    setReaderSession((session) => session + 1);
    setRevealedQuestionIds(new Set());
    heading.current?.focus();
  }

  function resetStudyPosition() {
    setPageIndex(0);
    setCurrentQuestion(0);
  }

  function turnStudyPage(next: number) {
    setPageIndex(next);
    heading.current?.focus();
  }

  function choosePracticeAnswer(question: PracticeQuestion, optionId: string) {
    if (reviewAnswers) {
      const next = toggleQuestionAnswer(reviewAnswers, question, optionId);
      setReviewAnswers(next);
      setPracticeAnswers((current) => {
        const saved = { ...current };
        if (next[question.id]) saved[question.id] = next[question.id];
        else delete saved[question.id];
        return saved;
      });
    } else setPracticeAnswers((current) => toggleQuestionAnswer(current, question, optionId));
  }

  function setPracticeReveal(questionId: string, reveal: boolean) {
    setRevealedQuestionIds((current) => {
      if (current.has(questionId) === reveal) return current;
      const next = new Set(current);
      if (reveal) next.add(questionId);
      else next.delete(questionId);
      return next;
    });
  }

  function clearPracticeAnswer(questionId: string) {
    const update = (current: QuizAnswers) => {
      const next = { ...current };
      delete next[questionId];
      return next;
    };
    if (reviewAnswers) setReviewAnswers(update(reviewAnswers));
    else setPracticeAnswers(update);
    setPracticeReveal(questionId, false);
  }

  const studyPagination = bookmarks && !singleQuestion && pageCount > 1 && (
    <nav aria-label="Trang câu hỏi" className="hub-actions">
      <Button disabled={page === 0} onClick={() => turnStudyPage(page - 1)}>Trang trước</Button>
      <span className="text-sm text-muted">Trang {page + 1}/{pageCount}</span>
      <Button disabled={page + 1 === pageCount} onClick={() => turnStudyPage(page + 1)}>Trang sau</Button>
    </nav>
  );
  return (
  <div className={bookmarks && singleQuestion ? "question-study-workspace" : "hub-reading-column"}>
    <div className="mb-5">
      <h2 ref={heading} tabIndex={-1} className="text-xl font-bold">Ngân hàng câu hỏi</h2>
      {hasHighlights && <Button className="mt-3" onClick={() => {
        if (!window.confirm("Xóa các đoạn tô sáng của tất cả câu hỏi trong chứng chỉ đang mở?")) return;
        heading.current?.focus({ preventScroll: true });
        onClearHighlights();
        setClearedHighlights(true);
      }}>Xóa tô sáng cho tất cả câu</Button>}
      {clearedHighlights && !hasHighlights && <p role="status" className="mt-2 text-sm text-muted">Đã xóa tô sáng của tất cả câu trong chứng chỉ này.</p>}
      {scope && <section className="hub-panel mt-3 space-y-2" aria-label="Phạm vi luyện tập">
        <h3 className="font-semibold">{scope.title}</h3>
        <p className="text-sm text-muted">{questions.filter((question) => isQuestionAnswered(question, practiceAnswers[question.id])).length}/{questions.length} câu đã trả lời</p>
        <div className="hub-actions">
          <Button onClick={() => onNavigate(scope.returnTarget)}>Quay lại nội dung</Button>
          <Button variant="quiet" onClick={() => onNavigate({ section: "practice" })}>Xem toàn bộ ngân hàng</Button>
        </div>
      </section>}
      {bookmarks ? <>
        <div className="hub-actions mt-4" role="group" aria-label="Danh sách ôn tập">
          <Button variant={markedOnly ? "secondary" : "primary"} aria-pressed={!markedOnly} onClick={() => changeScope(false)}>Tất cả câu ({questions.length})</Button>
          <Button variant={markedOnly ? "primary" : "secondary"} aria-pressed={markedOnly} onClick={() => changeScope(true)}>Đã đánh dấu ({markedQuestions.length})</Button>
        </div>
        <div className="hub-actions mt-3">
          <Button onClick={() => shuffleStudy()} disabled={!filteredQuestions.length}>Trộn câu và đáp án</Button>
          {!markedOnly && <Button onClick={() => shuffleStudy(sampleSize)} disabled={!sampleSize}>
            {sampleSize ? `Ôn ${sampleSize} câu ngẫu nhiên` : "Ôn câu ngẫu nhiên"}
          </Button>}
          {shuffledQuestions && <Button variant="quiet" onClick={() => changeScope(markedOnly)}>Về thứ tự gốc</Button>}
          <span role="status" className="text-sm text-muted">{activeQuestions.length} câu{shuffledQuestions ? " · Đã trộn" : ""}</span>
        </div>
        <div className="hub-actions mt-3">
          <Button variant={singleQuestion ? "primary" : "secondary"} aria-pressed={singleQuestion} onClick={() => {
            if (singleQuestion) setPageIndex(Math.floor(readerIndex / studyPageSize));
            else setCurrentQuestion(start);
            setSingleQuestion(!singleQuestion);
          }}>{singleQuestion ? "Về danh sách" : "Đọc từng câu"}</Button>
          <Button variant="quiet" disabled={!activeQuestions.length} onClick={() => {
            setReviewAnswers({});
            resetStudyPosition();
            setReaderSession((session) => session + 1);
            setRevealedQuestionIds(new Set());
            heading.current?.focus();
          }}>Làm mới buổi học</Button>
        </div>
        <details className="question-filters mt-3">
          <summary>Bộ lọc và tìm kiếm{(topic || collection || query.trim()) && " · Đang lọc"}</summary>
          <div className="question-filter-fields">
            <div><label htmlFor="practice-topic">Chủ đề</label><select id="practice-topic" className="question-input" value={topic} onChange={(event) => {
              setTopic(event.target.value);
              setShuffledQuestions(undefined);
              resetStudyPosition();
            }}>
              <option value="">Tất cả chủ đề</option>
              {topics.map((item) => <option key={item}>{item}</option>)}
            </select></div>
            {collections.length > 0 && <div><label htmlFor="practice-collection">Bộ câu hỏi</label>
              <select id="practice-collection" className="question-input" value={collection} onChange={(event) => {
                setCollection(event.target.value);
                setShuffledQuestions(undefined);
                resetStudyPosition();
              }}>
                <option value="">Tất cả bộ câu hỏi</option>
                {collections.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>}
            <div><label htmlFor="practice-search">Tìm câu hỏi</label><input id="practice-search" type="search" className="question-input" value={query} placeholder="Ví dụ: MCP, prompt, API"
              onChange={(event) => {
                setQuery(event.target.value);
                setShuffledQuestions(undefined);
                resetStudyPosition();
              }}/></div>
            {!markedOnly && <div><label htmlFor="practice-sample-size">Số câu ôn ngẫu nhiên</label> <span aria-hidden="true" className="font-semibold text-ink">{sampleSize}</span>
              <input id="practice-sample-size" type="range" className="mt-2 block w-full accent-accent" min={1} max={Math.max(1, filteredQuestions.length)}
                value={sampleSize || 1} disabled={filteredQuestions.length < 2}
                onChange={(event) => setRandomStudySize(event.target.valueAsNumber)}/>
            </div>}
          </div>
        </details>
        <div className="mt-3">{studyPagination}</div>
      </> : <>
        <p className="mt-1 text-sm text-muted">Câu hỏi được nhóm theo module và hiển thị lab nguồn khi có liên kết.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="flex min-w-0 max-w-full flex-wrap items-center gap-2 text-xs text-muted">
          <span>Lọc theo module</span>
          <select id="practice-module-filter" value={questionModuleFilter} onChange={(event) => setQuestionModuleFilter(event.target.value)} className="w-full min-w-0 max-w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink sm:w-auto">
            <option value="all">Tất cả module</option>
            {questionModuleOptions.map((module) => <option key={module.code} value={module.code}>{module.label}</option>)}
          </select>
        </label>
        <span className="text-xs text-dim">{visibleQuestions.length} / {questions.length} câu</span>
        </div>
      </>}
    </div>
    {bookmarks && singleQuestion && readerQuestion ? (
      <QuestionStudyReader key={readerSession} questions={activeQuestions} index={readerIndex}
        answers={answers} revealedQuestionIds={revealedQuestionIds} onRevealChange={setPracticeReveal}
        bookmarks={bookmarks} annotations={questionAnnotations} onMove={setCurrentQuestion}
        relatedLearning={revealedQuestionIds.has(readerQuestion.id) && renderQuestionConnections(readerQuestion)}
        onChoose={choosePracticeAnswer} onClear={clearPracticeAnswer} onSave={saveQuestionAnnotation}/>
    ) : visibleQuestions.length > 0 ? visibleQuestions.map((question, index) => {
      const selected = answers[question.id];
      const correct = isAnswerCorrect(question, selected);
      const reveal = bookmarks ? revealedQuestionIds.has(question.id) : Boolean(selected);
      const highlights = questionAnnotations[question.id]?.highlights;
      return (
        <article key={question.id} id={`hub-item-${question.id}`} tabIndex={-1} className="mb-4 rounded-xl border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-accent-ink">{question.domain}</span>
            <span className="text-xs text-dim">Câu {start + index + 1} / {activeQuestions.length}</span>
            {bookmarks && <Button
              variant="quiet"
              aria-pressed={markedIds.has(question.id)}
              onClick={() => {
                if (markedOnly) heading.current?.focus();
                bookmarks.onToggle(question.id);
              }}
            >{markedIds.has(question.id) ? "Bỏ đánh dấu" : "Đánh dấu câu"}</Button>}
          </div>
          <QuestionPrompt question={question} highlights={highlights} className="mt-3 whitespace-pre-line text-base font-medium leading-7"/>
          <OptionList
            question={question}
            selected={selected}
            onSelect={(optionId) => choosePracticeAnswer(question, optionId)}
            revealAnswer={reveal}
            highlights={highlights}
          />
          {bookmarks && <Button variant="secondary" className="mt-3" aria-pressed={reveal}
            onClick={() => setPracticeReveal(question.id, !reveal)}>{reveal ? "Ẩn đáp án" : "Hiện đáp án"}</Button>}
          {selected && reveal && (
            <div role="status" className={`mt-4 rounded-lg p-3 text-sm leading-6 ${correct ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
              <p className="font-semibold">{correct ? "Chính xác" : "Chưa chính xác"}</p>
              {!bookmarks && question.explanation && <p className="mt-1 text-ink">{question.explanation}</p>}
              <button
                type="button"
                onClick={() => clearPracticeAnswer(question.id)}
                className="mt-2 text-xs font-medium text-accent-ink hover:text-accent-ink"
              >
                Làm lại câu này
              </button>
            </div>
          )}
          {bookmarks && reveal && question.explanation && <div className="mt-4"><QuestionExplanation question={question}/></div>}
          {reveal && renderQuestionConnections(question)}
        </article>
      );
    }) : bookmarks && (topic || collection || query.trim()) ? (
      <article className="rounded-xl border border-dashed border-line-strong p-8 text-center">
        <h3 className="font-semibold">Không tìm thấy câu phù hợp</h3>
        <Button className="mt-4" onClick={() => { setTopic(""); setCollection(""); setQuery(""); resetStudyPosition(); heading.current?.focus(); }}>Xóa bộ lọc</Button>
      </article>
    ) : markedOnly ? (
      <article className="rounded-xl border border-dashed border-line-strong p-8 text-center">
        <h3 className="font-semibold">Chưa có câu đánh dấu</h3>
        <p className="mt-2 text-sm text-dim">Chọn « Đánh dấu câu » trong danh sách tất cả câu để thêm vào đây.</p>
        <Button className="mt-4" onClick={() => { changeScope(false); heading.current?.focus(); }}>Xem tất cả câu</Button>
      </article>
    ) : (
      <article className="rounded-xl border border-dashed border-line-strong p-8 text-center">
        <h3 className="font-semibold">Chưa có câu hỏi luyện tập</h3>
        <p className="mt-2 text-sm text-dim">Ngân hàng câu hỏi của chứng chỉ này chưa được tạo. Bạn có thể bắt đầu bằng cách xây khung lý thuyết và thêm tài liệu.</p>
        <button type="button" onClick={() => onNavigate({ section: "theory" })} className="mt-4 text-sm font-medium text-accent-ink">Mở khung lý thuyết →</button>
      </article>
    )}
    {studyPagination}
  </div>
  );
}

export function ExamView({ activeCertification, connections, durationSeconds, shuffleOptions, examQuestionCount, examSizes, examHistory, examStartedAt, examSubmitted, examQuestions, examAnswers, setExamAnswers, markedForReview, setMarkedForReview, startExam, submitExam, resetExam, openExamReview, questionAnnotations, onNavigate }: {
  activeCertification: Certification;
  connections: LearningConnections;
  durationSeconds: number | null;
  shuffleOptions?: boolean;
  examQuestionCount: number;
  examSizes?: readonly number[];
  examHistory: ExamResult[];
  examStartedAt: number | null;
  examSubmitted: boolean;
  examQuestions: PracticeQuestion[];
  examAnswers: QuizAnswers;
  setExamAnswers: Dispatch<SetStateAction<QuizAnswers>>;
  markedForReview: string[];
  setMarkedForReview: Dispatch<SetStateAction<string[]>>;
  startExam: (size: number) => void;
  submitExam: () => void;
  resetExam: () => void;
  openExamReview: (result: ExamResult) => void;
  questionAnnotations: Record<string, QuestionAnnotation>;
  onNavigate: (target: NavigationTarget) => void;
}) {
  const examHeading = useRef<HTMLHeadingElement>(null);
  const [selectedSize, setSelectedSize] = useState(examQuestionCount);
  useEffect(() => {
    if (examSubmitted) examHeading.current?.focus();
  }, [examSubmitted]);
  const examResult = examSubmitted ? scoreQuestions(examQuestions, examAnswers) : null;
  const answeredExamIds = new Set(examQuestions.filter((question) => isQuestionAnswered(question, examAnswers[question.id])).map(({ id }) => id));

  function toggleExamAnswer(question: PracticeQuestion, optionId: string) {
    setExamAnswers((current) => toggleQuestionAnswer(current, question, optionId, true));
  }
  return (
  <div className="hub-reading-column">
    {!examStartedAt ? (
      examQuestionCount === 0 ? (
        <article className="rounded-2xl border border-dashed border-line-strong p-8 text-center">
          <h2 className="text-xl font-semibold">Chưa có nội dung thi thử</h2>
          <p className="mt-2 text-sm leading-6 text-dim">Chỉ bắt đầu mô phỏng khi có câu hỏi được biên soạn cho {activeCertification.name}.</p>
          <button type="button" onClick={() => onNavigate({ section: "materials" })}
            className="mt-4 rounded-lg bg-action px-4 py-2 text-sm font-semibold text-white">Thêm tài liệu</button>
        </article>
      ) : (
        <article className="rounded-2xl border border-line bg-surface p-6 md:p-8">
          <p className="text-sm font-medium text-accent-ink">Bài thi mô phỏng</p>
          <h2 className="mt-2 text-2xl font-bold">Kiểm tra tổng hợp kiến thức</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            Bài thi chọn ngẫu nhiên câu hỏi thuộc {activeCertification.name}.{shuffleOptions && " Thứ tự lựa chọn cũng được trộn."} Sau khi nộp bài, bạn có thể xem điểm và đáp án đúng.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {examSizes ? <div className="rounded-lg border border-line bg-surface-muted p-4">
              <label htmlFor="exam-size" className="block text-xs text-dim">Số câu thi thử</label>
              <select id="exam-size" className="question-input mt-2" value={selectedSize} onChange={(event) => setSelectedSize(Number(event.target.value))}>
                {examSizes.map((size) => <option value={size} key={size}>{size} câu</option>)}
              </select>
            </div> : <ExamFact label="Số câu" value={`${examQuestionCount} câu ngẫu nhiên`} />}
            <ExamFact label="Thời gian" value={durationSeconds === null ? "Không giới hạn" : `${durationSeconds / 60} phút`} />
            <ExamFact label="Chấm điểm" value="Tỷ lệ câu đúng" />
          </div>
          <p className="mt-5 rounded-lg border border-warning-line bg-warning-soft p-3 text-xs leading-5 text-warning">
            Đây là mô phỏng với nội dung luyện tập, không phải đề thi thật, không xác nhận độ sẵn sàng và không đại diện cho kết quả chứng chỉ chính thức.
          </p>
          <button type="button" onClick={() => startExam(selectedSize)} className="mt-6 rounded-lg bg-action px-5 py-3 text-sm font-semibold text-white hover:bg-action-hover">
            Bắt đầu bài thi thử
          </button>
          {examHistory.length > 0 && (
            <div className="mt-8 border-t border-line pt-5">
              <h3 className="text-sm font-semibold">Lịch sử thi thử</h3>
              <ul className="mt-3 space-y-2">
                {examHistory.map((result) => (
                  <li key={result.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-surface-muted px-3 py-2 text-sm">
                    <time className="grow text-dim" dateTime={result.completedAt}>{new Date(result.completedAt).toLocaleString()}</time>
                    <span className="font-semibold">{result.correct}/{result.total} · {result.percentage}%</span>
                    {result.review && <Button variant="quiet" onClick={() => openExamReview(result)}>Xem lại đề</Button>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>
      )
    ) : (
      <>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
          <div>
            <h2 ref={examHeading} tabIndex={-1} className="font-semibold">{examSubmitted ? "Kết quả bài thi mô phỏng" : "Bài thi mô phỏng đang diễn ra"}</h2>
            <p className="mt-1 text-xs text-dim">{examQuestions.length} câu hỏi · bộ nội dung luyện tập minh họa</p>
          </div>
          {!examSubmitted && durationSeconds !== null && <ExamCountdown startedAt={examStartedAt} duration={durationSeconds}/>}
          {examSubmitted && examResult && (
            <div role="status" className="rounded-lg bg-accent-soft px-4 py-2 text-lg font-bold text-accent-ink">
              {examResult.correct}/{examResult.total} đúng · {examResult.percentage}%
            </div>
          )}
        </div>
        {shuffleOptions && <nav aria-label="Chuyển đến câu thi" className="mb-5 flex flex-wrap gap-1.5 rounded-xl border border-line bg-surface p-3">
          {examQuestions.map((question, index) => <a key={question.id} href={`#exam-${question.id}`}
            aria-label={`Câu ${index + 1}, ${answeredExamIds.has(question.id) ? "đã trả lời" : "chưa trả lời"}${markedForReview.includes(question.id) ? ", cần xem lại" : ""}`}
            className={`grid min-h-9 min-w-9 place-items-center rounded-md border px-1 text-sm ${answeredExamIds.has(question.id) ? "border-accent bg-accent-soft text-accent-ink" : "border-line text-muted"}`}>
            {index + 1}{markedForReview.includes(question.id) && "★"}
          </a>)}
        </nav>}
        {examQuestions.map((question, index) => {
          const selected = examAnswers[question.id];
          const annotation = examSubmitted ? questionAnnotations[question.id] : undefined;
          return (
            <article key={question.id} id={`exam-${question.id}`} tabIndex={-1} className="mb-4 scroll-mt-24 rounded-xl border border-line bg-surface p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-dim">Câu {index + 1} · {question.domain}</span>
                {!examSubmitted && (
                  <button
                    type="button"
                    aria-pressed={markedForReview.includes(question.id)}
                  onClick={() => setMarkedForReview((current) => current.includes(question.id) ? current.filter((id) => id !== question.id) : [...current, question.id])}
                    className={`text-xs ${markedForReview.includes(question.id) ? "text-warning" : "text-dim hover:text-warning"}`}
                  >
                    {markedForReview.includes(question.id) ? "★ Đánh dấu xem lại" : "☆ Đánh dấu xem lại"}
                  </button>
                )}
              </div>
              <QuestionPrompt question={question} highlights={annotation?.highlights} className="mt-3 whitespace-pre-line text-sm font-medium leading-6"/>
              <OptionList
                question={question}
                selected={selected}
                onSelect={(optionId) => toggleExamAnswer(question, optionId)}
                revealAnswer={examSubmitted}
                highlights={annotation?.highlights}
              />
              {examSubmitted && question.explanation && <div className="mt-3"><QuestionExplanation question={question}/></div>}
              {examSubmitted && <QuestionConnections related={connections.byQuestion.get(question.id)} from={{ section: "exam", itemId: question.id }} onNavigate={onNavigate}/>}
              {annotation?.note && <details className="mt-3 rounded-lg bg-surface-muted p-3 text-sm">
                <summary className="cursor-pointer font-semibold">Ghi chú cá nhân</summary>
                <p className="mt-2 whitespace-pre-wrap break-words">{annotation.note}</p>
              </details>}
            </article>
          );
        })}
        {!examSubmitted ? (
          <div className="hub-exam-submit sticky bottom-4 flex items-center justify-between rounded-xl border border-line-strong bg-surface-muted p-3 shadow-xl backdrop-blur">
            <p className="text-xs text-muted">Đã trả lời {answeredExamIds.size}/{examQuestions.length} câu</p>
            <button type="button" onClick={submitExam} className="rounded-lg bg-action px-4 py-2.5 text-sm font-semibold text-white hover:bg-action-hover">
              Nộp bài
            </button>
          </div>
        ) : (
          <button type="button" onClick={resetExam} className="rounded-lg border border-line-strong px-4 py-2.5 text-sm hover:border-accent">
            Quay lại trang thi thử
          </button>
        )}
        {examSubmitted && <p className="mt-4 text-xs leading-5 text-dim">Kết quả chỉ phản ánh câu trả lời trong bộ câu hỏi minh họa này, không phải dự đoán kết quả kỳ thi thật.</p>}
      </>
    )}
  </div>
  );
}

function ExamCountdown({ startedAt, duration }: { startedAt: number; duration: number }) {
  const [secondsLeft, setSecondsLeft] = useState(duration);
  useEffect(() => {
    function tick() {
      setSecondsLeft(Math.max(0, duration - Math.floor((Date.now() - startedAt) / 1000)));
    }
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [duration, startedAt]);
  const time = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;
  return <div role="timer" aria-label="Thời gian còn lại" className={`rounded-lg px-3 py-2 font-mono text-lg font-bold ${secondsLeft < 60 ? "bg-danger-soft text-danger" : "bg-surface-muted text-ink"}`}>{time}</div>;
}

function ExamFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-surface-muted p-4">
      <p className="text-xs text-dim">{label}</p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}
