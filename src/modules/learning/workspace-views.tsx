import { useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent, ReactNode } from "react";
import { z } from "zod";
import type { Certification, ExamResult, Flashcard } from "../certifications/domain";
import { CertificationBadge } from "../certifications/certification-badge";
import { progressPercent } from "./dashboard";
import type { LearningProgress } from "./dashboard";
import type { TheoryModule } from "./domain";
import { getLessonNote, groupModuleLessons } from "./domain";
import { formatStudyDate, studyTaskInputSchema } from "./study-plan";
import type { StudyTask } from "./study-plan";
import { foldSearchText } from "./workspace-navigation";
import type { NavigationTarget } from "./workspace-navigation";
import { Button, EmptyState, Icon, ViewHeading } from "@/components/hub-ui";
import { useUiText, useWebsiteLocale } from "./website-language-context";

export function CertificationsView({ certifications, activeId, onOpen, onEdit, onToggleForm, form, formOpen }: {
  certifications: Certification[];
  activeId: string;
  onOpen: (id: string) => void;
  onEdit: (item: Certification) => void;
  onToggleForm: () => void;
  form: ReactNode;
  formOpen: boolean;
}) {
  const t = useUiText();
  return <div className="hub-section-stack">
    <ViewHeading title={t("Chứng chỉ")} actions={<Button variant="primary" icon="plus" aria-expanded={formOpen} onClick={onToggleForm}>{t("Thêm chứng chỉ")}</Button>}>{t("Quản lý không gian học tập riêng cho từng chứng chỉ.")}</ViewHeading>
    {form}
    <div className="hub-panel hub-records">
      <div className="hub-panel-heading"><div><h2>{t("Chứng chỉ của tôi")}</h2><p>{certifications.length}{" "}{t("chứng chỉ")}</p></div></div>
      <ul>{certifications.map((item) => <li key={item.id} className="hub-record hub-certification-record">
        <CertificationBadge certificationId={item.id}/>
        <div className="hub-record-copy"><h3>{item.name}</h3><p>{[item.vendor, item.level, item.examCode].filter(Boolean).join(" · ")}</p></div>
        {item.id === activeId && <span className="hub-tag">{t("Đang học")}</span>}
        <div className="hub-actions">
          {!item.isBuiltIn && <Button variant="quiet" aria-label={t("Sửa {0}", item.name)} onClick={() => onEdit(item)}>{t("Sửa")}</Button>}
          <Button variant="quiet" aria-label={t("Mở {0}", item.name)} onClick={() => onOpen(item.id)}>{t("Mở")}{" "}<Icon name="arrow" size={15}/></Button>
        </div>
      </li>)}</ul>
    </div>
  </div>;
}

