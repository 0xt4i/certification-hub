import { useState } from "react";
import { ZodError } from "zod";
import { parseSaaDirectory } from "./saa-question-import";
import type { PracticeQuestion } from "./saa-data";

export function QuestionBankImport({ count, onImport }: {
  count: number;
  onImport: (questions: PracticeQuestion[]) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();

  async function importBank(files: File[]) {
    setBusy(true);
    setMessage(undefined);
    try {
      const questions = await parseSaaDirectory(files);
      await onImport(questions);
      setMessage({ text: `Đã nhập ${questions.length} câu hỏi.` });
    } catch (error) {
      setMessage({ text: error instanceof ZodError ? "Dữ liệu ngân hàng không đúng cấu trúc hoặc có đáp án không hợp lệ."
        : error instanceof Error ? error.message : "Không thể nhập ngân hàng câu hỏi.", error: true });
    } finally {
      setBusy(false);
    }
  }

  return <details className="question-filters">
    <summary>Nạp thêm câu hỏi SAA-C03{count > 0 && ` · ${count} câu đã nhập`}</summary>
    <p className="mt-2">Chọn thư mục <code>data</code> từ repo <code>aws-saa-c03</code>. Hub lưu các câu đã nhập trong trình duyệt này.</p>
    <label className="mt-3 block">Chọn thư mục ngân hàng
      <input type="file" className="question-input mt-1" webkitdirectory="" disabled={busy} onChange={(event) => {
        const files = Array.from(event.currentTarget.files ?? []);
        event.currentTarget.value = "";
        if (files.length) void importBank(files);
      }}/>
    </label>
    {busy && <p role="status" className="mt-2">Đang nhập câu hỏi…</p>}
    {message && <p role={message.error ? "alert" : "status"} className="mt-2">{message.text}</p>}
  </details>;
}
