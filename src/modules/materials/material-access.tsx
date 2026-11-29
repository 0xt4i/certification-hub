import { useEffect, useId, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/hub-ui";
import type { LearningMaterial } from "../certifications/domain";

const previewBytes = 1024 * 1024;

function openFile(file: Blob, filename?: string) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  if (filename) link.download = filename;
  else { link.target = "_blank"; link.rel = "noreferrer"; }
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000);
}

function TextPreview({ file, markdown }: { file: Blob; markdown: boolean }) {
  const [text, setText] = useState<string | null>();
  useEffect(() => {
    let active = true;
    void file.slice(0, previewBytes).text().then((value) => {
      if (active) setText(value);
    }).catch(() => { if (active) setText(null); });
    return () => { active = false; };
  }, [file]);

  if (text === undefined) return <p role="status">Đang mở tài liệu…</p>;
  if (text === null) return <p role="alert">Không đọc được tệp. Bạn có thể tải tệp về để mở.</p>;
  return <>
    {file.size > previewBytes && <p className="mb-4 text-sm text-muted">Đang xem 1 MB đầu tiên. Tải tệp để đọc toàn bộ.</p>}
    {markdown ? (
      <div className="lesson-markdown">
        <ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml disallowedElements={["img"]}
          components={{ h1: "h3", h2: "h3" }}>{text}</ReactMarkdown>
      </div>
    ) : <pre className="whitespace-pre-wrap break-words text-sm leading-6">{text}</pre>}
  </>;
}

export function MaterialAccess({ material }: { material: LearningMaterial }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [showText, setShowText] = useState(false);
  if (material.source === "link" && material.url) return (
    <a href={material.url} target="_blank" rel="noreferrer" className="hub-button hub-button--quiet"
      aria-label={`Mở ${material.title} trong thẻ mới`}>Mở</a>
  );
  const file = material.file;
  if (!file) return <span className="text-xs text-muted">Thiếu dữ liệu tệp</span>;
  const fileName = material.fileName ?? material.title;
  const pdf = material.mimeType === "application/pdf" || /\.pdf$/i.test(fileName);
  const markdown = material.mimeType === "text/markdown" || /\.md$|\.markdown$/i.test(fileName);
  return <>
    <Button variant="quiet" onClick={() => {
      if (pdf) openFile(new Blob([file], { type: "application/pdf" }));
      else {
        dialog.current?.showModal();
        setShowText(true);
      }
    }} aria-label={`Xem ${material.title}`}>Xem</Button>
    <Button variant="quiet" onClick={() => openFile(file, fileName)} aria-label={`Tải ${material.title}`}>Tải</Button>
    {!pdf && <dialog className="hub-material-preview" ref={dialog} aria-labelledby={titleId} onClose={() => setShowText(false)}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="hub-material-preview-frame">
        <header>
          <h2 id={titleId}>{material.title}</h2>
          <Button variant="quiet" icon="close" aria-label="Đóng tài liệu" onClick={() => dialog.current?.close()}/>
        </header>
        <div className="hub-material-preview-body">{showText && <TextPreview file={file} markdown={markdown}/>}</div>
      </div>
    </dialog>}
  </>;
}
