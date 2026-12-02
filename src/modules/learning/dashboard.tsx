import type { CSSProperties } from "react";
import type { Certification } from "../certifications/domain";
import type { LearningLab } from "./saa-data";
import type { NavigationTarget } from "./workspace-navigation";
import { formatStudyDate } from "./study-plan";
import type { StudyTask } from "./study-plan";
import { Button, Icon, ViewHeading } from "@/components/hub-ui";
import type { IconName } from "@/components/hub-ui";
import { useUiText, useWebsiteLocale } from "./website-language-context";

type Count = { complete: number; total: number };

export type LearningProgress = {
  labs: Count;
  questions: Count;
  lastExamScore: number | null;
};

export function progressPercent({ complete, total }: Count) {
  return total ? Math.round(complete / total * 100) : 0;
}

type DashboardProps = {
  certification: Certification;
  labs: LearningLab[];
  completedLabIds: string[];
  progress: LearningProgress;
  examQuestionCount: number;
  examDurationSeconds: number | null;
  recommendedCount: number;
  tasks: StudyTask[];
  onNavigate: (target: NavigationTarget) => void;
  hasHandsOn?: boolean;
  performanceCapstone?: LearningLab;
};

export function Dashboard({ certification, labs, completedLabIds, progress, examQuestionCount, examDurationSeconds, recommendedCount, tasks, onNavigate, hasHandsOn, performanceCapstone }: DashboardProps) {
  const t = useUiText();
  const locale = useWebsiteLocale();
  const completed = new Set(completedLabIds);
  const nextTask = tasks.filter((task) => !task.done).sort((left, right) => left.date.localeCompare(right.date))[0];
  const percent = progressPercent(progress.labs);
  const integrationLabs = labs.filter(({ publication }) => publication?.type === "integration");
  const statistics: { icon: IconName; label: string; value: string; detail: string; section: NavigationTarget["section"] }[] = [
    { icon: "labs", label: "Lab đã hoàn thành", value: `${progress.labs.complete}/${progress.labs.total}`, detail: "Bài thực hành", section: "labs" },
    ...(performanceCapstone ? [
      { icon: "practice", label: "Lab tích hợp module", value: `${integrationLabs.filter(({ id }) => completed.has(id)).length}/${integrationLabs.length}`, detail: "Bài thực hành", section: "labs" },
      { icon: "exam", label: "Diễn tập tổng hợp", value: performanceCapstone.duration, detail: "Mô phỏng tự kiểm tra", section: "exam" },
    ] as const : [
      { icon: "practice", label: "Câu hỏi đã luyện", value: `${progress.questions.complete}/${progress.questions.total}`, detail: "Trong ngân hàng câu hỏi", section: "practice" },
      { icon: "exam", label: "Điểm thi thử gần nhất", value: progress.lastExamScore === null ? "—" : `${progress.lastExamScore}%`, detail: progress.lastExamScore === null ? "Chưa có lượt thi mô phỏng" : "Kết quả mô phỏng", section: "exam" },
    ] as const),
  ];

  return <div className="hub-dashboard">
    <ViewHeading title={t("Tổng quan học tập")} actions={<Button icon="planner" onClick={() => onNavigate({ section: "planner" })}>{t("Kế hoạch học")}</Button>}>{t("Theo dõi lab đã triển khai và tiến độ ôn chứng chỉ.")}</ViewHeading>

    <section className="hub-hero" aria-labelledby="active-certification-title">
      <div className="hub-hero-copy">
        <div className="hub-hero-meta"><span className="hub-hero-dot"/>{certification.vendor}{certification.examCode && <code>{certification.examCode}</code>}</div>
        <h2 id="active-certification-title">{certification.name}</h2>
        <p>{certification.description ? (certification.isBuiltIn ? t(certification.description) : certification.description) : t("Ghi chép thực hành và lưu tài liệu cho chứng chỉ này.")}</p>
        <div className="hub-actions">
          {hasHandsOn && <Button variant="primary" onClick={() => onNavigate({ section: "labs", itemId: "hands-on" })}>{t("Mở phòng lab")}{" "}<Icon name="arrow" size={16}/></Button>}
          <Button variant={hasHandsOn ? "secondary" : "primary"} className={hasHandsOn ? "hub-hero-secondary" : undefined}
            onClick={() => onNavigate({ section: "labs", itemId: hasHandsOn ? "lab-journal" : undefined })}>{t(hasHandsOn ? "Mở nhật ký thực hành" : "Mở nhật ký lab")}{!hasHandsOn && <Icon name="arrow" size={16}/>}</Button>
          {progress.questions.total > 0 && <Button className="hub-hero-secondary" onClick={() => onNavigate({ section: "practice" })}>{t("Mở ngân hàng câu hỏi")}</Button>}
        </div>
      </div>
      <div className="hub-hero-visual">
        <div className="hub-hero-grid" aria-hidden="true"/>
        <div className="hub-hero-orbit hub-hero-orbit--outer" aria-hidden="true"/><div className="hub-hero-orbit hub-hero-orbit--inner" aria-hidden="true"/>
        <div className="hub-progress-ring" style={{ "--progress-angle": `${percent * 3.6}deg` } as CSSProperties}>
          <span><strong>{progress.labs.total ? `${percent}%` : "—"}</strong><small>{t("Tiến độ lab")}</small></span>
        </div>
      </div>
    </section>

    <section className="hub-stat-grid" aria-label={t("Tóm tắt tiến độ")}>
      {statistics.map(({ icon, label, value, detail, section }) => <button key={label} type="button" className="hub-stat" onClick={() => onNavigate({ section })}>
        <span className="hub-stat-top"><span className={`hub-tile hub-tile--${icon}`}><Icon name={icon} size={17}/></span><Icon name="right" size={15}/></span>
        <span className="hub-stat-value">{value}</span><span className="hub-stat-label">{t(label)}</span><span className="hub-stat-detail">{t(detail)}</span>
      </button>)}
    </section>

    {recommendedCount > 0 && <button type="button" className="hub-recommendation" onClick={() => onNavigate({ section: "practice", practiceScope: { kind: "completedLabs" } })}>
      <Icon name="practice"/><span>{t("Luyện")}{" "}{recommendedCount}{" "}{t("câu từ các lab đã hoàn thành")}</span><Icon name="arrow" size={16}/>
    </button>}

    <div className="hub-dashboard-lower">
      <section className="hub-panel hub-roadmap-preview" aria-labelledby="dashboard-labs-title">
        <div className="hub-panel-heading"><h2 id="dashboard-labs-title">{t("Lab của chứng chỉ")}</h2><Button variant="quiet" onClick={() => onNavigate({ section: "labs" })}>{t("Xem tất cả")}{" "}<Icon name="arrow" size={15}/></Button></div>
        {labs.length === 0 ? <div className="hub-roadmap-empty"><p>{t("Vào nhật ký lab để lưu lần triển khai đầu tiên.")}</p></div> : <ul className="hub-roadmap-list">
          {labs.slice(0, 5).map((lab) => {
            const done = completed.has(lab.id);
            return <li key={lab.id} data-status={done ? "done" : undefined}>
              <button type="button" onClick={() => onNavigate({ section: "labs", itemId: lab.id })}>
                <span className="hub-roadmap-step"><Icon name={done ? "check" : "labs"} size={15}/></span>
                <span className="hub-roadmap-copy"><strong>{lab.title}</strong><small>{done ? t("Đã hoàn thành") : lab.journal?.trim() ? t("Đã có ghi chép") : t(lab.moduleName)}</small></span>
                <Icon name="right" size={15}/>
              </button>
            </li>;
          })}
        </ul>}
      </section>

      <div className="hub-dashboard-aside">
        <section className="hub-panel hub-side-panel" aria-labelledby="next-session-title">
          <div className="hub-side-title"><span className="hub-tile hub-tile--planner"><Icon name="planner" size={18}/></span><h2 id="next-session-title">{t("Buổi học tiếp theo")}</h2></div>
          {nextTask ? <><strong className="hub-session-name">{nextTask.title}</strong><p>{formatStudyDate(nextTask.date, locale)}</p></> : <p>{t("Chọn ngày và việc cần học để tạo buổi học đầu tiên.")}</p>}
          <Button variant="quiet" onClick={() => onNavigate({ section: "planner" })}>{nextTask ? t("Xem kế hoạch") : t("Lên kế hoạch")}<Icon name="arrow" size={15}/></Button>
        </section>
        <section className="hub-panel hub-side-panel" aria-labelledby="dashboard-exam-title">
          <div className="hub-side-title"><span className="hub-tile hub-tile--exam"><Icon name="exam" size={18}/></span><h2 id="dashboard-exam-title">{t("Thi thử mô phỏng")}</h2></div>
          <p>{performanceCapstone ? t("Thực hành trên cluster và tự đối chiếu kết quả với checklist.") : examQuestionCount ? t("{0} câu · {1}", examQuestionCount, examDurationSeconds === null ? "Không giới hạn thời gian" : `${examDurationSeconds / 60} phút`) : t("Chưa có bộ câu hỏi mô phỏng cho chứng chỉ này.")}</p>
          {(performanceCapstone || examQuestionCount > 0) && <Button variant="quiet" onClick={() => onNavigate({ section: "exam" })}>{t("Mở khu vực thi thử")}{" "}<Icon name="arrow" size={15}/></Button>}
        </section>
      </div>
    </div>
  </div>;
}