export function KnowledgeView({ modules, notes, onNavigate }: {
  modules: TheoryModule[];
  notes: Record<string, string>;
  onNavigate: (target: NavigationTarget) => void;
}) {
  const t = useUiText();
  const [query, setQuery] = useState("");
  const search = foldSearchText(query.trim());
  const sections = modules.map((module) => {
    const topics = groupModuleLessons(module).map((topic) => ({
      ...topic,
      lessons: topic.lessons.filter((lesson) => !search || foldSearchText(
        `${lesson.title} ${module.title} ${module.summary} ${topic.title} ${lesson.objective} ${getLessonNote(notes, lesson.id)}`,
      ).includes(search)),
    })).filter((topic) => topic.lessons.length > 0);
    return { module, topics, count: topics.reduce((total, topic) => total + topic.lessons.length, 0) };
  }).filter(({ count }) => !search || count > 0);
  const lessonCount = sections.reduce((total, section) => total + section.count, 0);

  return <div className="hub-section-stack">
    <ViewHeading title={t("Kho kiến thức")}>{t("Tra cứu mục tiêu bài học và ghi chú của chứng chỉ đang học.")}</ViewHeading>
    {modules.length ? <section className="hub-panel hub-records" aria-label={t("Chỉ mục bài học")}>
      <div className="hub-panel-heading"><div><h2>{t("Module và bài học")}</h2><p role="status">{sections.length} module · {lessonCount}{" "}{t("bài")}</p></div><label className="hub-inline-search"><Icon name="search" size={16}/><input type="search" value={query} maxLength={140} onChange={(event) => setQuery(event.target.value)} placeholder={t("Lọc bài học...")} aria-label={t("Lọc bài học và ghi chú")}/></label></div>
      {sections.length ? sections.map(({ module, topics, count }) => (
        <details key={`${module.id}:${search}`} className="knowledge-module" open={Boolean(search)}>
          <summary>
            <h3 className="hub-record">
              <span className="hub-tile"><Icon name="theory"/></span>
              <span className="hub-record-copy">
                <span className="block text-sm font-semibold">{module.title}</span>
                {module.summary && <span className="knowledge-module-description">{module.summary}</span>}
              </span>
              <span className="knowledge-module-count">{count}{" "}{t("bài")}</span>
              <Icon name="down" size={16}/>
            </h3>
          </summary>
          {topics.map((topic) => <div key={topic.id} className="knowledge-topic">
            {topic.title && <h4>{topic.title}</h4>}
            <ul>{topic.lessons.map((lesson) => <li key={lesson.id} className="hub-record">
              <div className="hub-record-copy">
                <h5 className="text-sm font-semibold">{lesson.title}</h5>
                <p>{lesson.durationMinutes}{" "}{t("phút")}</p>
                <p className="hub-note-excerpt">{notePreview(getLessonNote(notes, lesson.id), lesson.objective)}</p>
              </div>
              <Button variant="quiet" onClick={() => onNavigate({ section: "theory", itemId: lesson.id })} aria-label={t("Mở bài học {0}", lesson.title)}>{t("Mở")}{" "}<Icon name="arrow" size={15}/></Button>
            </li>)}</ul>
          </div>)}
          {!topics.length && <p className="hub-record text-xs text-muted">{t("Module này chưa có bài học.")}</p>}
        </details>
      )) : <EmptyState icon="search" title={t("Không tìm thấy bài học")}>{t("Thử từ khóa khác hoặc xóa bộ lọc.")}</EmptyState>}
    </section> : <EmptyState icon="knowledge" title={t("Kho kiến thức chưa có bài học")} action={<Button onClick={() => onNavigate({ section: "theory" })}>{t("Mở lộ trình học")}</Button>}>{t("Thêm module và bài học để bắt đầu xây kho kiến thức.")}</EmptyState>}
  </div>;
}

function notePreview(note: string | undefined, objective: string) {
  const text = note?.trim() || objective;
  return text.length > 240 ? `${text.slice(0, 240).trimEnd()}…` : text;
}

const flashcardInput = z.object({
  front: z.string().trim().min(1, "Nhập câu hỏi cho mặt trước.").max(10_000),
  back: z.string().trim().min(1, "Nhập câu trả lời cho mặt sau.").max(10_000),
});

