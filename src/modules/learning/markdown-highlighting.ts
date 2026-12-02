import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import json from "highlight.js/lib/languages/json";
import python from "highlight.js/lib/languages/python";
import typescript from "highlight.js/lib/languages/typescript";
import yaml from "highlight.js/lib/languages/yaml";

hljs.registerLanguage("bash", bash);
hljs.registerLanguage("json", json);
hljs.registerLanguage("python", python);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("yaml", yaml);
hljs.registerLanguage("hcl", (highlighter) => ({
  aliases: ["terraform", "tf"],
  keywords: { keyword: "resource data module variable output locals terraform provider dynamic for in if", literal: "true false null" },
  contains: [
    highlighter.HASH_COMMENT_MODE, highlighter.C_LINE_COMMENT_MODE, highlighter.C_BLOCK_COMMENT_MODE,
    highlighter.QUOTE_STRING_MODE, highlighter.C_NUMBER_MODE,
    { className: "attr", begin: /[a-zA-Z_][\w-]*(?=\s*=)/ },
  ],
}));

export function highlightMarkdownCode(source: string, language: string) {
  return hljs.getLanguage(language) ? hljs.highlight(source, { language }).value : undefined;
}
