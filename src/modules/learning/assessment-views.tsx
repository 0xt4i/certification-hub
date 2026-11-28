import { useEffect, useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Certification, ExamResult } from "../certifications/domain";
import { groupLabsByModule, scoreQuestions } from "./saa-data";
import type { LearningLab, PracticeQuestion } from "./saa-data";
import type { NavigationTarget } from "./workspace-navigation";

function OptionList({
  question,
  selected,
  onSelect,
  revealAnswer,
}: {
  question: PracticeQuestion;
  selected?: string;
  onSelect: (optionId: string) => void;
  revealAnswer: boolean;
}) {
  return (
    <div className="mt-4 grid gap-2">
      {question.options.map((option) => {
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
            onClick={() => onSelect(option.id)}
            className={`flex w-full items-start gap-3 rounded-lg border px-3 py-3 text-left text-sm text-ink transition ${color} disabled:cursor-default`}
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-semibold uppercase text-ink">
              {option.id}
            </span>
            <span>{option.text}{revealAnswer && isCorrect && <span className="sr-only"> · Đáp án đúng</span>}</span>
          </button>
        );
      })}
    </div>
  );
}

export function LabsView({ labs, questions, completedLabIds, toggleLab, onNavigate }: {
  labs: LearningLab[];
  questions: PracticeQuestion[];
  completedLabIds: string[];
  toggleLab: (id: string) => void;
  onNavigate: (target: NavigationTarget) => void;
}) {
  const labGroups = useMemo(() => groupLabsByModule(labs), [labs]);
  return (
  <div className="space-y-5">
    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
      <div>
        <h2 className="text-xl font-bold">Bài thực hành theo module</h2>
        <p className="mt-1 text-sm text-muted">Bài lab và tiến độ được phân tách theo từng chứng chỉ.</p>
      </div>
      <span className="text-sm text-muted">{completedLabIds.length}/{labs.length} hoàn thành</span>
    </div>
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
            const linkedQuestions = questions.filter((question) => lab.relatedQuestionIds.includes(question.id));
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
              <p className="mt-2 text-sm text-accent-ink">{lab.domain} · {lab.duration}</p>
              <p className="mt-2 text-xs text-muted">
                Track: <span className="text-ink">{lab.trackName}</span>
                {" · "}Module: <span className="text-ink">{lab.moduleCode} · {lab.moduleName}</span>
              </p>
              <p className="mt-1 text-xs leading-5 text-dim">
                Dịch vụ: {lab.services.join(", ")}
                {lab.region ? ` · Region gợi ý: ${lab.region}` : ""}
              </p>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-ink">{lab.objective}</p>
            </div>
            <button
              type="button"
              aria-pressed={done}
                    onClick={() => toggleLab(lab.id)}
              className={`h-fit shrink-0 rounded-lg px-4 py-2 text-sm font-medium ${done ? "border border-line-strong text-ink hover:border-danger-line hover:text-danger" : "bg-action text-white hover:bg-action-hover"}`}
            >
              {done ? "Bỏ đánh dấu hoàn thành" : "Đánh dấu hoàn thành"}
            </button>
          </div>
          {lab.costNote && <p className="mt-4 rounded-lg border border-warning-line bg-warning-soft px-3 py-2 text-xs leading-5 text-warning">Lưu ý chi phí: {lab.costNote}</p>}
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_0.9fr]">
            <div className="rounded-lg border border-line bg-surface-muted p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-dim">Tình huống</p>
              <p className="mt-2 text-sm leading-6 text-ink">{lab.scenario}</p>
              <ol className="mt-4 space-y-3">
                {lab.steps.map((step, index) => (
                  <li key={step} className="flex gap-3 text-sm leading-5 text-ink">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-muted text-xs text-muted">{index + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-lg border border-line bg-accent-soft p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-accent-ink">Câu hỏi liên quan · {linkedQuestions.length}</p>
              <p className="mt-2 text-sm leading-6 text-muted">Hoàn thành lab xong, làm các câu hỏi này để kiểm tra bạn hiểu các quyết định kiến trúc.</p>
              <ul className="mt-3 space-y-2">
                {linkedQuestions.map((question) => (
                  <li key={question.id} className="rounded-md bg-surface-muted px-3 py-2 text-xs leading-5 text-ink">{question.prompt}</li>
                ))}
              </ul>
              <button type="button" onClick={() => onNavigate({ section: "practice", itemId: linkedQuestions[0]?.id })} className="mt-4 text-sm font-medium text-accent-ink hover:text-accent-ink">
                Sang phần câu hỏi →
              </button>
            </div>
          </div>
              </article>
            );
          })}
        </div>
      </section>
    )) : (
      <article className="rounded-xl border border-dashed border-line-strong p-8 text-center">
        <h3 className="font-semibold">Chưa có lab cho chứng chỉ này</h3>
        <p className="mt-2 text-sm text-dim">Tạo module và lưu tài liệu tham khảo; nội dung tách riêng theo chứng chỉ.</p>
        <button type="button" onClick={() => onNavigate({ section: "materials" })} className="mt-4 rounded-lg bg-action px-4 py-2 text-sm font-medium text-white">Thêm tài liệu</button>
      </article>
    )}
  </div>
  );
}

