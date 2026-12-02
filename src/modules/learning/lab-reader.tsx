import { useContext, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { Button, Icon } from "@/components/hub-ui";
import { ReturnToQuestion } from "./connection-actions";
import { getLearningDocumentUrl } from "./content-registry";
import { labEvidence, labIsComplete, labStatus } from "./lab-progress";
import type { LabProgress, LabProgressRecord } from "./lab-progress";
import type { LabModule } from "./lab-program-schema";
import { LabLink } from "./lab-link";
import { labDashboardId, labJournalTarget, labModuleTarget, labTarget } from "./lab-routes";
import { LabVerification } from "./lab-verification";
import { LearningMarkdown } from "./learning-markdown";
import type { MarkdownHeading } from "./learning-markdown";
import type { LearningLab } from "./saa-data";
import type { NavigationTarget } from "./workspace-navigation";
import { useUiText, WebsiteLanguageContext } from "./website-language-context";

type Props = {
  certificationId: string;
  navigationTitle: string;
  sandboxName?: string;
  lab: LearningLab;
  module?: LabModule;
  groups: { module: LabModule; labs: LearningLab[] }[];
  previous?: LearningLab;
  next?: LearningLab;
  allLabs: LearningLab[];
  completed: ReadonlySet<string>;
  progress: LabProgress;
  fragment?: string;
  onNavigate: (target: NavigationTarget) => void;
  onRecord: (record: LabProgressRecord) => Promise<void>;
  onPractice: (id: string) => number;
  returnToQuestion?: NavigationTarget["returnToQuestion"];
};

function useCurrentHeading(headings: MarkdownHeading[], article: RefObject<HTMLElement | null>) {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    if (!headings.length || !article.current) return;
    const elements = [...article.current.querySelectorAll<HTMLElement>("[data-learning-heading]")];
    const header = document.querySelector(".hub-topbar");
    let frame = 0;

    function update() {
      frame = 0;
      const threshold = (header?.getBoundingClientRect().bottom ?? 0) + 46;
      let active = elements[0]?.id ?? "";
      for (const element of elements) {
        if (element.getBoundingClientRect().top > threshold) break;
        active = element.id;
      }
      setCurrent(active);
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    const resize = new ResizeObserver(scheduleUpdate);
    resize.observe(article.current);
    if (header) resize.observe(header);
    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      resize.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [article, headings]);
  return headings.find(({ id }) => id === current) ?? headings[0];
}

function findSection(headings: MarkdownHeading[], pattern: RegExp) {
  return headings.find(({ id, nested }) => !nested && pattern.test(id));
}

export function LabReader({ certificationId, navigationTitle, sandboxName, lab, module, groups, previous, next, allLabs, completed, progress, fragment, onNavigate, onRecord, onPractice, returnToQuestion }: Props) {
  const t = useUiText();
  const language = useContext(WebsiteLanguageContext);
  const article = useRef<HTMLElement>(null);
  const workflow = useRef<HTMLElement>(null);
  const [headings, setHeadings] = useState<MarkdownHeading[]>([]);
  const [focusMode, setFocusMode] = useState(false);
  const [working, setWorking] = useState(fragment === "lab-evidence");
  const [starting, setStarting] = useState(false);
  const current = useCurrentHeading(headings, article);
  const publication = lab.publication!;
  const prerequisites = publication.prerequisites.flatMap((id) => allLabs.find((item) => item.id === id) ?? []);
  const unmet = prerequisites.filter((item) => !labIsComplete(progress, completed, item));
  const saved = labEvidence(progress, lab);
  const status = labStatus(progress, completed, lab);
  const complete = labIsComplete(progress, completed, lab);
  const blocked = unmet.length > 0 && !saved;
  const setup = findSection(headings, /^(?:\d+-)?(?:prerequisites|prepare|chuan-bi|dieu-kien)(?:-|$)/);
  const implementation = findSection(headings, /^(?:\d+-)?(?:deployment|implementation|steps|create|trien-khai|cac-buoc|tao|exercise|dien-tap|build-the-estimate|tinh-chi-phi)(?:-|$)/) ?? setup;
  const validation = findSection(headings, /^(?:\d+-)?(?:validation|verify|xac-nhan|kiem-tra)(?:-|$)/);
  const cleanup = findSection(headings, /^(?:\d+-)?(?:cleanup|clean-up|don-dep)(?:-|$)/);
  const practiceCount = onPractice(lab.id);
  const type = publication.type === "capstone" ? "Dự án tổng hợp" : publication.type === "integration" ? "Lab tích hợp module" : "Lab thực hành";
  const displayLanguage = language === "en" && lab.english ? "en" : "vi";
  const activeModule = module ? labModuleTarget(certificationId, module.id) : labTarget(certificationId, labDashboardId);

  async function startPractice() {
    if (starting) return;
    setStarting(true);
    try {
      await onRecord({ kind: "started", id: lab.id, startedAt: new Date().toISOString() });
    } catch {
      // The workspace reports persistence errors.
    } finally {
      setStarting(false);
    }
  }

  function openPractice() {
    setWorking(true);
    workflow.current?.focus({ preventScroll: true });
    workflow.current?.scrollIntoView({ block: "start" });
  }

  const navigation = <ReaderNavigation certificationId={certificationId} groups={groups} module={module} lab={lab} onNavigate={onNavigate}/>;
  const outline = <Outline headings={headings} current={current} onPractice={openPractice}/>;

  return <div className="lab-reader" data-focus={focusMode}>
    <div className="lab-reader-toolbar">
      <LabLink className="lab-back" target={activeModule} onNavigate={onNavigate}>
        <Icon name="left" size={15}/>{module?.title ?? navigationTitle}
      </LabLink>
      <Button variant="quiet" aria-pressed={focusMode} onClick={() => setFocusMode(!focusMode)}>
        {t(focusMode ? "Thoát chế độ đọc" : "Chế độ đọc tập trung")}
      </Button>
    </div>
    <div className="lab-reader-grid">
      <nav className="lab-reader-nav" aria-label={t("Điều hướng lab")}>
        <details className="lab-mobile-disclosure">
          <summary>{t("Danh sách lab")}</summary>
          {navigation}
        </details>
        <div className="lab-desktop-content">{navigation}</div>
      </nav>
      <aside className="lab-reader-toc" aria-label={t("Mục lục lab")}>
        <details className="lab-mobile-toc">
          <summary>{t("Trong tài liệu này")}</summary>
          {outline}
        </details>
        <div className="lab-desktop-toc">
          <p className="lab-outline-heading">{t("Trong tài liệu này")}</p>
          {outline}
        </div>
      </aside>
      <article className="lab-document" ref={article} id={`hub-item-${lab.id}`} tabIndex={-1}>
        <header className="lab-document-header">
          <p className="lab-eyebrow">{t(type)}</p>
          <h1 id="hub-view-title" tabIndex={-1} lang={displayLanguage}>{lab.title}</h1>
          <p lang={displayLanguage}>{lab.objective}</p>
          <div className="lab-tags">
            <span>{t(lab.difficulty)}</span><span>{t("{0} phút", publication.estimatedMinutes)}</span>
            {lab.services.map((service) => <span key={service}>{service}</span>)}
          </div>
          {lab.costNote && <p className="lab-cost-note" lang={displayLanguage}>{lab.costNote}</p>}
          <div className="lab-resource-links">
            {lab.sourceUrl && <a href={lab.sourceUrl} rel="noreferrer" target="_blank">{t("Mở bài học nguồn")} ↗</a>}
            <LabLink target={labJournalTarget(certificationId, lab.id)} onNavigate={onNavigate}>{t("Mở nhật ký thực hành")}</LabLink>
            {returnToQuestion && <ReturnToQuestion target={returnToQuestion} onNavigate={onNavigate}/>}
          </div>
        </header>
        <section ref={workflow} className="lab-workflow" id="lab-evidence" tabIndex={-1} aria-label={t("Tiến độ thực hành")}>
          <div className="lab-workflow-toolbar">
            <div className="lab-mode-controls" role="group" aria-label={t("Chế độ lab")}>
              <Button variant="quiet" aria-pressed={!working} onClick={() => setWorking(false)}>{t("Tài liệu lab")}</Button>
              <Button variant="quiet" aria-pressed={working} onClick={() => setWorking(true)}>{t("Thực hành")}</Button>
            </div>
            <span className="lab-progress-badge" data-complete={complete || undefined} role="status">
              <Icon name={complete ? "check" : "clock"} size={14}/>{t(status)}
            </span>
          </div>
          {!working && current && <p className="lab-reading-location">{t("Đang đọc")} <span>{current.title}</span></p>}
          {working && <div className="lab-implementation">
            <div className="lab-implementation-summary">
              <p>{t(complete ? saved ? "Bằng chứng tự xác nhận đã được lưu trên thiết bị." : "Tiến độ hoàn thành được giữ từ bản ghi cũ."
                : "Hoàn thành lab bằng cách lưu kết quả tự xác nhận sau khi đáp ứng điều kiện tiên quyết.")}</p>
              <div className="hub-actions">
                {status === "Chưa bắt đầu" && <Button disabled={starting} onClick={() => void startPractice()}>{t("Đánh dấu đang thực hành")}</Button>}
                <LabVerification id={lab.id} evidence={saved} blocked={blocked} mode={publication.mode} sandboxName={sandboxName} onRecord={onRecord}/>
              </div>
            </div>
            {prerequisites.length > 0 && <details className="lab-prerequisites"
              open={blocked ? true : undefined}>
              <summary>{t(unmet.length ? "Còn {0} điều kiện" : "Đủ điều kiện", unmet.length)}</summary>
              <ul>{prerequisites.map((item) => <li key={item.id}>
                <LabLink target={labTarget(certificationId, item.id)} onNavigate={onNavigate}>{item.title}</LabLink>
                <small>{t(labIsComplete(progress, completed, item) ? "Đã đánh dấu hoàn thành" : "Cần hoàn thành")}</small>
              </li>)}</ul>
            </details>}
            {(implementation || validation || cleanup) && <div className="lab-practice-links">
              {implementation && <a href={`#${implementation.id}`}>{t("Đến bước triển khai")}</a>}
              {validation && <a href={`#${validation.id}`}>{t("Kiểm tra kết quả")}</a>}
              {cleanup && <a href={`#${cleanup.id}`}>{t("Dọn dẹp")}</a>}
            </div>}
          </div>}
        </section>
        <LearningMarkdown labDocument markdown={lab.markdown ?? ""}
          language={displayLanguage} documentUrl={getLearningDocumentUrl(certificationId, "labs", lab.id, language)}
          onNavigate={onNavigate} onOutlineChange={setHeadings}/>
        <div className="lab-document-footer">
          <Button onClick={openPractice} icon="labs">{t("Mở phần thực hành")}</Button>
          {practiceCount > 0 && <Button onClick={() => onNavigate({ section: "practice", practiceScope: { kind: "lab", id: lab.id } })}>
            {t("Luyện {0} câu theo lab", practiceCount)}
          </Button>}
        </div>
        <nav className="lab-reader-pagination" aria-label={t("Chuyển lab")}>
          {previous && <LabLink className="lab-pagination-link" target={labTarget(certificationId, previous.id)} onNavigate={onNavigate}>
            <small><Icon name="left" size={14}/>{t("Lab trước")}</small><strong>{previous.title}</strong>
          </LabLink>}
          {next && <LabLink className="lab-pagination-link" target={labTarget(certificationId, next.id)} onNavigate={onNavigate}>
            <small>{t("Lab tiếp theo")}<Icon name="right" size={14}/></small><strong>{next.title}</strong>
          </LabLink>}
        </nav>
      </article>
    </div>
  </div>;
}

function ReaderNavigation({ certificationId, groups, lab, module, onNavigate }: Pick<Props, "certificationId" | "groups" | "lab" | "module" | "onNavigate">) {
  const t = useUiText();
  return <>
    {groups.map((group) => <details key={group.module.id} open={group.module.id === module?.id ? true : undefined}>
      <summary>{group.module.title}</summary>
      <ul>{group.labs.map((item) => <li key={item.id}>
        <LabLink target={labTarget(certificationId, item.id)} current={item.id === lab.id} onNavigate={onNavigate}>
          {item.publication?.type === "integration" && <Icon name="theory" size={13}/>}
          <span>{item.title}</span>
        </LabLink>
      </li>)}</ul>
    </details>)}
    {lab.publication?.type === "capstone" && <p className="lab-nav-current" aria-current="page">{t("Dự án tổng hợp")}</p>}
  </>;
}

function Outline({ headings, current, onPractice }: { headings: MarkdownHeading[]; current?: MarkdownHeading; onPractice: () => void }) {
  const t = useUiText();
  const activeIndex = headings.findIndex(({ id }) => id === current?.id);
  const parent = current?.nested ? headings.slice(0, activeIndex).findLast((entry) => !entry.nested) : undefined;
  const hasSections = headings.some((entry) => !entry.nested);
  const visible = headings.filter((entry) => !hasSections || !entry.nested || entry.id === current?.id);
  return <>
    <ul className="lab-outline">{visible.map(({ id, title, nested }) => <li key={id} data-nested={nested || undefined}
      data-active-parent={parent?.id === id || undefined}>
      <a href={`#${id}`} aria-current={current?.id === id ? "location" : undefined}>{title}</a>
    </li>)}</ul>
    <div className="lab-outline-links"><Button variant="quiet" icon="labs" onClick={onPractice}>{t("Mở phần thực hành")}</Button></div>
  </>;
}
