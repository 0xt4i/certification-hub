import type { LearningLab } from "./saa-data";
import type { LabModule, LabProgram } from "./lab-program-schema";
import type { LabProgress, LabProgressRecord } from "./lab-progress";
import type { NavigationTarget } from "./workspace-navigation";
import { Button, Icon, ViewHeading } from "@/components/hub-ui";
import { learningAssetRoot } from "./content-registry";
import { labIsComplete, labStatus, theoryModuleDone } from "./lab-progress";
import { labDashboardId, labJournalTarget, labModuleId, labModuleTarget, labTarget, publishedLabId } from "./lab-routes";
import { LabLink } from "./lab-link";
import { LabReader } from "./lab-reader";
import { LearningMarkdown } from "./learning-markdown";
import { useUiText } from "./website-language-context";

type Props = {
  itemId?: string;
  fragment?: string;
  certificationId: string;
  navigationTitle: string;
  program: LabProgram;
  labs: LearningLab[];
  completed: ReadonlySet<string>;
  progress: LabProgress;
  examCode: string;
  onNavigate: (target: NavigationTarget) => void;
  onRecord: (record: LabProgressRecord) => Promise<void>;
  onPractice: (id: string) => number;
  returnToQuestion?: NavigationTarget["returnToQuestion"];
};

export function LabProgramView(props: Props) {
  const { itemId, certificationId, navigationTitle, program, labs, progress, completed, onNavigate, onRecord } = props;
  const lab = labs.find(({ id }) => id === publishedLabId(certificationId, itemId));
  const labModule = program.modules.find(({ id }) => id === (lab?.publication?.moduleId ?? labModuleId(itemId)));
  if (lab) {
    const groups = program.modules.map((item) => ({
      module: item, labs: labs.filter(({ publication }) => publication?.moduleId === item.id),
    }));
    const sequence = [...groups.flatMap((group) => group.labs), ...labs.filter(({ publication }) => publication?.type === "capstone")];
    const index = sequence.findIndex(({ id }) => id === lab.id);
    return <LabReader key={`${certificationId}:${lab.id}`} certificationId={certificationId} navigationTitle={navigationTitle} sandboxName={program.sandboxName}
      lab={lab} module={labModule} groups={groups} previous={sequence[index - 1]} next={sequence[index + 1]}
      allLabs={labs} completed={completed} progress={progress} fragment={props.fragment} onNavigate={onNavigate}
      onRecord={onRecord} onPractice={props.onPractice} returnToQuestion={props.returnToQuestion}/>;
  }
  return labModule ? <ModuleLabs {...props} module={labModule}/> : <LabDashboard {...props}/>;
}

function LabDashboard({ certificationId, navigationTitle, program, examCode, labs, progress, completed, onNavigate, onRecord }: Props) {
  const t = useUiText();
  const capstone = labs.find(({ publication }) => publication?.type === "capstone");
  const candidates = program.modules.flatMap(({ id }) => labs.filter(({ publication }) => publication?.moduleId === id));
  if (capstone) candidates.push(capstone);
  const complete = (lab: LearningLab) => labIsComplete(progress, completed, lab);
  const ready = candidates.filter((lab) => !complete(lab) && lab.publication?.prerequisites.every((id) =>
    candidates.some((candidate) => candidate.id === id && complete(candidate))));
  const started = Object.values(progress).filter((item) => item.kind === "started")
    .sort((left, right) => right.startedAt.localeCompare(left.startedAt));
  const continuation = started.flatMap(({ id }) => candidates.filter((lab) => lab.id === id && !complete(lab)))[0] ?? ready[0];
  const totalComplete = candidates.filter(complete).length;

  return <div className="lab-program">
    <ViewHeading title={navigationTitle} actions={<LabLink className="lab-action" target={labJournalTarget(certificationId)} onNavigate={onNavigate}>{t("Nhật ký thực hành")}<Icon name="right" size={15}/></LabLink>}>
      {examCode} · {program.title}
    </ViewHeading>
    <section className="lab-program-summary hub-panel" aria-label={t("Tiến độ thực hành")}>
      <div>
        <strong>{t("{0}/{1} lab đã hoàn thành", totalComplete, candidates.length)}</strong>
        <progress value={totalComplete} max={candidates.length} aria-label={t("Tiến độ thực hành")}/>
        <p>{program.description}</p>
        {program.referenceUrl && <a className="lab-back mt-1" href={program.referenceUrl} target="_blank" rel="noreferrer">{t(program.assessmentFormat === "performance" ? "Đề cương chính thức ↗" : "Kiến trúc tham chiếu AWS ↗")}</a>}
      </div>
      {continuation && <div className="lab-continue">
        <LabLink className="lab-action lab-action--primary" target={labTarget(certificationId, continuation.id)} onNavigate={onNavigate}
          onOpen={progress[`started:${continuation.id}`] ? undefined : () => void onRecord({
            kind: "started", id: continuation.id, startedAt: new Date().toISOString(),
          }).catch(() => {})}>
          {t(started.length || totalComplete ? "Tiếp tục thực hành" : "Bắt đầu thực hành")}<Icon name="arrow" size={15}/>
        </LabLink>
        <small>{continuation.title}</small>
      </div>}
    </section>
    <div className="lab-module-grid">
      {program.modules.map((module, index) => {
        const rows = labs.filter(({ publication }) => publication?.moduleId === module.id);
        const done = rows.filter(complete).length;
        return <LabLink key={module.id} className="hub-panel lab-module-card" target={labModuleTarget(certificationId, module.id)} onNavigate={onNavigate}>
          <span className="lab-eyebrow">{t("Module {0}", index + 1)}{module.examWeight && ` · ${t("{0}% đề thi", module.examWeight)}`}</span>
          <h2>{module.title}</h2>
          <p>{module.description}</p>
          <span className="lab-card-foot">
            <span>{t("{0} lab thực hành · 1 lab tích hợp", rows.length - 1)} <strong>{done}/{rows.length}</strong></span>
            <span>{t("Xem các lab")} <Icon name="arrow" size={15}/></span>
          </span>
        </LabLink>;
      })}
    </div>
    {capstone && <section className="hub-panel lab-capstone-card">
      <div><p className="lab-eyebrow">{t("Dự án tổng hợp")}</p><h2>{capstone.title}</h2><p>{t(labStatus(progress, completed, capstone))}</p></div>
      <LabLink className="lab-action" target={labTarget(certificationId, capstone.id)} onNavigate={onNavigate}>{t("Mở dự án tổng hợp")} <Icon name="arrow" size={15}/></LabLink>
    </section>}
  </div>;
}

