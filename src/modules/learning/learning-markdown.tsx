import { useEffect, useRef } from "react";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import { getLearningDocumentTarget, learningAssetRoot } from "./content-registry";
import { foldSearchText } from "./workspace-navigation";
import type { NavigationTarget } from "./workspace-navigation";

const placeholderOrigin = "https://learning.invalid";
const imagePath = /^[a-z0-9-]+\/assets\/.+\.(?:png|jpe?g|webp|gif)$/i;

export type MarkdownHeading = { id: string; title: string; nested: boolean };

export function LearningMarkdown({ markdown, documentUrl, onNavigate, onOutlineChange }: {
  markdown: string;
  documentUrl?: string;
  onNavigate: (target: NavigationTarget) => void;
  onOutlineChange?: (headings: MarkdownHeading[]) => void;
}) {
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!content.current || !onOutlineChange) return;
    const used = new Set<string>();
    const headings = [...content.current.querySelectorAll<HTMLElement>(":scope > h3, :scope > h4")].flatMap((heading) => {
      const title = heading.textContent.trim();
      if (!title) return [];
      const slug = foldSearchText(title).replace(/[^\p{Letter}\p{Number}]+/gu, "-").replace(/^-|-$/g, "");
      const base = `lesson-section-${slug || "muc"}`;
      let id = base;
      for (let suffix = 2; used.has(id); suffix++) id = `${base}-${suffix}`;
      used.add(id);
      heading.id = id;
      heading.tabIndex = -1;
      return [{ id, title, nested: heading.tagName === "H4" }];
    });
    onOutlineChange(headings);
    return () => onOutlineChange([]);
  }, [markdown, onOutlineChange]);

  return <div ref={content} className="lesson-markdown">
    <ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml
      urlTransform={(value, key) => {
        if (!value || !defaultUrlTransform(value)) return undefined;
        if (key !== "src" && (/^(?:[a-z][a-z+.-]*:|\/\/|#)/i.test(value) || !documentUrl)) return value;
        if (!documentUrl || /^(?:[a-z][a-z+.-]*:|\/\/)/i.test(value)) return undefined;
        const resolved = new URL(value, placeholderOrigin + documentUrl);
        if (resolved.origin !== placeholderOrigin || !resolved.pathname.startsWith(learningAssetRoot)) return undefined;
        const relative = resolved.pathname.slice(learningAssetRoot.length);
        if (key === "src" && !imagePath.test(relative)) return undefined;
        return `${resolved.pathname}${resolved.search}${resolved.hash}`;
      }}
      components={{ h1: "h3", h2: "h3", h3: "h4", h4: "h5", h5: "h6", table: ({ children }) => (
        <div className="learning-markdown-table"><table>{children}</table></div>
      ), a: ({ href, children }) => {
        const target = href?.startsWith(learningAssetRoot) ? getLearningDocumentTarget(href.split(/[?#]/, 1)[0]) : undefined;
        return <a href={href} onClick={target ? (event) => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          event.preventDefault();
          onNavigate(target);
        } : undefined}>{children}</a>;
      } }}>
      {markdown}
    </ReactMarkdown>
  </div>;
}