export function FlashcardsView({ cards, selectedId, onSave, onDelete }: {
  cards: Flashcard[];
  selectedId?: string;
  onSave: (value: z.infer<typeof flashcardInput>, previous?: Flashcard) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const t = useUiText();
  const [selected, setSelected] = useState(selectedId);
  const [revealed, setRevealed] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Flashcard>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const current = cards.find((card) => card.id === selected) ?? cards[0];
  const index = cards.findIndex((card) => card.id === current?.id);

  function move(offset: number) {
    setSelected(cards[index + offset]?.id);
    setRevealed(false);
    setConfirmDelete(false);
  }

  function openForm(card?: Flashcard) {
    setEditing(card);
    setError("");
    setConfirmDelete(false);
    setFormOpen(true);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = flashcardInput.safeParse({ front: form.get("front"), back: form.get("back") });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Thông tin thẻ không hợp lệ."); return; }
    setBusy(true);
    setError("");
    try { await onSave(parsed.data, editing); setFormOpen(false); setRevealed(false); }
    catch { setError("Không thể lưu thẻ. Vui lòng thử lại."); }
    finally { setBusy(false); }
  }

  async function remove() {
    if (!current) return;
    setBusy(true);
    setError("");
    try { await onDelete(current.id); setConfirmDelete(false); setRevealed(false); }
    catch { setError("Không thể xóa thẻ. Vui lòng thử lại."); }
    finally { setBusy(false); }
  }

  return <div className="hub-section-stack">
    <ViewHeading title="Flashcards" actions={<Button variant="primary" icon="plus" disabled={busy} aria-expanded={formOpen} onClick={() => formOpen ? setFormOpen(false) : openForm()}>{t("Thêm thẻ")}</Button>}>{t("Ghi nhớ kiến thức bằng bộ thẻ của chứng chỉ đang học.")}</ViewHeading>
    {error && <p className="hub-alert" role="alert">{t(error)}</p>}
    {formOpen && <form key={editing?.id ?? "new"} className="hub-panel hub-form" onSubmit={(event) => void save(event)}>
      <h2>{editing ? t("Sửa thẻ") : t("Thẻ mới")}</h2>
      <label>{t("Mặt trước")}<textarea name="front" rows={2} maxLength={10_000} required defaultValue={editing?.front}/></label>
      <label>{t("Mặt sau")}<textarea name="back" rows={3} maxLength={10_000} required defaultValue={editing?.back}/></label>
      <div className="hub-actions"><Button type="submit" variant="primary" disabled={busy}>{busy ? t("Đang lưu…") : t("Lưu thẻ")}</Button><Button disabled={busy} onClick={() => { setFormOpen(false); setError(""); }}>{t("Hủy")}</Button></div>
    </form>}
    {current ? <section className="hub-panel hub-flashcard" id={`hub-item-${current.id}`} tabIndex={-1} aria-label={t("Thẻ đang ôn")}>
      <div className="hub-panel-heading"><div><h2>{t("Ôn thẻ")}</h2><p>{index + 1}/{cards.length}{" "}{t("thẻ")}</p></div><Button variant="quiet" disabled={busy} onClick={() => openForm(current)}>{t("Sửa thẻ")}</Button></div>
      <div className="hub-flashcard-content"><span className="hub-tag">{revealed ? t("Mặt sau") : t("Mặt trước")}</span><p aria-live="polite">{revealed ? current.back : current.front}</p><Button icon="flashcards" onClick={() => setRevealed(!revealed)} aria-pressed={revealed}>{revealed ? t("Xem câu hỏi") : t("Hiện câu trả lời")}</Button></div>
      <div className="hub-panel-heading"><Button disabled={index === 0 || busy} onClick={() => move(-1)}>{t("Thẻ trước")}</Button><Button disabled={index === cards.length - 1 || busy} onClick={() => move(1)}>{t("Thẻ sau")}</Button></div>
      <div className="hub-actions hub-flashcard-delete">{confirmDelete ? <><span>{t("Xóa thẻ này?")}</span><Button disabled={busy} onClick={() => void remove()}>{t("Xác nhận xóa")}</Button><Button disabled={busy} variant="quiet" onClick={() => setConfirmDelete(false)}>{t("Giữ thẻ")}</Button></> : <Button variant="quiet" disabled={busy} onClick={() => setConfirmDelete(true)}>{t("Xóa thẻ")}</Button>}</div>
    </section> : !formOpen && <EmptyState icon="flashcards" title={t("Chưa có thẻ ôn tập")} action={<Button icon="plus" onClick={() => openForm()}>{t("Tạo thẻ đầu tiên")}</Button>}>{t("Tạo một câu hỏi ngắn và câu trả lời để tự kiểm tra kiến thức.")}</EmptyState>}
  </div>;
}

export function PlannerView({ tasks, onSave }: { tasks: StudyTask[]; onSave: (tasks: StudyTask[]) => Promise<void> }) {
  const t = useUiText();
  const locale = useWebsiteLocale();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const orderedTasks = [...tasks].sort((left, right) => Number(left.done) - Number(right.done) || left.date.localeCompare(right.date));

  async function save(next: StudyTask[]) {
    setBusy(true);
    setError("");
    try { await onSave(next); return true; }
    catch { setError("Không thể cập nhật kế hoạch. Vui lòng thử lại."); return false; }
    finally { setBusy(false); }
  }

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const parsed = studyTaskInputSchema.safeParse({ title: fields.get("title"), date: fields.get("date") });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Kiểm tra thông tin buổi học."); return; }
    if (await save([...tasks, { ...parsed.data, id: crypto.randomUUID(), done: false }])) form.reset();
  }

  return <div className="hub-section-stack">
    <ViewHeading title={t("Kế hoạch học")}>{t("Chọn ngày, đặt mục tiêu và theo dõi từng buổi học.")}</ViewHeading>
    {error && <p role="alert" className="hub-alert">{t(error)}</p>}
    <form className="hub-panel hub-form hub-plan-form" onSubmit={(event) => void add(event)}>
      <h2>{t("Thêm buổi học")}</h2>
      <label>{t("Nội dung buổi học")}<input name="title" required maxLength={160} placeholder={t("Ví dụ: Ôn lại module đầu tiên")}/></label>
      <label>{t("Ngày học")}<input name="date" type="date" required/></label>
      <Button type="submit" variant="primary" disabled={busy} icon="plus">{busy ? t("Đang lưu…") : t("Thêm buổi học")}</Button>
    </form>
    {orderedTasks.length ? <section className="hub-panel hub-records" aria-labelledby="study-plan-items">
      <div className="hub-panel-heading"><div><h2 id="study-plan-items">{t("Lịch học")}</h2><p>{tasks.filter((task) => task.done).length}/{tasks.length}{" "}{t("buổi hoàn thành")}</p></div></div>
      <ul>{orderedTasks.map((task) => <li className="hub-record" key={task.id} id={`hub-item-${task.id}`} tabIndex={-1}>
        <input type="checkbox" checked={task.done} disabled={busy} aria-label={t("Hoàn thành {0}", task.title)} onChange={() => void save(tasks.map((item) => item.id === task.id ? { ...item, done: !item.done } : item))}/>
        <div className="hub-record-copy"><h3>{task.title}</h3><p><time dateTime={task.date}>{formatStudyDate(task.date, locale)}</time>{task.done ? t(" · Đã hoàn thành") : ""}</p></div>
        <Button variant="quiet" disabled={busy} aria-label={t("Xóa buổi học {0}", task.title)} onClick={() => { if (window.confirm(t("Xóa buổi học “{0}”?", task.title))) void save(tasks.filter((item) => item.id !== task.id)); }}>{t("Xóa")}</Button>
      </li>)}</ul>
    </section> : <EmptyState icon="planner" title={t("Lịch học còn trống")}>{t("Thêm một buổi học để đưa mục tiêu tiếp theo lên trang tổng quan.")}</EmptyState>}
  </div>;
}