function ModuleLabs({ certificationId, navigationTitle, module, labs, completed, progress, onNavigate, onRecord }: Props & { module: LabModule }) {
  const t = useUiText();
  const studied = theoryModuleDone(progress, module.id);
  const rows = labs.filter(({ publication }) => publication?.moduleId === module.id);
  return <div className="lab-program">
    <LabLink className="lab-back" target={labTarget(certificationId, labDashboardId)} onNavigate={onNavigate}><Icon name="left" size={15}/>{navigationTitle}</LabLink>
    <ViewHeading title={module.title}>{module.description}</ViewHeading>
    <section className="hub-panel lab-module-intro">
      <LearningMarkdown labDocument markdown={module.markdown} documentUrl={learningAssetRoot + module.documentPath} onNavigate={onNavigate}/>
      <div className="hub-actions">
        {module.theoryUrl && <a className="lab-action" href={module.theoryUrl} rel="noreferrer" target="_blank">{t("Học lý thuyết bên ngoài")} ↗</a>}
        <Button aria-pressed={studied} onClick={() => void onRecord({ kind: "study", id: `module-${module.id}`, complete: !studied }).catch(() => {})}>
          {t(studied ? "Đã học lý thuyết" : "Đánh dấu đã học lý thuyết")}
        </Button>
      </div>
    </section>
    {(["hands-on", "integration"] as const).map((type) => <section key={type} className="lab-module-list" aria-label={t(type === "hands-on" ? "Lab thực hành" : "Lab tích hợp module")}>
      <h2>{t(type === "hands-on" ? "Lab thực hành" : "Lab tích hợp module")}</h2>
      {rows.filter(({ publication }) => publication?.type === type).map((lab) => {
        const status = labStatus(progress, completed, lab);
        const requirements = labs.filter(({ id }) => lab.publication?.prerequisites.includes(id));
        const missing = requirements.filter((item) => !labIsComplete(progress, completed, item)).length;
        const done = labIsComplete(progress, completed, lab);
        const action = t(done ? "Xem lại lab" : status === "Chưa bắt đầu" ? "Bắt đầu lab" : "Tiếp tục lab");
        return <article key={lab.id} className="hub-panel lab-list-card-panel" data-integration={type === "integration" || undefined}>
          <LabLink className="lab-list-card" label={`${lab.title} · ${action}`} target={labTarget(certificationId, lab.id)} onNavigate={onNavigate}
            onOpen={status === "Chưa bắt đầu" ? () => void onRecord({
              kind: "started", id: lab.id, startedAt: new Date().toISOString(),
            }).catch(() => {}) : undefined}>
            <div>
              <h3>{lab.title}</h3><p>{lab.objective}</p>
              <div className="lab-tags">
                <span>{t(lab.difficulty)}</span><span>{t("{0} phút", lab.publication?.estimatedMinutes ?? 0)}</span>
                {lab.services.map((service) => <span key={service}>{service}</span>)}
              </div>
            </div>
            <div className="lab-list-status">
              <strong>{t(status)}</strong>
              {requirements.length > 0 && <small>{missing ? t("Còn {0} điều kiện", missing) : t("Đủ điều kiện")}</small>}
              <span className="lab-action">{action}<Icon name="right" size={15}/></span>
            </div>
          </LabLink>
        </article>;
      })}
    </section>)}
  </div>;
}
