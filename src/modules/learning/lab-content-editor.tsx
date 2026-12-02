import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/hub-ui";
import { labContentInput, labJournalInput } from "./content-customizations";
import type { LabContentInput, LabJournalInput } from "./content-customizations";
import type { LearningLab } from "./saa-data";
import { useUiText } from "./website-language-context";

export function LabContentEditor({ lab, onSave, onCancel, onReset }: {
  lab?: LearningLab;
  onSave: (value: LabContentInput) => Promise<void>;
  onCancel: () => void;
  onReset?: () => Promise<void>;
}) {
  const t = useUiText();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const titleInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleInput.current?.focus();
  }, []);

  async function update(action: () => Promise<void>, failureMessage: string) {
    if (pending) return;
    setError("");
    setPending(true);
    try {
      await action();
    } catch {
      setError(failureMessage);
    } finally {
      setPending(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    const parsed = labContentInput.safeParse({
      title: fields.get("title"),
      sourceUrl: String(fields.get("sourceUrl") ?? "").trim(),
      domain: fields.get("domain"),
      difficulty: fields.get("difficulty"),
      duration: fields.get("duration"),
      services: String(fields.get("services")).split(",").map((service) => service.trim()).filter(Boolean),
      objective: fields.get("objective"),
      scenario: fields.get("scenario"),
      steps: String(fields.get("steps")).split(/\r?\n/).map((step) => step.trim()).filter(Boolean),
      markdown: fields.get("markdown") ?? undefined,
      region: fields.get("region"),
      costNote: fields.get("costNote"),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    await update(() => onSave(parsed.data), "Không thể lưu lab. Hãy thử lại.");
  }

  return <form aria-label={lab ? t("Chỉnh sửa lab") : t("Tạo lab")} onSubmit={save}
    className="hub-form hub-content-form mt-4 rounded-xl border border-line bg-surface">
    <label className="hub-form-wide">{t("Tên lab")}<input ref={titleInput} name="title" required maxLength={160} defaultValue={lab?.title}/></label>
    <label className="hub-form-wide">{t("URL bài học hoặc nguồn tham khảo")}<input name="sourceUrl" type="url" maxLength={2048}
      defaultValue={lab?.sourceUrl} placeholder="https://preporato.com/…"/></label>
    <label>{t("Chủ đề")}<input name="domain" maxLength={120} defaultValue={lab?.domain}/></label>
    <label>{t("Thời lượng dự kiến")}<input name="duration" required maxLength={40} defaultValue={lab?.duration ?? t("{0} phút", 30)}/></label>
    <label>{t("Độ khó")}<select name="difficulty" defaultValue={lab?.difficulty ?? "Cơ bản"}>
      {labContentInput.shape.difficulty.options.map((difficulty) => <option key={difficulty} value={difficulty}>{t(difficulty)}</option>)}
    </select></label>
    <label>{t("Khu vực (không bắt buộc)")}<input name="region" maxLength={100} defaultValue={lab?.region}/></label>
    <label className="hub-form-wide">{t("Dịch vụ hoặc công cụ")}{" "}<span>{t("(phân cách bằng dấu phẩy)")}</span>
      <input name="services" maxLength={2020} defaultValue={lab?.services.join(", ")}/>
    </label>
    <label className="hub-form-wide">{t("Mục tiêu thực hành")}<textarea name="objective" required rows={3} maxLength={2000} defaultValue={lab?.objective}/></label>
    <label className="hub-form-wide">{t("Tình huống")}<textarea name="scenario" rows={4} maxLength={8000} defaultValue={lab?.scenario}/></label>
    <label className="hub-form-wide">{t("Các bước thực hành")}{" "}<span>{t("(mỗi dòng một bước)")}</span>
      <textarea name="steps" rows={8} maxLength={60_060} defaultValue={lab?.steps.join("\n")}/>
    </label>
    <label className="hub-form-wide">{t("Nội dung Markdown")}<textarea name="markdown" rows={8} maxLength={50_000} defaultValue={lab?.markdown} spellCheck={false}/></label>
    <label className="hub-form-wide">{t("Lưu ý chi phí")}<textarea name="costNote" rows={2} maxLength={1000} defaultValue={lab?.costNote}/></label>
    {error && <p role="alert" className="hub-alert hub-form-wide">{t(error)}</p>}
    <div className="hub-actions hub-form-wide">
      <Button type="submit" variant="primary" disabled={pending}>{pending ? t("Đang lưu…") : lab ? t("Lưu lab") : t("Tạo lab")}</Button>
      <Button disabled={pending} onClick={onCancel}>{t("Hủy")}</Button>
      {onReset && <Button variant="quiet" disabled={pending} onClick={() => {
        if (window.confirm(t("Khôi phục nội dung gốc của lab này?"))) void update(onReset, "Không thể khôi phục lab. Hãy thử lại.");
      }}>{t("Khôi phục lab gốc")}</Button>}
    </div>
  </form>;
}

export function LabJournalEditor({ markdown, onSave, onCancel }: {
  markdown?: string;
  onSave: (value: LabJournalInput) => Promise<void>;
  onCancel: () => void;
}) {
  const t = useUiText();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { input.current?.focus(); }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const parsed = labJournalInput.safeParse({ markdown: new FormData(event.currentTarget).get("markdown") });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setPending(true);
    setError("");
    try {
      await onSave(parsed.data);
    } catch {
      setError("Không thể lưu nhật ký lab. Hãy thử lại.");
    } finally {
      setPending(false);
    }
  }

  return <form aria-label={t("Ghi nhật ký lab")} className="hub-form hub-content-form mt-3 rounded-lg border border-line bg-surface" onSubmit={save}>
    <label className="hub-form-wide">{t("Ghi chép triển khai (Markdown)")}<textarea ref={input} name="markdown" rows={10} maxLength={50_000} spellCheck={false} defaultValue={markdown}
        placeholder={t("## Các bước và cấu hình đã dùng\n\n## Kết quả kiểm tra\n\n## Lỗi và cách xử lý\n\n## Điều học được")}/>
    </label>
    {error && <p role="alert" className="hub-alert hub-form-wide">{t(error)}</p>}
    <div className="hub-actions hub-form-wide">
      <Button type="submit" variant="primary" disabled={pending}>{pending ? t("Đang lưu…") : t("Lưu nhật ký")}</Button>
      <Button onClick={onCancel} disabled={pending}>{t("Hủy")}</Button>
    </div>
  </form>;
}
