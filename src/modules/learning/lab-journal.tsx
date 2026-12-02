import { useState } from "react";
import type { FormEvent } from "react";
import { Button, Icon, ViewHeading } from "@/components/hub-ui";
import type { LearningMaterial } from "../certifications/domain";
import { LabMaterials } from "../materials/lab-materials";
import type { NewMaterialInput } from "../materials/material-form";
import { labJournalInput } from "./content-customizations";
import type { ContentEdit, LabJournalInput } from "./content-customizations";
import { LabLink } from "./lab-link";
import { labEvidence } from "./lab-progress";
import type { LabProgress } from "./lab-progress";
import { labDashboardId, labJournalTarget, labTarget } from "./lab-routes";
import { LearningMarkdown } from "./learning-markdown";
import type { LearningLab } from "./saa-data";
import { formatStudyDate } from "./study-plan";
import type { NavigationTarget } from "./workspace-navigation";
import { useUiText, useWebsiteLocale } from "./website-language-context";

export function LabJournalView({ certificationId, navigationTitle, labs, itemId, progress, materials, edits, onSave, onNavigate, onUpload, onLink }: {
  certificationId: string;
  navigationTitle: string;
  labs: LearningLab[];
  itemId?: string;
  progress: LabProgress;
  materials: LearningMaterial[];
  edits: ContentEdit[];
  onSave: (id: string, data: LabJournalInput) => Promise<void>;
  onNavigate: (target: NavigationTarget) => void;
  onUpload: (input: NewMaterialInput, labId: string) => Promise<void>;
  onLink: (id: string, labId?: string, previousLabId?: string) => Promise<void>;
}) {
  const t = useUiText();
  const locale = useWebsiteLocale();
  const selected = labs.find(({ id }) => id === itemId);
  const recent = labs.filter((lab) => lab.journal?.trim() || labEvidence(progress, lab) || materials.some(({ labId }) => labId === lab.id))
    .sort((a, b) => (b.journalDate ?? "").localeCompare(a.journalDate ?? ""));
  const publishedProgressIds = new Set(labs.flatMap(({ id, publication }) => [id, publication?.previousProgressId]));
  const archived = Object.values(progress).filter((record) => record.kind === "study"
    ? !record.id.startsWith("module-") && record.complete
    : record.kind === "validation" && record.data && !publishedProgressIds.has(record.id));
  const evidence = selected && labEvidence(progress, selected);
  const oldSource = selected && edits.find((edit) => edit.kind === "lab" && edit.id === selected.id);
  return <div className="lab-journal lab-program">
    <LabLink className="lab-back" target={labTarget(certificationId, labDashboardId)} onNavigate={onNavigate}><Icon name="left" size={15}/>{navigationTitle}</LabLink>
    <ViewHeading title={t("Nhật ký thực hành")}>{t("Lưu thao tác, lệnh đã chạy và kết quả của bạn theo từng lab.")}</ViewHeading>
    <label className="lab-journal-select">{t("Lab liên quan")}
      <select value={selected?.id ?? ""} onChange={(event) => onNavigate(labJournalTarget(certificationId, event.currentTarget.value || undefined))}>
        <option value="">{t("Chọn một lab")}</option>
        {labs.map((lab) => <option key={lab.id} value={lab.id}>{lab.title}</option>)}
      </select>
    </label>
    {selected ? <article className="hub-panel lab-journal-entry" id={`hub-item-lab-journal-${selected.id}`} tabIndex={-1}>
      <header>
        <h2>{selected.title}</h2>
        {selected.publication && <LabLink className="lab-action" target={labTarget(certificationId, selected.id)} onNavigate={onNavigate}>{t("Mở tài liệu lab")}</LabLink>}
      </header>
      {selected.journalDate && <time dateTime={selected.journalDate}>{formatStudyDate(selected.journalDate, locale)}</time>}
      <JournalEntry key={selected.id} lab={selected} onSave={onSave} onNavigate={onNavigate}/>
      {evidence && <section className="lab-journal-evidence">
        <h3>{t("Bằng chứng xác nhận")}</h3>
        <p className="lab-eyebrow">{t(evidence.mode === "sandbox" ? "Sandbox đã tự xác nhận" : "Mô phỏng đã tự xác nhận")}</p>
        <p>{evidence.evidence}</p>
        {evidence.inventory && <><h4>{t("Tài nguyên thực tế")}</h4><p>{evidence.inventory}</p></>}
        {evidence.decision && <><h4>{t("Nhật ký quyết định kiến trúc")}</h4><p>{evidence.decision}</p></>}
      </section>}
      {oldSource?.kind === "lab" && <details className="lab-journal-evidence">
        <summary>{t("Nội dung cá nhân đã lưu trước đây")}</summary>
        <h3>{oldSource.data.title}</h3>
        <p>{oldSource.data.objective}</p>
        {oldSource.data.sourceUrl && <a href={oldSource.data.sourceUrl} target="_blank" rel="noreferrer">{t("Mở bài học nguồn")}</a>}
        {oldSource.data.scenario && <p>{oldSource.data.scenario}</p>}
        {oldSource.data.steps.length > 0 && <ol>{oldSource.data.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>}
        {oldSource.data.markdown && <LearningMarkdown markdown={oldSource.data.markdown} onNavigate={onNavigate}/>}
      </details>}
      <LabMaterials title={selected.title} materials={materials.filter(({ labId }) => labId === selected.id)}
        availableMaterials={materials.filter(({ labId }) => !labId)} onUpload={(input) => onUpload(input, selected.id)}
        onAttach={(id) => onLink(id, selected.id)} onDetach={(id) => onLink(id, undefined, selected.id)}/>
    </article> : recent.length ? <section className="lab-module-list" aria-label={t("Các lab có ghi chép")}>
      {recent.map((lab) => <LabLink key={lab.id} className="hub-panel lab-journal-row" target={labJournalTarget(certificationId, lab.id)} onNavigate={onNavigate}>
        <span><strong>{lab.title}</strong>{lab.journalDate && <small>{formatStudyDate(lab.journalDate, locale)}</small>}</span><Icon name="right" size={16}/>
      </LabLink>)}
    </section> : <p className="hub-panel lab-journal-empty">{t("Chọn lab để ghi lại buổi thực hành đầu tiên.")}</p>}
    {!selected && archived.length > 0 && <details className="hub-panel lab-journal-empty">
      <summary>{t("Dữ liệu từ lộ trình cũ")}</summary>
      <ul>{archived.map((record) => <li key={`${record.kind}:${record.id}`}>
        <strong>{record.id}</strong>
        {record.kind === "study" && <p>{t("Đã học lý thuyết")}</p>}
        {record.kind === "validation" && record.data && <div className="lab-journal-evidence">
          <p className="lab-eyebrow">{t(record.data.mode === "sandbox" ? "Sandbox đã tự xác nhận" : "Mô phỏng đã tự xác nhận")}</p>
          <p>{record.data.evidence}</p>
          {record.data.inventory && <p>{record.data.inventory}</p>}
          {record.data.decision && <p>{record.data.decision}</p>}
        </div>}
      </li>)}</ul>
    </details>}
  </div>;
}

function JournalEntry({ lab, onSave, onNavigate }: {
  lab: LearningLab;
  onSave: (id: string, data: LabJournalInput) => Promise<void>;
  onNavigate: (target: NavigationTarget) => void;
}) {
  const t = useUiText();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const parsed = labJournalInput.safeParse({ markdown: form.get("markdown"), date: form.get("date") || undefined });
    if (!parsed.success) {
      setError("Kiểm tra ngày và nội dung nhật ký.");
      return;
    }
    setBusy(true);
    setError("");
    try { await onSave(lab.id, parsed.data); setEditing(false); }
    catch { setError("Không lưu được nhật ký. Hãy thử lại."); }
    finally { setBusy(false); }
  }

  return <section className="lab-journal-notes">
    <div className="hub-actions">
      <h3>{t("Ghi chép triển khai")}</h3>
      {!editing && <Button onClick={() => setEditing(true)}>{t(lab.journal?.trim() ? "Sửa nhật ký" : "Ghi nhật ký")}</Button>}
    </div>
    {editing ? <form className="hub-form" aria-label={t("Ghi nhật ký lab")} onSubmit={(event) => void save(event)}>
      <label>{t("Ngày thực hành")}<input type="date" name="date" defaultValue={lab.journalDate}/></label>
      <label className="hub-form-wide">{t("Ghi chép triển khai (Markdown)")}
        <textarea autoFocus name="markdown" rows={9} maxLength={50_000} defaultValue={lab.journal}
          placeholder={t("Thao tác · Lệnh đã chạy · Lỗi · Cách xử lý · Bằng chứng · Điều học được")}/>
      </label>
      {error && <p className="hub-alert hub-form-wide" role="alert">{t(error)}</p>}
      <div className="hub-actions hub-form-wide">
        <Button variant="primary" type="submit" disabled={busy}>{t("Lưu nhật ký")}</Button>
        <Button onClick={() => { setEditing(false); setError(""); }} disabled={busy}>{t("Hủy")}</Button>
      </div>
    </form> : lab.journal?.trim() ? <LearningMarkdown markdown={lab.journal} onNavigate={onNavigate}/>
      : <p>{t("Chưa có ghi chép.")}</p>}
  </section>;
}
