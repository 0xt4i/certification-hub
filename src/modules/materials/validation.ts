import { z } from "zod";

export const maximumMaterialSizeBytes = 20 * 1024 * 1024;
const mimeByExtension: ReadonlyMap<string, string> = new Map([
  [".pdf", "application/pdf"],
  [".md", "text/markdown"],
  [".markdown", "text/markdown"],
  [".txt", "text/plain"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
]);

function mimeFromFileName(name: string) {
  return mimeByExtension.get(name.slice(name.lastIndexOf(".")).toLowerCase());
}

export const materialTitleSchema = z.string().trim().min(1, "Nhập tên tài liệu.").max(160);

export const materialLinkSchema = z.string().trim().url("Nhập một đường dẫn hợp lệ.").max(2048).refine(
  (value) => /^https?:\/\//i.test(value),
  "Chỉ chấp nhận liên kết HTTP hoặc HTTPS.",
);

export const materialFileSchema = z.object({
  name: z.string().min(1).max(255),
  type: z.string().max(120),
  size: z.number().int().positive().max(maximumMaterialSizeBytes, "Mỗi tài liệu phải nhỏ hơn 20 MB."),
}).refine(
  (file) => {
    const expected = mimeFromFileName(file.name);
    if (!expected) return false;
    if (!file.type || file.type === "application/octet-stream") return true;
    return file.type === expected || (expected === "text/markdown" && file.type === "text/plain");
  },
  "Chọn tệp PDF, Markdown, TXT, PNG, JPEG hoặc WebP có định dạng hợp lệ.",
);

export function getMaterialMimeType(file: Pick<File, "name" | "type">): string {
  return file.type && file.type !== "application/octet-stream" ? file.type : mimeFromFileName(file.name) ?? "text/plain";
}
