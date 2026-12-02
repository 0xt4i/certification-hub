import { useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { z } from "zod";
import { Button } from "@/components/hub-ui";
import { useUiText } from "./website-language-context";
import { highlightMarkdownCode } from "./markdown-highlighting";

const optionLabels = ["A", "B", "C", "D"] as const;
const checkSchema = z.object({
  prompt: z.string().trim().min(1),
  options: z.array(z.string().trim().min(1)).min(2).max(optionLabels.length),
  answer: z.enum(optionLabels),
  explanation: z.string().trim().min(1),
}).refine(({ options, answer }) => optionLabels.indexOf(answer) < options.length);

export function parseKnowledgeCheck(source: string) {
  try {
    const parsed = checkSchema.safeParse(JSON.parse(source));
    if (parsed.success) return parsed.data;
  } catch {
    // An invalid authoring block remains visible as Markdown code.
  }
}

export function KnowledgeCheck({ question }: { question: z.infer<typeof checkSchema> }) {
  const id = useId();
  const [selected, setSelected] = useState<(typeof optionLabels)[number]>();
  const [checked, setChecked] = useState(false);

  return <form className="learning-check" lang="en" onSubmit={(event) => {
    event.preventDefault();
    if (selected) setChecked(true);
  }}>
    <p className="learning-block-label">Check yourself</p>
    <fieldset>
      <legend>{question.prompt}</legend>
      {question.options.map((option, index) => {
        const label = optionLabels[index];
        return <label key={label} className="learning-check-option">
          <input type="radio" name={id} checked={selected === label} onChange={() => {
            setSelected(label);
            setChecked(false);
          }}/>
          <span aria-hidden="true" className="learning-check-letter">{label}</span>
          <span>{option}</span>
        </label>;
      })}
    </fieldset>
    <Button type="submit" disabled={!selected}>Check answer</Button>
    <div role="status">
      {checked && <p className="learning-check-feedback" data-correct={selected === question.answer}>
        <strong>{selected === question.answer ? "Correct." : `Correct answer: ${question.answer}.`}</strong> {question.explanation}
      </p>}
    </div>
  </form>;
}

export function MarkdownFigure({ source, title, caption }: { source: string; title: string; caption: string }) {
  const t = useUiText();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const image = (
    // eslint-disable-next-line @next/next/no-img-element -- Markdown assets already ship as static files at their authored resolution.
    <img src={source} alt={title} loading="lazy" decoding="async"/>
  );

  return <figure className="learning-figure">
    <div className="learning-figure-panel">
      <div className="learning-block-toolbar">
        <span className="learning-block-label">{title}</span>
        <Button variant="quiet" icon="search" aria-haspopup="dialog" aria-label={t("Phóng to {0}", title)} onClick={() => dialog.current?.showModal()}>{t("Phóng to")}</Button>
      </div>
      {image}
    </div>
    <figcaption>{caption}</figcaption>
    <dialog ref={dialog} className="learning-figure-dialog" aria-labelledby={titleId}>
      <div className="learning-block-toolbar">
        <strong id={titleId}>{title}</strong>
        <form method="dialog"><Button type="submit" variant="quiet" icon="close">{t("Đóng")}</Button></form>
      </div>
      {image}
      <a href={source} target="_blank" rel="noopener noreferrer">{t("Mở ảnh gốc")}</a>
    </dialog>
  </figure>;
}

export function MarkdownCode({ source, language, children, wrapControl }: { source: string; language: string; children: ReactNode; wrapControl?: boolean }) {
  const t = useUiText();
  const [message, setMessage] = useState("");
  const [wrapped, setWrapped] = useState(true);
  const highlighted = highlightMarkdownCode(source, language);

  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setMessage("Đã sao chép.");
    } catch {
      setMessage("Hãy chọn và sao chép đoạn mã trực tiếp.");
    }
  }

  return <div className="learning-code" data-wrap={wrapControl ? wrapped : undefined}>
    <div className="learning-block-toolbar">
      <span className="learning-block-label"><code>{language}</code></span>
      <div className="learning-code-actions">
        {wrapControl && <Button variant="quiet" aria-pressed={wrapped} onClick={() => setWrapped(!wrapped)}>{t("Ngắt dòng")}</Button>}
        <Button variant="quiet" onClick={() => void copy()}>{t("Sao chép")}</Button>
      </div>
    </div>
    <pre tabIndex={wrapControl && !wrapped ? 0 : undefined}>{highlighted === undefined ? children : (
      // Highlight.js escapes source text and supplies its own token markup.
      <code className={`hljs language-${language}`} dangerouslySetInnerHTML={{ __html: highlighted }}/>
    )}</pre>
    {message && <p role="status" className="learning-block-label">{t(message)}</p>}
  </div>;
}
