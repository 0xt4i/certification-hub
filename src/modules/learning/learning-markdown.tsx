import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import { getLearningDocumentTarget, learningAssetRoot } from "./content-registry";
import type { NavigationTarget } from "./workspace-navigation";

const placeholderOrigin = "https://learning.invalid";
const imagePath = /^[a-z0-9-]+\/assets\/.+\.(?:png|jpe?g|webp|gif)$/i;

export function LearningMarkdown({ markdown, documentUrl, onNavigate }: {
  markdown: string;
  documentUrl?: string;
  onNavigate: (target: NavigationTarget) => void;
}) {
  return <div className="lesson-markdown">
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
      components={{ h1: "h3", h2: "h3", h3: "h4", a: ({ href, children }) => {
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
