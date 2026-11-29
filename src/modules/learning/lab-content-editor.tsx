import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/hub-ui";
import { labContentInput } from "./content-customizations";
import type { LabContentInput } from "./content-customizations";
import type { LearningLab } from "./saa-data";

export function LabContentEditor({ lab, onSave, onCancel, onReset }: {
  lab?: LearningLab;
  onSave: (value: LabContentInput) => Promise<void>;
  onCancel: () => void;
  onReset?: () => Promise<void>;
}) {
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

  return <form aria-label={lab ? "Chỉnh sửa lab" : "Tạo lab"} onSubmit={save}
    className="hub-form hub-content-form mt-4 rounded-xl border border-line bg-surface">
    <label className="hub-form-wide">Tên lab<input ref={titleInput} name="title" required maxLength={160} defaultValue={lab?.title}/></label>
    <label>Chủ đề<input name="domain" maxLength={120} defaultValue={lab?.domain}/></label>
    <label>Thời lượng dự kiến<input name="duration" required maxLength={40} defaultValue={lab?.duration ?? "30 phút"}/></label>
    <label>Độ khó<select name="difficulty" defaultValue={lab?.difficulty ?? "Cơ bản"}>
      {labContentInput.shape.difficulty.options.map((difficulty) => <option key={difficulty}>{difficulty}</option>)}
    </select></label>
    <label>Khu vực (không bắt buộc)<input name="region" maxLength={100} defaultValue={lab?.region}/></label>
    <label className="hub-form-wide">Dịch vụ hoặc công cụ <span>(phân cách bằng dấu phẩy)</span>
      <input name="services" maxLength={2020} defaultValue={lab?.services.join(", ")}/>
    </label>
    <label className="hub-form-wide">Mục tiêu thực hành<textarea name="objective" required rows={3} maxLength={2000} defaultValue={lab?.objective}/></label>
    <label className="hub-form-wide">Tình huống<textarea name="scenario" rows={4} maxLength={8000} defaultValue={lab?.scenario}/></label>
    <label className="hub-form-wide">Các bước thực hành <span>(mỗi dòng một bước)</span>
      <textarea name="steps" rows={8} maxLength={60_060} defaultValue={lab?.steps.join("\n")}/>
    </label>
    <label className="hub-form-wide">Nội dung Markdown<textarea name="markdown" rows={8} maxLength={50_000} defaultValue={lab?.markdown} spellCheck={false}/></label>
    <label className="hub-form-wide">Lưu ý chi phí<textarea name="costNote" rows={2} maxLength={1000} defaultValue={lab?.costNote}/></label>
    {error && <p role="alert" className="hub-alert hub-form-wide">{error}</p>}
    <div className="hub-actions hub-form-wide">
      <Button type="submit" variant="primary" disabled={pending}>{pending ? "Đang lưu…" : lab ? "Lưu lab" : "Tạo lab"}</Button>
      <Button disabled={pending} onClick={onCancel}>Hủy</Button>
      {onReset && <Button variant="quiet" disabled={pending} onClick={() => {
        if (window.confirm("Khôi phục nội dung gốc của lab này?")) void update(onReset, "Không thể khôi phục lab. Hãy thử lại.");
      }}>Khôi phục lab gốc</Button>}
    </div>
  </form>;
}