export function AnalyticsView({ progress, history }: { progress: LearningProgress; history: ExamResult[] }) {
  const t = useUiText();
  const locale = useWebsiteLocale();
  const metrics = [
    { label: "Lab", count: progress.labs },
    { label: "Câu hỏi đã luyện", count: progress.questions },
  ];
  return <div className="hub-section-stack">
    <ViewHeading title={t("Phân tích học tập")}>{t("Theo dõi hoạt động thực tế đã lưu cho chứng chỉ đang học.")}</ViewHeading>
    <div className="hub-panel hub-analytics">
      <h2>{t("Tiến độ theo hoạt động")}</h2>
      {metrics.map(({ label, count }) => <div className="hub-analytics-meter" key={t(label)}>
        <div><span>{t(label)}</span><strong>{count.total ? `${count.complete}/${count.total} · ${progressPercent(count)}%` : t("Chưa có nội dung")}</strong></div>
        {count.total > 0 && <progress aria-label={t(label)} value={count.complete} max={count.total}/>}
      </div>)}
    </div>
    {history.length ? <section className="hub-panel hub-records" aria-labelledby="history-title">
      <div className="hub-panel-heading"><div><h2 id="history-title">{t("Lịch sử thi mô phỏng")}</h2><p>{history.length}{" "}{t("lượt thi")}</p></div></div>
      <ul>{history.map((result) => <li key={result.id} className="hub-record"><span className="hub-tile"><Icon name="exam"/></span><div className="hub-record-copy"><h3><time dateTime={result.completedAt}>{new Date(result.completedAt).toLocaleString(locale)}</time></h3><p>{result.correct}/{result.total}{" "}{t("câu đúng · Kết quả mô phỏng")}</p></div><strong className="hub-result-value">{result.percentage}%</strong></li>)}</ul>
    </section> : <EmptyState icon="analytics" title={t("Chưa có lượt thi mô phỏng")}>{t("Lịch sử và điểm sẽ xuất hiện sau khi bạn nộp bài thi thử.")}</EmptyState>}
  </div>;
}

