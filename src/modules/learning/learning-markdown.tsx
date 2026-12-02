import { useEffect, useRef } from "react";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Element, Root } from "hast";
import { getLearningDocumentTarget, learningAssetRoot } from "./content-registry";
import { KnowledgeCheck, MarkdownCode, MarkdownFigure, parseKnowledgeCheck } from "./learning-markdown-blocks";
import { MarkdownMermaid } from "./markdown-mermaid";
import { markdownAnchor } from "./lab-program-schema";
import { labUrl } from "./lab-routes";
import type { NavigationTarget } from "./workspace-navigation";
import { useUiText } from "./website-language-context";

const placeholderOrigin = "https://learning.invalid";
const imagePath = /^[a-z0-9-]+\/(?:[^/]+\/)*assets\/.+\.(?:png|jpe?g|webp|gif)$/i;
const callouts = { NOTE: "Ghi chú", TIP: "Mẹo", IMPORTANT: "Quan trọng", WARNING: "Cảnh báo", CAUTION: "Thận trọng" };

function elementText(node: Element["children"][number]): string {
  if (node.type === "text") return node.value;
  if (node.type !== "element") return "";
  return node.tagName === "img" ? String(node.properties.alt ?? "") : node.children.map(elementText).join("");
}

function rehypeLabStructure() {
  return (root: Root) => {
    const used = new Set<string>();
    function visit(parent: Root | Element) {
      for (const node of parent.children) {
        if (node.type !== "element") continue;
        if (/^h[1-6]$/.test(node.tagName)) {
          node.properties.id = markdownAnchor(elementText(node), used);
          node.properties.tabIndex = -1;
          node.properties.dataLearningHeading = Number(node.tagName[1]);
        }
        if (node.tagName === "blockquote") {
          const paragraph = node.children.find((child) => child.type === "element" && child.tagName === "p");
          const first = paragraph?.type === "element" ? paragraph.children[0] : undefined;
          if (first?.type === "text") {
            const marker = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/.exec(first.value);
            if (marker) {
              node.properties.dataCallout = marker[1];
              first.value = first.value.slice(marker[0].length);
            }
          }
        }
        visit(node);
      }
    }
    visit(root);
  };
}

export type MarkdownHeading = { id: string; title: string; nested: boolean };

export function LearningMarkdown({ markdown, documentUrl, onNavigate, onOutlineChange, labDocument, language }: {
  markdown: string;
  documentUrl?: string;
  onNavigate: (target: NavigationTarget) => void;
  onOutlineChange?: (headings: MarkdownHeading[]) => void;
  labDocument?: boolean;
  language?: string;
}) {
  const t = useUiText();
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!content.current || !onOutlineChange) return;
    const headings = [...content.current.querySelectorAll<HTMLElement>("[data-learning-heading]")].flatMap((heading) => {
      const title = heading.textContent.trim();
      if (!title) return [];
      return [{ id: heading.id, title, nested: Number(heading.dataset.learningHeading) > 2 }];
    });
    onOutlineChange(headings);
    return () => onOutlineChange([]);
  }, [markdown, onOutlineChange]);

  return <div ref={content} className="lesson-markdown" lang={language}>
    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeLabStructure]} skipHtml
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
      components={{ h1: labDocument ? "h2" : "h3", h2: labDocument ? "h2" : "h3", h3: labDocument ? "h3" : "h4",
        h4: labDocument ? "h4" : "h5", h5: labDocument ? "h5" : "h6",
        blockquote: ({ node, children }) => {
          const kind = node?.properties.dataCallout as keyof typeof callouts | undefined;
          return kind && callouts[kind] ? <aside className="lab-callout" data-kind={kind}>
            <strong>{t(callouts[kind])}</strong>{children}
          </aside> : <blockquote>{children}</blockquote>;
        },
        table: ({ children }) => (
        <div className="learning-markdown-table"><table>{children}</table></div>
      ), p: ({ node, children }) => {
        const image = node?.children[0];
        if (node?.children.length === 1 && image?.type === "element" && image.tagName === "img") {
          const { src, alt, title } = image.properties;
          if (typeof src === "string" && typeof alt === "string" && typeof title === "string") {
            return <MarkdownFigure source={src} title={alt} caption={title}/>;
          }
        }
        return <p>{children}</p>;
      }, pre: ({ node, children }) => {
        const code = node?.children[0];
        if (code?.type !== "element" || code.tagName !== "code") return <pre>{children}</pre>;
        const classes = code.properties.className;
        const language = Array.isArray(classes)
          ? classes.find((name): name is string => typeof name === "string" && name.startsWith("language-"))?.slice("language-".length)
          : undefined;
        const text = code.children[0];
        if (text?.type !== "text") return <pre>{children}</pre>;
        if (language === "mermaid") return <MarkdownMermaid source={text.value}/>;
        if (language === "check-yourself") {
          const question = parseKnowledgeCheck(text.value);
          return question ? <KnowledgeCheck key={text.value} question={question}/> : <pre>{children}</pre>;
        }
        return <MarkdownCode source={text.value} language={language ?? "text"} wrapControl={labDocument}>{children}</MarkdownCode>;
      }, a: ({ href, children }) => {
        const target = href?.startsWith(learningAssetRoot) ? getLearningDocumentTarget(href.split(/[?#]/, 1)[0]) : undefined;
        const fragment = href?.split("#", 2)[1];
        const route = target && labUrl(target);
        return <a href={route ? route + (fragment ? `#${fragment}` : "") : href} onClick={target ? (event) => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          event.preventDefault();
          onNavigate(fragment ? { ...target, fragment: decodeURIComponent(fragment) } : target);
        } : undefined}>{children}</a>;
      } }}>
      {markdown}
    </ReactMarkdown>
  </div>;
}
