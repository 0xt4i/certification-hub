"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { Certification, LearningMaterial } from "../certifications/domain";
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
      const inputElement = document.getElementById("material-file-input");
      if (inputElement instanceof HTMLInputElement) inputElement.value = "";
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
    <div className="space-y-5">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-300">{certification.vendor}</p>
          <h2 className="mt-1 text-2xl font-bold">Thư viện tài liệu</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Tài liệu được gắn với {certification.name} và lưu trong IndexedDB trên thiết bị này.
          </p>
        </div>
        <span className="text-sm text-slate-500">{materials.length} tài liệu</span>
      </header>

      <form onSubmit={addMaterial} className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex gap-2">
          <button type="button" aria-pressed={sourceType === "upload"} onClick={() => setSourceType("upload")} className={`rounded-lg px-3 py-2 text-sm ${sourceType === "upload" ? "bg-indigo-500 text-white" : "border border-slate-700 text-slate-500"}`}>
            Tải file lên
          </button>
          <button type="button" aria-pressed={sourceType === "link"} onClick={() => setSourceType("link")} className={`rounded-lg px-3 py-2 text-sm ${sourceType === "link" ? "bg-indigo-500 text-white" : "border border-slate-700 text-slate-500"}`}>
            Thêm đường dẫn
          </button>
        </div>
        <label className="block text-sm font-medium">
          Tên tài liệu
          <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-indigo-400" placeholder="Tên sẽ hiện trong thư viện (có thể để trống để dùng tên file)" />
        </label>
        {sourceType === "upload" ? (
          <label className="block text-sm font-medium">
            File PDF, Markdown hoặc TXT
            <input id="material-file-input" type="file" accept=".pdf,.md,.markdown,.txt,application/pdf,text/markdown,text/plain" onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="mt-1 block w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-indigo-500 file:px-3 file:py-1.5 file:text-white" />
            <span className="mt-1 block text-xs font-normal text-slate-500">Tối đa 20 MB mỗi file. Tệp chỉ nằm trong trình duyệt này; không tải lên GitHub.</span>
          </label>
        ) : (
          <label className="block text-sm font-medium">
            Đường dẫn HTTP/HTTPS
            <input type="url" value={url} onChange={(event) => setUrl(event.target.value)} maxLength={2048} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-indigo-400" placeholder="https://..." />
          </label>
        )}
        {formError && <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{formError}</p>}
        <button type="submit" disabled={busy} className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400 disabled:cursor-wait disabled:opacity-60">
          {busy ? "Đang lưu…" : "Thêm tài liệu"}
        </button>
      </form>

      {materials.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {materials.map((material) => (
            <article key={material.id} className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-indigo-500/10 text-xs font-bold uppercase text-indigo-300">
                {material.source === "link" ? "URL" : material.fileName?.split(".").pop() ?? "FILE"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{material.title}</p>
                <p className="mt-1 truncate text-xs text-slate-500">
                  {material.source === "link" ? material.url : `${material.fileName} · ${formatBytes(material.size ?? 0)}`}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">{new Date(material.createdAt).toLocaleDateString()}</p>
              </div>
              {material.source === "link" && material.url ? (
                <a href={material.url} target="_blank" rel="noreferrer" className="rounded-md px-2 py-1 text-xs font-medium text-indigo-300 hover:bg-indigo-500/10">Mở</a>
              ) : material.file ? (
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => openMaterial(material)} className="rounded-md px-2 py-1 text-xs font-medium text-indigo-300 hover:bg-indigo-500/10">Xem</button>
                  <button type="button" onClick={() => downloadMaterial(material)} className="rounded-md px-2 py-1 text-xs font-medium text-indigo-300 hover:bg-indigo-500/10">Tải</button>
                </div>
              ) : (
                <span className="text-xs text-slate-500">Không có dữ liệu file</span>
              )}
              <button type="button" aria-label={`Xóa ${material.title}`} onClick={() => void removeMaterial(material)} className="shrink-0 rounded-md px-2 py-1 text-xs text-rose-500 hover:bg-rose-500/10">Xóa</button>
            </article>
          ))}
        </div>
      ) : (
        <article className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-500">
          Chưa có tài liệu cho chứng chỉ này. Thêm file hoặc liên kết để bắt đầu.
        </article>
      )}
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