const darkScheme = "(prefers-color-scheme: dark)";

function subscribeToColorScheme(onChange: () => void) {
  const media = window.matchMedia(darkScheme);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function SettingsView({ theme, pending, onSetTheme, onExport, onImport }: {
  theme: "light" | "dark" | undefined;
  pending: boolean;
  onSetTheme: (theme: "light" | "dark") => void;
  onExport: () => void;
  onImport: (file: File) => void;
}) {
  const t = useUiText();
  const input = useRef<HTMLInputElement>(null);
  const prefersDark = useSyncExternalStore(subscribeToColorScheme, () => window.matchMedia(darkScheme).matches, () => false);
  const effectiveTheme = theme ?? (prefersDark ? "dark" : "light");
  return <div className="hub-section-stack">
    <ViewHeading title={t("Cài đặt")}>{t("Điều chỉnh giao diện và quản lý dữ liệu học tập trên thiết bị.")}</ViewHeading>
    <section className="hub-panel hub-settings-panel" aria-labelledby="appearance-title">
      <div><h2 id="appearance-title">{t("Giao diện")}</h2><p>{t("Chọn chế độ hiển thị cho không gian học tập.")}</p></div>
      <div className="hub-actions"><Button icon="sun" aria-pressed={effectiveTheme === "light"} onClick={() => onSetTheme("light")}>{t("Sáng")}</Button><Button icon="moon" aria-pressed={effectiveTheme === "dark"} onClick={() => onSetTheme("dark")}>{t("Tối")}</Button></div>
    </section>
    <section className="hub-panel hub-settings-panel" aria-labelledby="backup-title">
      <div><h2 id="backup-title">{t("Sao lưu và khôi phục")}</h2><p>{t("Dữ liệu lưu trong trình duyệt này. Tệp sao lưu có thể chứa nhật ký lab, tài liệu và ghi chú riêng tư.")}</p></div>
      <div className="hub-actions"><Button icon="download" disabled={pending} onClick={onExport}>{t("Xuất bản sao lưu")}</Button><Button icon="upload" disabled={pending} onClick={() => input.current?.click()}>{t("Nhập bản sao lưu")}</Button></div>
      <input ref={input} type="file" accept=".json,application/json" hidden disabled={pending} onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (file) onImport(file);
      }}/>
      {pending && <p role="status">{t("Đang xử lý bản sao lưu…")}</p>}
    </section>
  </div>;
}
