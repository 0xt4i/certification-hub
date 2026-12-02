import { useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/hub-ui";
import { evidenceSchema } from "./lab-progress";
import type { LabEvidence, LabProgressRecord } from "./lab-progress";
import { useUiText } from "./website-language-context";

export function LabVerification({ id, evidence, blocked, mode, sandboxName, onRecord }: {
  id: string;
  evidence?: LabEvidence | null;
  blocked: boolean;
  mode: "sandbox" | "simulation" | "either";
  sandboxName?: string;
  onRecord: (record: LabProgressRecord) => Promise<void>;
}) {
  const t = useUiText();
  const sandbox = sandboxName ?? t("Môi trường thử nghiệm");
  const headingId = useId();
  const descriptionId = useId();
  const modal = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const environmentField = useRef<HTMLSelectElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function open() {
    if (blocked || modal.current?.open) return;
    setError("");
    form.current?.reset();
    if (environmentField.current) environmentField.current.value = evidence?.mode ?? "";
    modal.current?.showModal();
    environmentField.current?.focus();
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || blocked) return;
    const parsed = evidenceSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) {
      setError(t(parsed.error.issues.find(({ path }) => path[0] === "mode") ? "Chọn môi trường đã dùng." : "Ghi kết quả kiểm tra trước khi xác nhận."));
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onRecord({ kind: "validation", id, data: parsed.data });
      modal.current?.close();
    } catch {
      setError(t("Không lưu được tiến độ. Hãy thử lại."));
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Button variant={evidence ? "secondary" : "primary"} aria-haspopup="dialog" disabled={blocked} onClick={open}>
      {t(evidence ? "Sửa bằng chứng" : "Xác nhận lab")}
    </Button>
    <dialog className="lab-verification-dialog" ref={modal} aria-labelledby={headingId} aria-describedby={descriptionId}
      onCancel={(event) => { if (busy) event.preventDefault(); }}>
      <header>
        <h2 id={headingId}>{t(evidence ? "Sửa bằng chứng" : "Xác nhận lab")}</h2>
        <p id={descriptionId}>{t("Ghi kết quả bạn đã tự kiểm tra trong môi trường thực tế đã dùng.")}</p>
        {mode !== "either" && <p className="lab-verification-mode">{mode === "sandbox" ? t("Hướng dẫn dùng {0}.", sandbox) : t("Hướng dẫn dùng môi trường mô phỏng.")}</p>}
      </header>
      <form className="hub-form" ref={form} onSubmit={(event) => void save(event)}>
        <label className="hub-form-wide">{t("Môi trường đã dùng")}
          <select name="mode" ref={environmentField} required defaultValue={evidence?.mode ?? ""} disabled={busy}>
            <option value="" disabled>{t("Chọn môi trường đã dùng.")}</option>
            <option value="sandbox">{t("Tự kiểm tra trên {0}", sandbox)}</option>
            <option value="simulation">{t("Mô phỏng hoặc bài thiết kế")}</option>
          </select>
        </label>
        <label className="hub-form-wide">{t("Kết quả kiểm tra")}
          <textarea name="evidence" maxLength={6000} rows={4} required defaultValue={evidence?.evidence} disabled={busy}
            placeholder={t("Ghi kết quả mong đợi, kết quả thực tế hoặc đường dẫn đến bằng chứng.")}/>
        </label>
        <details className="hub-form-wide lab-verification-extra">
          <summary>{t("Tài nguyên và quyết định kiến trúc (không bắt buộc)")}</summary>
          <label>{t("Tài nguyên thực tế")}<textarea name="inventory" maxLength={3000} rows={2} defaultValue={evidence?.inventory} disabled={busy}/></label>
          <label>{t("Nhật ký quyết định kiến trúc")}<textarea name="decision" maxLength={3000} rows={2} defaultValue={evidence?.decision} disabled={busy}/></label>
        </details>
        {error && <p className="hub-form-wide lab-verification-error" role="alert">{error}</p>}
        <div className="hub-form-wide hub-actions lab-verification-actions">
          <Button disabled={busy} onClick={() => modal.current?.close()}>{t("Hủy")}</Button>
          <Button type="submit" variant="primary" disabled={busy || blocked}>
            {t(busy ? "Đang lưu…" : evidence ? "Lưu bằng chứng" : "Lưu xác nhận và hoàn thành")}
          </Button>
        </div>
      </form>
    </dialog>
  </>;
}
