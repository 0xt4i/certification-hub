import { useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/hub-ui";
import { getMaterialMimeType, materialFileSchema, materialLinkSchema, materialTitleSchema } from "./validation";
import { useUiText } from "../learning/website-language-context";

export type NewMaterialInput =
  | { title: string; source: "upload"; fileName: string; mimeType: string; size: number; file: Blob }
  | { title: string; source: "link"; url: string };

export function MaterialForm({ onAdd }: { onAdd: (material: NewMaterialInput) => Promise<void> }) {
  const t = useUiText();
  const hintId = useId();
  const [sourceType, setSourceType] = useState<"upload" | "link">("upload");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  async function addMaterial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const parsedTitle = materialTitleSchema.safeParse(title || (sourceType === "upload" ? file?.name ?? "" : ""));
    if (!parsedTitle.success) {
      setFormError(parsedTitle.error.issues[0]?.message ?? "Tên tài liệu không hợp lệ.");
      return;
    }

    let input: NewMaterialInput;
    if (sourceType === "upload") {
      if (!file) {
        setFormError("Chọn tệp để lưu vào thư viện.");
        return;
      }
      const parsedFile = materialFileSchema.safeParse({ name: file.name, type: file.type, size: file.size });
      if (!parsedFile.success) {
        setFormError(parsedFile.error.issues[0]?.message ?? "File không hợp lệ.");
        return;
      }
      input = {
        title: parsedTitle.data,
        source: "upload",
        fileName: file.name,
        mimeType: getMaterialMimeType(file),
        size: file.size,
        file,
      };
    } else {
      const parsedUrl = materialLinkSchema.safeParse(url);
      if (!parsedUrl.success) {
        setFormError(parsedUrl.error.issues[0]?.message ?? "Đường dẫn không hợp lệ.");
        return;
      }
      input = { title: parsedTitle.data, source: "link", url: parsedUrl.data };
    }

    setBusy(true);
    try {
      await onAdd(input);
      setTitle("");
      setUrl("");
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
    } catch (error) {
      console.error("Could not save the learning material.", error);
      setFormError(error instanceof Error ? error.message : "Không thể lưu tài liệu.");
    } finally {
      setBusy(false);
    }
  }

  return (
      <form onSubmit={(event) => void addMaterial(event)} className="hub-panel hub-form">
        <h2>{t("Thêm tài liệu")}</h2>
        <div className="hub-actions" role="group" aria-label={t("Nguồn tài liệu")}>
          <Button icon="upload" disabled={busy} aria-pressed={sourceType === "upload"} onClick={() => { setSourceType("upload"); setFormError(""); }}>{t("Tải tệp lên")}</Button>
          <Button disabled={busy} aria-pressed={sourceType === "link"} onClick={() => { setSourceType("link"); setFile(null); setFormError(""); }}>{t("Thêm đường dẫn")}</Button>
        </div>
        <label>{t("Tên tài liệu")}{" "}{sourceType === "upload" && <span>{t("(không bắt buộc)")}</span>}
          <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} required={sourceType === "link"} placeholder={sourceType === "upload" ? t("Để trống để dùng tên tệp") : t("Tên hiển thị trong thư viện")}/>
        </label>
        {sourceType === "upload" ? (
          <label>{t("Tệp tài liệu hoặc ảnh")}<input ref={fileInput} type="file" required aria-describedby={hintId} accept=".pdf,.md,.markdown,.txt,.png,.jpg,.jpeg,.webp" onChange={(event) => setFile(event.target.files?.[0] ?? null)}/>
            <span id={hintId} className="hub-form-hint">{t("Tối đa 20 MB mỗi tệp. Tệp chỉ được lưu trong trình duyệt này.")}</span>
          </label>
        ) : (
          <label>{t("Đường dẫn HTTP/HTTPS")}<input type="url" required value={url} onChange={(event) => setUrl(event.target.value)} maxLength={2048} placeholder="https://..."/>
          </label>
        )}
        {formError && <p role="alert" className="hub-alert">{t(formError)}</p>}
        <div><Button type="submit" variant="primary" disabled={busy}>{busy ? t("Đang lưu…") : t("Lưu tài liệu")}</Button></div>
      </form>
  );
}
