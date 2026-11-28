import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Certification } from "../certifications/domain";
import type { TheoryLesson, TheoryModule } from "./domain";
import type { LearningLab } from "./saa-data";
import type { NavigationTarget } from "./workspace-navigation";
import { Button, Icon } from "@/components/hub-ui";

type LessonReaderProps = {
  certification: Certification;
  lesson: TheoryLesson;
  lessonContentUrl?: string;
  module: TheoryModule;
  modules: TheoryModule[];
  completedLessonIds: string[];
  note: string;
  labs: LearningLab[];
  onNavigate: (target: NavigationTarget) => void;
  onNoteChange: (value: string) => void;
  onToggleComplete: () => void;
};

function LessonContent({ url }: { url: string }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ attempt: number; markdown: string | null }>();

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok || response.headers.get("content-type")?.includes("text/html")) {
          throw new Error("Lesson unavailable");
        }
        const markdown = await response.text();
        if (!markdown.trim()) throw new Error("Lesson empty");
        if (!controller.signal.aborted) setResult({ attempt, markdown });
      } catch {
        if (!controller.signal.aborted) setResult({ attempt, markdown: null });
      }
    }
    void load();
    return () => controller.abort();
  }, [url, attempt]);

  return (
    <section id="lesson-content" className="lesson-content" tabIndex={-1}>
      <h2>Nội dung bài học</h2>
      {result?.attempt !== attempt ? <p role="status">Đang tải bài học…</p> : result.markdown === null ? (
        <div className="hub-actions">
          <p role="status">Không tải được nội dung bài học.</p>
          <Button onClick={() => setAttempt((current) => current + 1)}>Thử tải lại</Button>
        </div>
      ) : (
        <div className="lesson-markdown">
          <ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml disallowedElements={["img"]} components={{ h2: "h3", h3: "h4" }}>
            {result.markdown}
          </ReactMarkdown>
        </div>
      )}
    </section>
  );
}

