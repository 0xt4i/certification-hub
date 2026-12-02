import { useEffect, useId, useState } from "react";
import { useUiText } from "./website-language-context";

const loadMermaid = () => import("mermaid").then(({ default: mermaid }) => {
  mermaid.initialize({ startOnLoad: false, securityLevel: "strict", htmlLabels: false, theme: "neutral", suppressErrorRendering: true });
  return mermaid;
});
let engine: ReturnType<typeof loadMermaid> | undefined;

export function MarkdownMermaid({ source }: { source: string }) {
  const t = useUiText();
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [diagram, setDiagram] = useState<{ source: string; url?: string }>();

  useEffect(() => {
    let obsolete = false;
    let url: string | undefined;
    engine ??= loadMermaid().catch((error: unknown) => { engine = undefined; throw error; });
    void engine.then((mermaid) => mermaid.render(`lab-diagram-${id}`, source)).then(({ svg }) => {
      if (obsolete) return;
      url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      setDiagram({ source, url });
    }).catch(() => {
      if (!obsolete) setDiagram({ source });
    });
    return () => {
      obsolete = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, source]);

  if (diagram?.source !== source) return <p role="status">{t("Đang tạo sơ đồ…")}</p>;
  if (!diagram.url) return <div className="learning-code">
    <p role="status">{t("Không thể vẽ sơ đồ Mermaid. Xem mã nguồn bên dưới.")}</p>
    <pre><code>{source}</code></pre>
  </div>;
  return <figure className="lab-mermaid">
    {/* An image context keeps the generated SVG isolated from the document. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={diagram.url} alt={t("Sơ đồ kiến trúc Mermaid")}/>
    <details><summary>{t("Mã nguồn sơ đồ")}</summary><pre><code>{source}</code></pre></details>
  </figure>;
}