export function PracticeView({ labs, questions, practiceAnswers, questionModuleFilter, setQuestionModuleFilter, setPracticeAnswers, onNavigate }: {
  labs: LearningLab[];
  questions: PracticeQuestion[];
  practiceAnswers: Record<string, string>;
  questionModuleFilter: string;
  setQuestionModuleFilter: (value: string) => void;
  setPracticeAnswers: Dispatch<SetStateAction<Record<string, string>>>;
  onNavigate: (target: NavigationTarget) => void;
}) {
  const questionModuleOptions = Array.from(new Map(labs.map((lab) => [
    lab.moduleCode,
    { code: lab.moduleCode, label: `${lab.trackName} · ${lab.moduleCode} ${lab.moduleName}` },
  ])).values());
  const visibleQuestions = questionModuleFilter === "all" ? questions : questions.filter((question) =>
    labs.some((lab) => lab.moduleCode === questionModuleFilter && lab.relatedQuestionIds.includes(question.id)));
  function choosePracticeAnswer(questionId: string, optionId: string) {
    setPracticeAnswers((current) => ({ ...current, [questionId]: optionId }));
  }
  return (
  <div className="hub-reading-column">
    <div className="mb-5">
      <h2 className="text-xl font-bold">Ngân hàng câu hỏi</h2>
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
    </div>
    {visibleQuestions.length > 0 ? visibleQuestions.map((question, index) => {
      const selected = practiceAnswers[question.id];
      const linkedLabs = labs.filter((lab) => lab.relatedQuestionIds.includes(question.id));
      return (
        <article key={question.id} id={`hub-item-${question.id}`} tabIndex={-1} className="mb-4 rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-accent-ink">{question.domain}</span>
            <span className="text-xs text-dim">Câu {index + 1} / {visibleQuestions.length}</span>
          </div>
          <h3 className="mt-3 text-base font-medium leading-7">{question.prompt}</h3>
          {linkedLabs.length > 0 && (
            <p className="mt-2 text-xs leading-5 text-dim">
              {linkedLabs.map((lab) => `Track ${lab.trackName} · Module ${lab.moduleCode}`).join(" | ")}
              {" · Lab: "}{linkedLabs.map((lab) => lab.title).join(", ")}
              {question.origin === "lab-derived" ? " · Câu hỏi biên soạn từ lab" : ""}
            </p>
          )}
          <OptionList
            question={question}
            selected={selected}
            onSelect={(optionId) => choosePracticeAnswer(question.id, optionId)}
            revealAnswer={Boolean(selected)}
          />
          {selected && (
            <div role="status" className={`mt-4 rounded-lg p-3 text-sm leading-6 ${selected === question.correctOptionId ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
              <p className="font-semibold">{selected === question.correctOptionId ? "Chính xác" : "Chưa chính xác"}</p>
              <p className="mt-1 text-ink">{question.explanation}</p>
              <button
                type="button"
                onClick={() => setPracticeAnswers((current) => {
                  const next = { ...current };
                  delete next[question.id];
                  return next;
                })}
                className="mt-2 text-xs font-medium text-accent-ink hover:text-accent-ink"
              >
                Làm lại câu này
              </button>
            </div>
          )}
        </article>
      );
    }) : (
      <article className="rounded-xl border border-dashed border-line-strong p-8 text-center">
        <h3 className="font-semibold">Chưa có câu hỏi luyện tập</h3>
        <p className="mt-2 text-sm text-dim">Ngân hàng câu hỏi của chứng chỉ này chưa được tạo. Bạn có thể bắt đầu bằng cách xây khung lý thuyết và thêm tài liệu.</p>
        <button type="button" onClick={() => onNavigate({ section: "theory" })} className="mt-4 text-sm font-medium text-accent-ink">Mở khung lý thuyết →</button>
      </article>
    )}
  </div>
  );
}

export function ExamView({ activeCertification, durationSeconds, examQuestionCount, examHistory, examStartedAt, examSubmitted, examQuestions, examAnswers, setExamAnswers, markedForReview, setMarkedForReview, startExam, submitExam, resetExam, onNavigate }: {
  activeCertification: Certification;
  durationSeconds: number;
  examQuestionCount: number;
  examHistory: ExamResult[];
  examStartedAt: number | null;
  examSubmitted: boolean;
  examQuestions: PracticeQuestion[];
  examAnswers: Record<string, string>;
  setExamAnswers: Dispatch<SetStateAction<Record<string, string>>>;
  markedForReview: string[];
  setMarkedForReview: Dispatch<SetStateAction<string[]>>;
  startExam: () => void;
  submitExam: () => void;
  resetExam: () => void;
  onNavigate: (target: NavigationTarget) => void;
}) {
  const examResult = examSubmitted ? scoreQuestions(examQuestions, examAnswers) : null;
  return (
  <div className="hub-reading-column">
    {!examStartedAt ? (
      examQuestionCount === 0 ? (
        <article className="rounded-2xl border border-dashed border-line-strong p-8 text-center">
          <h2 className="text-xl font-semibold">Chưa có nội dung thi thử</h2>
          <p className="mt-2 text-sm leading-6 text-dim">Chỉ bắt đầu mô phỏng khi có câu hỏi được biên soạn cho {activeCertification.name}.</p>
          <button type="button" onClick={() => onNavigate({ section: "materials" })} className="mt-4 rounded-lg bg-action px-4 py-2 text-sm font-semibold text-white">Thêm tài liệu</button>
        </article>
      ) : (
        <article className="rounded-2xl border border-line bg-surface p-6 md:p-8">
          <p className="text-sm font-medium text-accent-ink">Bài thi mô phỏng</p>
          <h2 className="mt-2 text-2xl font-bold">Kiểm tra tổng hợp kiến thức</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            Bài thi chọn ngẫu nhiên câu hỏi thuộc {activeCertification.name}. Bạn có thể đánh dấu câu cần xem lại và nộp bài để nhận điểm cùng giải thích.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <ExamFact label="Số câu" value={`${examQuestionCount} câu ngẫu nhiên`} />
            <ExamFact label="Thời gian" value="15 phút" />
            <ExamFact label="Chấm điểm" value="Tỷ lệ câu đúng" />
          </div>
          <p className="mt-5 rounded-lg border border-warning-line bg-warning-soft p-3 text-xs leading-5 text-warning">
            Đây là mô phỏng với nội dung luyện tập, không phải đề thi thật, không xác nhận độ sẵn sàng và không đại diện cho kết quả chứng chỉ chính thức.
          </p>
          <button type="button" onClick={startExam} className="mt-6 rounded-lg bg-action px-5 py-3 text-sm font-semibold text-white hover:bg-action-hover">
            Bắt đầu bài thi thử
          </button>
          {examHistory.length > 0 && (
            <div className="mt-8 border-t border-line pt-5">
              <h3 className="text-sm font-semibold">Lịch sử thi thử</h3>
              <ul className="mt-3 space-y-2">
                {examHistory.slice(0, 5).map((result) => (
                  <li key={result.id} className="flex items-center justify-between gap-3 rounded-lg bg-surface-muted px-3 py-2 text-sm">
                    <span className="text-dim">{new Date(result.completedAt).toLocaleString()}</span>
                    <span className="font-semibold">{result.correct}/{result.total} · {result.percentage}%</span>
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
            <h2 className="font-semibold">{examSubmitted ? "Kết quả bài thi mô phỏng" : "Bài thi mô phỏng đang diễn ra"}</h2>
            <p className="mt-1 text-xs text-dim">{examQuestions.length} câu hỏi · bộ nội dung luyện tập minh họa</p>
          </div>
          {!examSubmitted && <ExamCountdown startedAt={examStartedAt} duration={durationSeconds}/>}
          {examSubmitted && examResult && (
            <div role="status" className="rounded-lg bg-accent-soft px-4 py-2 text-lg font-bold text-accent-ink">
              {examResult.correct}/{examResult.total} đúng · {examResult.percentage}%
            </div>
          )}
        </div>
        {examQuestions.map((question, index) => {
          const selected = examAnswers[question.id];
          return (
            <article key={question.id} className="mb-4 rounded-xl border border-line bg-surface p-5">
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
              <h3 className="mt-3 text-sm font-medium leading-6">{question.prompt}</h3>
              <OptionList
                question={question}
                selected={selected}
                onSelect={(optionId) => setExamAnswers((current) => ({ ...current, [question.id]: optionId }))}
                revealAnswer={examSubmitted}
              />
              {examSubmitted && <p className="mt-3 text-sm leading-6 text-muted">{question.explanation}</p>}
            </article>
          );
        })}
        {!examSubmitted ? (
          <div className="hub-exam-submit sticky bottom-4 flex items-center justify-between rounded-xl border border-line-strong bg-surface-muted p-3 shadow-xl backdrop-blur">
            <p className="text-xs text-muted">Đã trả lời {Object.keys(examAnswers).length}/{examQuestions.length} câu</p>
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