export function LessonReader({ certification, lesson, lessonContentUrl, module, modules, completedLessonIds, note, labs, onNavigate, onNoteChange, onToggleComplete }: LessonReaderProps) {
  const [editing, setEditing] = useState(false);
  const courseLessons = modules.flatMap((item) => item.lessons);
  const completed = new Set(completedLessonIds);
  const completedCount = courseLessons.filter((item) => completed.has(item.id)).length;
  const coursePosition = courseLessons.findIndex((item) => item.id === lesson.id);
  const moduleNumber = modules.findIndex((item) => item.id === module.id) + 1;
  const lessonNumber = module.lessons.findIndex((item) => item.id === lesson.id) + 1;
  const previous = courseLessons[coursePosition - 1];
  const next = courseLessons[coursePosition + 1];
  const relatedLabs = labs.filter((lab) => lesson.relatedLabIds.includes(lab.id));
  const sections = [
    { id: "lesson-objective", title: "Mục tiêu học tập" },
    ...(lessonContentUrl ? [{ id: "lesson-content", title: "Nội dung bài học" }] : []),
    { id: "lesson-notes", title: "Ghi chú của bạn" },
    ...(relatedLabs.length ? [{ id: "lesson-practice", title: "Thực hành liên quan" }] : []),
  ];
  const isComplete = completed.has(lesson.id);

  function openLesson(item: TheoryLesson) {
    onNavigate({ section: "theory", itemId: item.id });
  }

  return (
    <div className="lesson-reader">
      <header className="lesson-toolbar">
        <Button onClick={() => onNavigate({ section: "theory", itemId: module.id })}>
          <span className="lesson-back-icon"><Icon name="arrow" size={16}/></span>Lộ trình học
        </Button>
        <div className="lesson-toolbar-context"><span>{certification.examCode || certification.vendor}</span><Icon name="right" size={14}/><span>{module.title}</span></div>
        <nav className="lesson-turns" aria-label="Chuyển bài học">
          <Button disabled={!previous} onClick={() => previous && openLesson(previous)} aria-label="Bài trước"><span className="lesson-back-icon"><Icon name="right" size={16}/></span><span>Bài trước</span></Button>
          <Button disabled={!next} onClick={() => next && openLesson(next)} aria-label="Bài sau"><span>Bài sau</span><Icon name="right" size={16}/></Button>
        </nav>
      </header>

      <div className="lesson-reader-layout">
        <nav className="lesson-contents" aria-label="Mục lục bài học">
          <h2>Trong bài này</h2>
          <ol>{sections.map((section) => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ol>
          <a className="lesson-course-jump" href="#lesson-course">Danh sách bài học <Icon name="down" size={14}/></a>
        </nav>

        <article id={`hub-item-${lesson.id}`} className="lesson-paper" tabIndex={-1} aria-labelledby="lesson-title">
          <div className="lesson-title-block">
            <p className="lesson-position"><span>Module {moduleNumber}</span><span>Bài {lessonNumber}/{module.lessons.length}</span><span><Icon name="clock" size={14}/>{lesson.durationMinutes} phút</span></p>
            <h1 id="lesson-title">{lesson.title}</h1>
            <p>{module.title}</p>
          </div>

          <section id="lesson-objective" className="lesson-objective" tabIndex={-1}>
            <span className="hub-tile"><Icon name="knowledge" size={18}/></span>
            <div><h2>Mục tiêu học tập</h2><p>{lesson.objective || "Bài học này chưa có mục tiêu."}</p></div>
          </section>

          {lessonContentUrl && <LessonContent key={lessonContentUrl} url={lessonContentUrl} />}

          <section id="lesson-notes" className="lesson-notes" tabIndex={-1}>
            <div className="lesson-section-heading">
              <h2>Ghi chú của bạn</h2>
              <Button icon={editing ? "check" : undefined} aria-expanded={editing} aria-controls="lesson-note-content" onClick={() => setEditing((current) => !current)}>
                {editing ? "Xong" : note.trim() ? "Sửa ghi chú" : "Thêm ghi chú"}
              </Button>
            </div>
            <div id="lesson-note-content">
              {editing ? (
                <div className="lesson-note-editor">
                  <label htmlFor="lesson-note-input" className="sr-only">Nội dung lý thuyết / ghi chú của bạn</label>
                  <textarea id="lesson-note-input" rows={8} maxLength={50000} value={note} onChange={(event) => onNoteChange(event.target.value)} placeholder="Viết ghi chú hoặc dán nội dung Markdown…" aria-describedby="lesson-note-hint" />
                  <p id="lesson-note-hint">Hỗ trợ Markdown. Ghi chú tự lưu trên thiết bị này.</p>
                </div>
              ) : note.trim() ? (
                <div className="lesson-markdown">
                  <ReactMarkdown skipHtml disallowedElements={["img"]} components={{ h1: "h3", h2: "h3" }}>{note}</ReactMarkdown>
                </div>
              ) : <p className="lesson-note-empty">Bạn chưa có ghi chú cho bài này.</p>}
            </div>
          </section>

          {relatedLabs.length > 0 && (
            <section id="lesson-practice" className="lesson-practice" tabIndex={-1}>
              <h2>Thực hành liên quan</h2>
              <ul>{relatedLabs.map((lab) => (
                <li key={lab.id}><span>{lab.title}</span><div className="hub-actions">
                  <Button variant="quiet" onClick={() => onNavigate({ section: "labs", itemId: lab.id })}>Mở lab</Button>
                  {lab.relatedQuestionIds.length > 0 && <Button variant="quiet" onClick={() => onNavigate({ section: "practice", itemId: lab.relatedQuestionIds[0] })}>{lab.relatedQuestionIds.length} câu hỏi</Button>}
                </div></li>
              ))}</ul>
            </section>
          )}

          <footer className="lesson-footer">
            <Button variant={isComplete ? "secondary" : "primary"} icon="check" aria-pressed={isComplete} onClick={onToggleComplete}>
              {isComplete ? "Đã hoàn thành" : "Đánh dấu hoàn thành"}
            </Button>
            {next && <Button onClick={() => openLesson(next)}>Bài tiếp theo <Icon name="arrow" size={16}/></Button>}
          </footer>
        </article>

        <aside id="lesson-course" className="lesson-course hub-panel" tabIndex={-1} aria-labelledby="lesson-course-title">
          <div className="lesson-course-header">
            <p>{certification.examCode || certification.vendor}</p>
            <h2 id="lesson-course-title">Lộ trình chứng chỉ</h2>
            <label htmlFor="lesson-course-progress"><span>Tiến độ</span><strong>{completedCount}/{courseLessons.length} bài</strong></label>
            <progress id="lesson-course-progress" value={completedCount} max={courseLessons.length}/>
          </div>
          <nav aria-label="Danh sách bài học">
            {modules.map((item, index) => (
              <details key={item.id} open={item.id === module.id}>
                <summary><span className="lesson-module-number">{String(index + 1).padStart(2, "0")}</span><span>{item.title}</span><Icon name="down" size={14}/></summary>
                {item.lessons.length ? <ol>{item.lessons.map((entry) => (
                  <li key={entry.id}><button type="button" aria-current={entry.id === lesson.id ? "page" : undefined} onClick={() => openLesson(entry)}>
                    <span className="lesson-status" data-complete={completed.has(entry.id)}>{completed.has(entry.id) && <><Icon name="check" size={12}/><span className="sr-only">Đã hoàn thành</span></>}</span>
                    <span>{entry.title}<small>{entry.durationMinutes} phút</small></span>
                  </button></li>
                ))}</ol> : <p className="lesson-module-empty">Chưa có bài học.</p>}
              </details>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
}
