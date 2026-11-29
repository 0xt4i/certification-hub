import type { CSSProperties } from "react";
import type { Certification } from "../certifications/domain";
import type { TheoryModule } from "./domain";
import type { NavigationTarget } from "./workspace-navigation";
import { formatStudyDate } from "./study-plan";
import type { StudyTask } from "./study-plan";
import { Button, Icon, ViewHeading } from "@/components/hub-ui";
import type { IconName } from "@/components/hub-ui";

type Count = { complete: number; total: number };

export type LearningProgress = {
  lessons: Count;
  labs: Count;
  questions: Count;
  lastExamScore: number | null;
};

export function progressPercent({ complete, total }: Count) {
  return total ? Math.round(complete / total * 100) : 0;
}

type DashboardProps = {
  certification: Certification;
  modules: TheoryModule[];
  completedLessonIds: string[];
  progress: LearningProgress;
  examQuestionCount: number;
  examDurationSeconds: number | null;
  recommendedCount: number;
  tasks: StudyTask[];
  onNavigate: (target: NavigationTarget) => void;
};

export function Dashboard({ certification, modules, completedLessonIds, progress, examQuestionCount, examDurationSeconds, recommendedCount, tasks, onNavigate }: DashboardProps) {
  const allLessons = modules.flatMap((module) => module.lessons);
  const completed = new Set(completedLessonIds);
  const nextLesson = allLessons.find((lesson) => !completed.has(lesson.id));
  const nextTask = tasks.filter((task) => !task.done).sort((left, right) => left.date.localeCompare(right.date))[0];
  const percent = progressPercent(progress.lessons);
  const statistics: { icon: IconName; label: string; value: string; detail: string; section: NavigationTarget["section"] }[] = [
    { icon: "knowledge", label: "Bài học đã hoàn thành", value: `${progress.lessons.complete}/${progress.lessons.total}`, detail: "Theo lộ trình hiện tại", section: "theory" },
    { icon: "labs", label: "Lab đã hoàn thành", value: `${progress.labs.complete}/${progress.labs.total}`, detail: "Bài thực hành", section: "labs" },
    { icon: "practice", label: "Câu hỏi đã luyện", value: `${progress.questions.complete}/${progress.questions.total}`, detail: "Trong ngân hàng câu hỏi", section: "practice" },
    { icon: "exam", label: "Điểm thi thử gần nhất", value: progress.lastExamScore === null ? "—" : `${progress.lastExamScore}%`, detail: progress.lastExamScore === null ? "Chưa có lượt thi mô phỏng" : "Kết quả mô phỏng", section: "exam" },
  ];

  return <div className="hub-dashboard">
    <ViewHeading title="Tổng quan học tập" actions={<Button icon="planner" onClick={() => onNavigate({ section: "planner" })}>Kế hoạch học</Button>}>
      Xem tiến độ và tiếp tục lộ trình chứng chỉ của bạn.
    </ViewHeading>

    <section className="hub-hero" aria-labelledby="active-certification-title">
      <div className="hub-hero-copy">
        <div className="hub-hero-meta"><span className="hub-hero-dot"/>{certification.vendor}{certification.examCode && <code>{certification.examCode}</code>}</div>
        <h2 id="active-certification-title">{certification.name}</h2>
        <p>{certification.description || "Tạo bài học, thêm tài liệu và xây lộ trình riêng cho chứng chỉ này."}</p>
        <div className="hub-actions">
          <Button variant="primary" onClick={() => onNavigate(!modules.length && progress.questions.total ? { section: "practice" } : { section: "theory", itemId: nextLesson?.id })}>{nextLesson ? "Tiếp tục học" : !modules.length && progress.questions.total ? "Mở ngân hàng câu hỏi" : "Mở lộ trình"}<Icon name="arrow" size={16}/></Button>
          <Button className="hub-hero-secondary" onClick={() => onNavigate({ section: "certifications" })}>Chứng chỉ của tôi</Button>
        </div>
      </div>
      <div className="hub-hero-visual">
        <div className="hub-hero-grid" aria-hidden="true"/>
        <div className="hub-hero-orbit hub-hero-orbit--outer" aria-hidden="true"/><div className="hub-hero-orbit hub-hero-orbit--inner" aria-hidden="true"/>
        <div className="hub-progress-ring" style={{ "--progress-angle": `${percent * 3.6}deg` } as CSSProperties}>
          <span><strong>{progress.lessons.total ? `${percent}%` : "—"}</strong><small>Tiến độ bài học</small></span>
        </div>
      </div>
    </section>

    <section className="hub-stat-grid" aria-label="Tóm tắt tiến độ">
      {statistics.map(({ icon, label, value, detail, section }) => <button key={section} type="button" className="hub-stat" onClick={() => onNavigate({ section })}>
        <span className="hub-stat-top"><span className={`hub-tile hub-tile--${icon}`}><Icon name={icon} size={17}/></span><Icon name="right" size={15}/></span>
        <span className="hub-stat-value">{value}</span><span className="hub-stat-label">{label}</span><span className="hub-stat-detail">{detail}</span>
      </button>)}
    </section>

    {recommendedCount > 0 && <button type="button" className="hub-recommendation" onClick={() => onNavigate({ section: "practice", practiceScope: { kind: "completedLabs" } })}>
      <Icon name="practice"/><span>Luyện {recommendedCount} câu từ các lab đã hoàn thành</span><Icon name="arrow" size={16}/>
    </button>}

    <div className="hub-dashboard-lower">
      <section className="hub-panel hub-roadmap-preview" aria-labelledby="roadmap-preview-title">
        <div className="hub-panel-heading"><div><h2 id="roadmap-preview-title">Lộ trình của bạn</h2><p>Các module trong chứng chỉ đang học</p></div><Button variant="quiet" onClick={() => onNavigate({ section: "theory" })}>Xem lộ trình <Icon name="arrow" size={15}/></Button></div>
        {modules.length === 0 ? <div className="hub-roadmap-empty"><p>Lộ trình này chưa có module.</p><Button icon="plus" onClick={() => onNavigate({ section: "theory" })}>Tạo module đầu tiên</Button></div> : <ol className="hub-roadmap-list">
          {modules.slice(0, 5).map((module, index) => {
            const done = module.lessons.filter((lesson) => completed.has(lesson.id)).length;
            const pending = module.lessons.find((lesson) => !completed.has(lesson.id));
            const status = done > 0 && done === module.lessons.length ? "done" : module.lessons.some((lesson) => lesson.id === nextLesson?.id) ? "next" : "later";
            return <li key={module.id} data-status={status}>
              <button type="button" onClick={() => onNavigate({ section: "theory", itemId: (pending ?? module.lessons[0])?.id ?? module.id })}>
                <span className="hub-roadmap-step">{status === "done" ? <Icon name="check" size={15}/> : String(index + 1).padStart(2, "0")}</span>
                <span className="hub-roadmap-copy"><strong>{module.title}</strong><small>{done}/{module.lessons.length} bài hoàn thành</small></span>
                {status === "next" && <span className="hub-tag">Tiếp theo</span>}<Icon name="right" size={15}/>
              </button>
            </li>;
          })}
        </ol>}
      </section>

      <div className="hub-dashboard-aside">
        <section className="hub-panel hub-side-panel" aria-labelledby="next-session-title">
          <div className="hub-side-title"><span className="hub-tile hub-tile--planner"><Icon name="planner" size={18}/></span><h2 id="next-session-title">Buổi học tiếp theo</h2></div>
          {nextTask ? <><strong className="hub-session-name">{nextTask.title}</strong><p>{formatStudyDate(nextTask.date)}</p></> : <p>Chọn ngày và việc cần học để tạo buổi học đầu tiên.</p>}
          <Button variant="quiet" onClick={() => onNavigate({ section: "planner" })}>{nextTask ? "Xem kế hoạch" : "Lên kế hoạch"}<Icon name="arrow" size={15}/></Button>
        </section>
        <section className="hub-panel hub-side-panel" aria-labelledby="dashboard-exam-title">
          <div className="hub-side-title"><span className="hub-tile hub-tile--exam"><Icon name="exam" size={18}/></span><h2 id="dashboard-exam-title">Thi thử mô phỏng</h2></div>
          <p>{examQuestionCount ? `${examQuestionCount} câu · ${examDurationSeconds === null ? "Không giới hạn thời gian" : `${examDurationSeconds / 60} phút`}` : "Chưa có bộ câu hỏi mô phỏng cho chứng chỉ này."}</p>
          {examQuestionCount > 0 && <Button variant="quiet" onClick={() => onNavigate({ section: "exam" })}>Mở khu vực thi thử <Icon name="arrow" size={15}/></Button>}
        </section>
      </div>
    </div>
  </div>;
}
