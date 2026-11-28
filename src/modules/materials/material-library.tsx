"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import type { Certification, LearningMaterial } from "../certifications/domain";
import { Button, EmptyState, Icon } from "@/components/hub-ui";
import { getMaterialMimeType, materialFileSchema, materialLinkSchema, materialTitleSchema } from "./validation";

export type NewMaterialInput =
  | { title: string; source: "upload"; fileName: string; mimeType: string; size: number; file: Blob }
  | { title: string; source: "link"; url: string };

type MaterialLibraryProps = {
  certification: Certification;
  materials: LearningMaterial[];
  onAdd: (material: NewMaterialInput) => Promise<void>;
  onDelete: (materialId: string) => Promise<void>;
};

export function MaterialLibrary({ certification, materials, onAdd, onDelete }: MaterialLibraryProps) {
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
        setFormError("Chọn một file PDF, Markdown hoặc TXT.");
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

  async function removeMaterial(material: LearningMaterial) {
    if (!window.confirm(`Xóa “${material.title}” khỏi thư viện chứng chỉ này?`)) return;
    setFormError("");
    try {
      await onDelete(material.id);
    } catch (error) {
      console.error("Could not delete the learning material.", error);
      setFormError(error instanceof Error ? error.message : "Không thể xóa tài liệu.");
    }
  }

  return (
    <div className="hub-section-stack">
      <form onSubmit={(event) => void addMaterial(event)} className="hub-panel hub-form">
        <h2>Thêm tài liệu</h2>
        <div className="hub-actions" role="group" aria-label="Nguồn tài liệu">
          <Button icon="upload" disabled={busy} aria-pressed={sourceType === "upload"} onClick={() => { setSourceType("upload"); setFormError(""); }}>Tải tệp lên</Button>
          <Button disabled={busy} aria-pressed={sourceType === "link"} onClick={() => { setSourceType("link"); setFile(null); setFormError(""); }}>Thêm đường dẫn</Button>
        </div>
        <label>Tên tài liệu {sourceType === "upload" && <span>(không bắt buộc)</span>}
          <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} required={sourceType === "link"} placeholder={sourceType === "upload" ? "Để trống để dùng tên tệp" : "Tên hiển thị trong thư viện"}/>
        </label>
        {sourceType === "upload" ? (
          <label>Tệp PDF, Markdown hoặc TXT
            <input ref={fileInput} type="file" required aria-describedby="material-file-hint" accept=".pdf,.md,.markdown,.txt,application/pdf,text/markdown,text/plain" onChange={(event) => setFile(event.target.files?.[0] ?? null)}/>
            <span id="material-file-hint" className="hub-form-hint">Tối đa 20 MB mỗi tệp. Tệp chỉ được lưu trong trình duyệt này.</span>
          </label>
        ) : (
          <label>Đường dẫn HTTP/HTTPS
            <input type="url" required value={url} onChange={(event) => setUrl(event.target.value)} maxLength={2048} placeholder="https://..."/>
          </label>
        )}
        {formError && <p role="alert" className="hub-alert">{formError}</p>}
        <div><Button type="submit" variant="primary" disabled={busy}>{busy ? "Đang lưu…" : "Lưu tài liệu"}</Button></div>
      </form>

      {materials.length > 0 ? (
        <section className="hub-panel hub-records" aria-labelledby="library-list-title">
          <div className="hub-panel-heading"><div><h2 id="library-list-title">Tài liệu đã lưu</h2><p>{materials.length} tài liệu · {certification.name}</p></div></div>
          <ul>
          {materials.map((material) => (
            <li key={material.id} id={`hub-item-${material.id}`} tabIndex={-1} className="hub-record hub-material-record">
              <span className="hub-tile"><Icon name="materials"/></span>
              <div className="hub-record-copy"><h3>{material.title}</h3><p>{material.source === "link" ? material.url : `${material.fileName} · ${formatBytes(material.size ?? 0)}`}</p><p><time dateTime={material.createdAt}>{new Date(material.createdAt).toLocaleDateString("vi-VN")}</time></p></div>
              <div className="hub-actions">
                {material.source === "link" && material.url ? <a href={material.url} target="_blank" rel="noreferrer" className="hub-button hub-button--quiet" aria-label={`Mở ${material.title} trong thẻ mới`}>Mở</a> : material.file ? <>
                  <Button variant="quiet" onClick={() => openMaterial(material)} aria-label={`Xem ${material.title}`}>Xem</Button>
                  <Button variant="quiet" onClick={() => downloadMaterial(material)} aria-label={`Tải ${material.title}`}>Tải</Button>
                </> : <span className="text-xs text-muted">Thiếu dữ liệu tệp</span>}
                <Button variant="quiet" aria-label={`Xóa ${material.title}`} onClick={() => void removeMaterial(material)}>Xóa</Button>
              </div>
            </li>
          ))}
          </ul>
        </section>
      ) : <EmptyState icon="materials" title="Thư viện chưa có tài liệu">Thêm một tệp hoặc liên kết để bắt đầu.</EmptyState>}
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function openMaterial(material: LearningMaterial) {
  if (!material.file) throw new Error("Tệp tài liệu không còn trong IndexedDB.");
  const fileUrl = URL.createObjectURL(material.file);
  const link = document.createElement("a");
  link.href = fileUrl;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(fileUrl), 5 * 60 * 1000);
}

function downloadMaterial(material: LearningMaterial) {
  if (!material.file) throw new Error("Tệp tài liệu không còn trong IndexedDB.");
  const fileUrl = URL.createObjectURL(material.file);
  const link = document.createElement("a");
  link.href = fileUrl;
  link.download = material.fileName ?? material.title;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(fileUrl), 60 * 1000);
}
