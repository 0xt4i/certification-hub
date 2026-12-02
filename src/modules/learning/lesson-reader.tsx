import { useState } from "react";
import ReactMarkdown from "react-markdown";
import type { Certification } from "../certifications/domain";
import type { TheoryLesson, TheoryModule } from "./domain";
import { groupModuleLessons } from "./domain";
import type { LearningLab } from "./saa-data";
import { LessonPracticeActions, ReturnToQuestion } from "./connection-actions";
import type { LearningConnections } from "./learning-connections";
import type { LessonContentInput } from "./content-customizations";
import { LessonContentEditor } from "./lesson-content-editor";
import type { MarkdownHeading } from "./learning-markdown";
import type { NavigationTarget, QuestionLocation } from "./workspace-navigation";
import { Button, Icon } from "@/components/hub-ui";

type LessonReaderProps = {
  certification: Certification;
  lesson: TheoryLesson;
  lessonContentUrl?: string;
  lessonMarkdown?: string;
  module: TheoryModule;
  modules: TheoryModule[];
  completedLessonIds: string[];
  note: string;
  labs: LearningLab[];
  connections: LearningConnections;
  returnToQuestion?: QuestionLocation;
  onNavigate: (target: NavigationTarget) => void;
  onNoteChange: (value: string) => void;
  onSaveLesson: (value: LessonContentInput) => Promise<void>;
  onResetLesson?: () => Promise<void>;
  onToggleComplete: () => void;
};

export function LessonReader({ certification, lesson, lessonContentUrl, lessonMarkdown, module, modules, completedLessonIds, note, labs, connections, returnToQuestion, onNavigate, onNoteChange, onSaveLesson, onResetLesson, onToggleComplete }: LessonReaderProps) {
  const [editing, setEditing] = useState(false);
  const [headings, setHeadings] = useState<MarkdownHeading[]>([]);
  const courseLessons = modules.flatMap((item) => item.lessons);
  const completed = new Set(completedLessonIds);
  const completedCount = courseLessons.filter((item) => completed.has(item.id)).length;
  const coursePosition = courseLessons.findIndex((item) => item.id === lesson.id);
  const moduleNumber = modules.findIndex((item) => item.id === module.id) + 1;
  const lessonNumber = module.lessons.findIndex((item) => item.id === lesson.id) + 1;
  const previous = courseLessons[coursePosition - 1];
  const next = courseLessons[coursePosition + 1];
  const relatedLabs = labs.filter((lab) => lesson.relatedLabIds.includes(lab.id));
  const hasPractice = relatedLabs.length > 0 || connections.questionsByLesson.has(lesson.id);
  const topic = module.topics?.find((item) => item.id === lesson.topicId);
  const isComplete = completed.has(lesson.id);
  const objectives = lesson.objective.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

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
          <ol>
            <li><a href="#lesson-objective">Mục tiêu học tập</a></li>
            {headings.length ? headings.map(({ id, title, nested }) => (
              <li key={id} data-nested={nested}><a href={`#${id}`}>{title}</a></li>
            )) : <li><a href="#lesson-content">Nội dung bài học</a></li>}
            <li><a href="#lesson-notes">Ghi chú của bạn</a></li>
            {hasPractice && <li><a href="#lesson-practice">Luyện tập và lab</a></li>}
          </ol>
          <a className="lesson-course-jump" href="#lesson-course">Danh sách bài học <Icon name="down" size={14}/></a>
        </nav>

        <article id={`hub-item-${lesson.id}`} className="lesson-paper" tabIndex={-1} aria-labelledby="lesson-title">
          <div className="lesson-title-block">
            <p className="lesson-position"><span>Module {moduleNumber}</span><span>Bài {lessonNumber}/{module.lessons.length}</span><span><Icon name="clock" size={14}/>{lesson.durationMinutes} phút</span></p>
            <h1 id="lesson-title">{lesson.title}</h1>
            <p className="lesson-title-context">{module.title}{topic && <> <Icon name="right" size={13}/> {topic.title}</>}</p>
            {returnToQuestion && <div className="mt-2"><ReturnToQuestion target={returnToQuestion} onNavigate={onNavigate}/></div>}
          </div>

          <section id="lesson-objective" className="lesson-objective" tabIndex={-1}>
            <span className="hub-tile"><Icon name="knowledge" size={18}/></span>
            <div className="min-w-0 flex-1">
              <h2>Mục tiêu học tập</h2>
              {objectives.length > 1
                ? <ol className="lesson-objectives">{objectives.map((line, index) => <li key={index}>{line}</li>)}</ol>
                : <p>{lesson.objective || "Bài học này chưa có mục tiêu."}</p>}
            </div>
          </section>

          <LessonContentEditor lesson={lesson} labs={labs} url={lessonContentUrl} markdownOverride={lessonMarkdown} onOutlineChange={setHeadings} onNavigate={onNavigate} onSave={onSaveLesson} onReset={onResetLesson}/>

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
                  <label htmlFor="lesson-note-input" className="sr-only">Viết ghi chú của bạn</label>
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

          {hasPractice && (
            <section id="lesson-practice" className="lesson-practice" tabIndex={-1}>
              <h2>Luyện tập và lab</h2>
              <LessonPracticeActions lesson={lesson} labs={relatedLabs} connections={connections} onNavigate={onNavigate}/>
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
            <progress id="lesson-course-progress" className="learning-progress" value={completedCount} max={courseLessons.length}/>
          </div>
          <nav aria-label="Danh sách bài học">
            {modules.map((item, index) => (
              <details key={item.id} open={item.id === module.id}>
                <summary><span className="lesson-module-number">{String(index + 1).padStart(2, "0")}</span><span>{item.title}</span><Icon name="down" size={14}/></summary>
                {item.lessons.length ? groupModuleLessons(item).map((group) => <div key={group.id} className="lesson-course-topic">
                  {group.title && <h3>{group.title}</h3>}
                  <ol>{group.lessons.map((entry) => (
                    <li key={entry.id}><button type="button" aria-current={entry.id === lesson.id ? "page" : undefined} onClick={() => openLesson(entry)}>
                      <span className="lesson-status" data-complete={completed.has(entry.id)}>{completed.has(entry.id) && <><Icon name="check" size={12}/><span className="sr-only">Đã hoàn thành</span></>}</span>
                      <span>{entry.title}<small>{entry.durationMinutes} phút</small></span>
                    </button></li>
                  ))}</ol>
                </div>) : <p className="lesson-module-empty">Chưa có bài học.</p>}
              </details>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
}
