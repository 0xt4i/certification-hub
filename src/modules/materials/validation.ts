import { z } from "zod";

export const maximumMaterialSizeBytes = 20 * 1024 * 1024;
const allowedExtensions = [".pdf", ".md", ".markdown", ".txt"];

export const materialTitleSchema = z.string().trim().min(1, "Nhập tên tài liệu.").max(160);

export const materialLinkSchema = z.string().trim().url("Nhập một đường dẫn hợp lệ.").max(2048).refine(
  (value) => {
    const protocol = new URL(value).protocol;
    return protocol === "https:" || protocol === "http:";
  },
  "Chỉ chấp nhận liên kết HTTP hoặc HTTPS.",
);

export const materialFileSchema = z.object({
  name: z.string().min(1).max(255),
  type: z.string().max(120),
  size: z.number().int().positive().max(maximumMaterialSizeBytes, "Mỗi tài liệu phải nhỏ hơn 20 MB."),
}).refine(
  (file) => {
    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!allowedExtensions.includes(extension)) return false;
    if (!file.type || file.type === "application/octet-stream") return true;
    if (extension === ".pdf") return file.type === "application/pdf";
    if (extension === ".md" || extension === ".markdown") return ["text/markdown", "text/plain"].includes(file.type);
    return file.type === "text/plain";
  },
  "Chỉ hỗ trợ PDF, Markdown và TXT với định dạng tệp hợp lệ.",
);

export function getMaterialMimeType(file: Pick<File, "name" | "type">): string {
  if (file.type) return file.type;
  const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (extension === ".pdf") return "application/pdf";
  if (extension === ".md" || extension === ".markdown") return "text/markdown";
  return "text/plain";
}
