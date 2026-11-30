import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/hub-ui";
import { lessonContentInput } from "./content-customizations";
import type { LessonContentInput } from "./content-customizations";
import type { TheoryLesson } from "./domain";
import type { LearningLab } from "./saa-data";
import { LearningMarkdown } from "./learning-markdown";
import type { MarkdownHeading } from "./learning-markdown";
import type { NavigationTarget } from "./workspace-navigation";

export function LessonContentEditor({ lesson, labs, url, markdownOverride, onOutlineChange, onNavigate, onSave, onReset }: {
  lesson: TheoryLesson;
  labs: LearningLab[];
  url?: string;
  markdownOverride?: string;
  onOutlineChange: (headings: MarkdownHeading[]) => void;
  onNavigate: (target: NavigationTarget) => void;
  onSave: (value: LessonContentInput) => Promise<void>;
  onReset?: () => Promise<void>;
}) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ attempt: number; markdown: string | null }>();
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const titleInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) titleInput.current?.focus();
  }, [editing]);

  useEffect(() => {
    if (!url || markdownOverride !== undefined) return;
    const controller = new AbortController();
    async function load(contentUrl: string) {
      try {
        const response = await fetch(contentUrl, { signal: controller.signal });
        if (!response.ok || response.headers.get("content-type")?.includes("text/html")) throw new Error("Lesson unavailable.");
        const markdown = await response.text();
        if (!controller.signal.aborted) setResult({ attempt, markdown });
      } catch {
        if (!controller.signal.aborted) setResult({ attempt, markdown: null });
      }
    }
    void load(url);
    return () => controller.abort();
  }, [url, markdownOverride, attempt]);

  const loading = Boolean(url && markdownOverride === undefined && result?.attempt !== attempt);
  const unavailable = Boolean(url && markdownOverride === undefined && result?.attempt === attempt && result.markdown === null);
  const markdown = markdownOverride ?? (result?.attempt === attempt ? result.markdown ?? "" : "");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    const body = String(fields.get("markdown") ?? "");
    const parsed = lessonContentInput.safeParse({
      title: fields.get("title"),
      durationMinutes: Number(fields.get("duration")),
      objective: fields.get("objective"),
      markdown: body === markdown ? markdownOverride : body,
      relatedLabIds: fields.getAll("labId"),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setPending(true);
    setError("");
    try {
      await onSave(parsed.data);
      setEditing(false);
      setMessage("Đã lưu bài lý thuyết.");
    } catch {
      setError("Không thể lưu bài lý thuyết. Hãy thử lại.");
    } finally {
      setPending(false);
    }
  }

  async function reset() {
    if (!onReset || pending || !window.confirm("Khôi phục nội dung và thông tin gốc của bài học này?")) return;
    setPending(true);
    setError("");
    setMessage("");
    try {
      await onReset();
      setMessage("Đã khôi phục bài học.");
    } catch {
      setError("Không thể khôi phục bài học. Hãy thử lại.");
    } finally {
      setPending(false);
    }
  }

  return <section id="lesson-content" className="lesson-content" tabIndex={-1}>
    <div className="lesson-section-heading">
      <h2>Nội dung bài học</h2>
      {!editing && <div className="hub-actions">
        <Button disabled={loading || pending} onClick={() => { setError(""); setMessage(""); setEditing(true); }}>Sửa bài lý thuyết</Button>
        {onReset && <Button variant="quiet" disabled={pending} onClick={() => void reset()}>Khôi phục bài gốc</Button>}
      </div>}
    </div>
    {message && <p role="status" className="mt-2 text-sm text-success">{message}</p>}
    {error && <p role="alert" className="hub-alert mt-2">{error}</p>}
    {editing ? <form aria-label="Chỉnh sửa bài lý thuyết" onSubmit={save} className="hub-form hub-content-form mt-3 rounded-xl border border-line bg-surface">
      <label>Tên bài học<input ref={titleInput} name="title" required maxLength={160} defaultValue={lesson.title}/></label>
      <label>Thời lượng (phút)<input name="duration" type="number" min={5} max={240} required defaultValue={lesson.durationMinutes}/></label>
      <label className="hub-form-wide">Mục tiêu học tập<textarea name="objective" rows={3} maxLength={2000} defaultValue={lesson.objective}/></label>
      <label className="hub-form-wide">Nội dung Markdown<textarea name="markdown" rows={14} maxLength={50000} defaultValue={markdown} spellCheck={false}/></label>
      {labs.length > 0 && <fieldset className="hub-form-wide rounded-lg border border-line p-3">
        <legend className="px-1 text-sm font-semibold">Lab liên quan</legend>
        <div className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
          {labs.map((lab) => <label key={lab.id} className="hub-form-checkbox">
            <input type="checkbox" name="labId" value={lab.id} defaultChecked={lesson.relatedLabIds.includes(lab.id)} />
            {lab.title}
          </label>)}
        </div>
      </fieldset>}
      <div className="hub-actions hub-form-wide">
        <Button type="submit" variant="primary" disabled={pending}>{pending ? "Đang lưu…" : "Lưu bài lý thuyết"}</Button>
        <Button disabled={pending} onClick={() => { setError(""); setEditing(false); }}>Hủy</Button>
      </div>
    </form> : loading ? <p role="status">Đang tải bài học…</p> : unavailable ? <div className="hub-actions">
      <p role="status">Không tải được nội dung bài học.</p>
      <Button onClick={() => setAttempt((current) => current + 1)}>Thử tải lại</Button>
    </div> : markdown.trim() ? <LearningMarkdown markdown={markdown} documentUrl={url} onNavigate={onNavigate} onOutlineChange={onOutlineChange}/>
    : <p className="lesson-note-empty">Bài học chưa có nội dung.</p>}
  </section>;
}
