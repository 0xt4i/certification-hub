import path from "node:path";
import { lstat } from "node:fs/promises";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import {
  labProperties, markdownAnchor, moduleProperties, programProperties, translatedLabProperties, translatedProgramProperties,
} from "../src/modules/learning/lab-program-schema.ts";

const parser = unified().use(remarkParse).use(remarkGfm);
const supportedImages = /\.(?:png|jpe?g|webp|gif)$/i;
const supportedAttachments = /\.(?:png|jpe?g|webp|gif|pdf)$/i;
const discoverable = (entry) => entry.isDirectory() && !/^[_.]/.test(entry.name);
const difficulty = { beginner: "Cơ bản", intermediate: "Trung cấp", advanced: "Nâng cao" };
const ordered = (records) => records.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id, "en"));
const origin = "https://learning.invalid";
const isFile = (file) => lstat(file).then((stat) => stat.isFile()).catch((error) => {
  if (error.code !== "ENOENT") throw error;
  return false;
});

function nodes(node) {
  return [node, ...(node.children ?? []).flatMap(nodes)];
}

function text(node) {
  return node.value ?? node.alt ?? (node.children ?? []).map(text).join("");
}

export function validateLabDocuments(documents, assets, fail) {
  const parsed = new Map([...documents].map(([key, { markdown }]) => {
    const content = nodes(parser.parse(markdown));
    const anchors = new Set();
    for (const node of content) if (node.type === "heading") markdownAnchor(text(node), anchors);
    return [key, { content, anchors }];
  }));
  for (const [key, { content, anchors }] of parsed) {
    const { filename } = documents.get(key);
    const definitions = new Map(content.filter((node) => node.type === "definition").map((node) => [node.identifier, node.url]));
    for (const node of content) {
      const error = (message) => fail(filename, `Line ${node.position?.start.line ?? "?"}: ${message}`);
      if (node.type === "html") error("Raw HTML is unsupported. Use Markdown headings, links, images, or blockquotes.");
      if (node.type === "text" && /!?\[\[[^\]]+\]\]/.test(node.value)) error("Use standard Markdown links or image paths for Obsidian wikilinks.");
      if (node.type === "code" && node.lang === "mermaid" && !node.value.trim()) error("Mermaid diagram is empty.");
      const image = node.type === "image" || node.type === "imageReference";
      const link = node.type === "link" || node.type === "linkReference";
      if (!image && !link) continue;
      const url = node.url ?? definitions.get(node.identifier);
      if (!url) error("Missing link destination.");
      if (!image && /^(?:https?:|mailto:)/i.test(url)) continue;
      if (/^(?:[a-z][a-z+.-]*:|\/)/i.test(url)) error(`Use a relative path for "${url}".`);
      let dest;
      let anchor;
      try {
        const target = new URL(url, `${origin}/${key}`);
        dest = decodeURIComponent(target.pathname.slice(1));
        anchor = decodeURIComponent(target.hash.slice(1));
      } catch {
        error(`Invalid link encoding "${url}".`);
      }
      if (!image && url.startsWith("#") && anchors.has(anchor)) continue;
      if (image && assets.has(dest) && supportedImages.test(dest)) continue;
      if (!image && assets.has(dest) && !anchor) continue;
      if (!image && parsed.has(dest) && (!anchor || parsed.get(dest).anchors.has(anchor))) continue;
      error(`Broken ${image ? "image" : "internal link"} "${url}". Check the path and heading anchor.`);
    }
  }
}

export async function readLabProgram(directory, helpers) {
  const { entries, note, fail, addId, files, documentPath, walk } = helpers;
  const programFile = path.join(directory, "README.md");
  const { data: program } = await note(programFile, programProperties);
  const modules = [];
  const labs = [];
  const documents = new Map();
  const assets = new Set();
  const labPaths = {};
  const aliases = new Set();
  const filesByLab = new Map();

  async function publish(filename, markdown) {
    if (!markdown.trim()) fail(filename, "Add a Markdown body after the frontmatter.");
    if (markdown.length > 50_000) fail(filename, "Markdown may contain at most 50,000 characters.");
    const key = documentPath(filename);
    documents.set(key, { filename, markdown });
    files.set(key, { markdown });
    await walk(path.join(path.dirname(filename), "assets"), (asset) => {
      if (!supportedAttachments.test(asset)) fail(asset, "Use PNG, JPEG, WebP, GIF, or PDF for lab assets.");
      assets.add(documentPath(asset));
      files.set(documentPath(asset), { filename: asset });
    });
    return key;
  }

  async function englishVersion(directoryName) {
    const filename = path.join(directoryName, "README.en.md");
    if (!await isFile(filename)) return undefined;
    const { data, markdown } = await note(filename, translatedLabProperties);
    return { ...data, markdown, documentPath: await publish(filename, markdown) };
  }

  async function readLab(folder, type, module) {
    const file = path.join(folder, "README.md");
    const { data, markdown } = await note(file, labProperties);
    const id = addId(file, data.id);
    if (id === "journal" || id === "modules" || /^(?:hands-on|lab-journal)(?:$|-)/.test(id)) {
      fail(file, `ID ${id} is reserved for lab navigation.`);
    }
    if (data.type !== type) fail(file, `Expected type: ${type} in this folder.`);
    if (data.moduleId !== module?.id) fail(file, module ? `Set moduleId to ${module.id}.` : "The capstone must not set moduleId.");
    if (data.draft) {
      if (type !== "hands-on") fail(file, "Publish the required integration and capstone documents.");
      return;
    }
    if (data.previousProgressId) {
      if (aliases.has(data.previousProgressId)) fail(file, `Duplicate previousProgressId ${data.previousProgressId}.`);
      aliases.add(data.previousProgressId);
    }
    const originalPath = await publish(file, markdown);
    const english = await englishVersion(folder);
    const legacyPath = data.legacyGroup && documentPath(path.join(directory, "labs", `${id}.md`));
    if (legacyPath) files.set(legacyPath, { markdown });
    labPaths[id] = originalPath;
    filesByLab.set(id, file);
    const groupName = module?.title ?? program.title;
    labs.push({
      id, title: data.title, objective: data.description, order: data.order, markdown, scenario: "", steps: [],
      trackId: "hands-on", trackName: "Thực hành", moduleCode: module?.id ?? "capstone", moduleName: groupName,
      domain: groupName, ...data.legacyGroup, difficulty: difficulty[data.difficulty], duration: `${data.estimatedMinutes} phút`,
      services: data.services ?? data.awsServices, relatedQuestionIds: data.relatedQuestionIds,
      sourceUrl: data.sourceUrl, sourceType: data.sourceType, costNote: data.costNote, region: data.region,
      publication: {
        type, moduleId: data.moduleId, prerequisites: data.prerequisites, estimatedMinutes: data.estimatedMinutes,
        mode: data.mode, previousProgressId: data.previousProgressId, documentPath: originalPath,
        englishPath: english?.documentPath, legacyPath,
      },
      ...(english ? { english: { title: english.title, objective: english.description, markdown: english.markdown,
        costNote: english.costNote, duration: `${data.estimatedMinutes} min`, domain: module?.english?.title ?? program.title,
        scenario: "", steps: [] } } : {}),
    });
  }

  const moduleDirectory = path.join(directory, "modules");
  const moduleIds = new Set();
  for (const item of (await entries(moduleDirectory)).filter(discoverable)) {
    const folder = path.join(moduleDirectory, item.name);
    const filename = path.join(folder, "README.md");
    const { data, markdown } = await note(filename, moduleProperties);
    if (moduleIds.has(data.id)) fail(filename, `Duplicate module ID ${data.id}.`);
    moduleIds.add(data.id);
    const labModule = { ...data, markdown, documentPath: await publish(filename, markdown), english: await englishVersion(folder) };
    modules.push(labModule);
    const labsDirectory = path.join(folder, "labs");
    for (const entry of await entries(labsDirectory)) {
      if (discoverable(entry)) await readLab(path.join(labsDirectory, entry.name), "hands-on", labModule);
      else if (entry.isFile() && /^[^_.].*\.md$/i.test(entry.name)) {
        fail(path.join(labsDirectory, entry.name), "Place each lab in its own folder with a README.md.");
      }
    }
    if (!labs.some(({ publication }) => publication.moduleId === labModule.id && publication.type === "hands-on")) {
      fail(filename, "Add at least one published lab to this module.");
    }
    await readLab(path.join(folder, "integration"), "integration", labModule);
  }
  if (modules.length === 0) fail(programFile, "The hands-on program requires at least one module.");
  await readLab(path.join(directory, "capstone"), "capstone");
  const byId = new Map(labs.map((lab) => [lab.id, lab]));
  for (const { id, publication } of labs) {
    if (publication.previousProgressId && publication.previousProgressId !== id && byId.has(publication.previousProgressId)) {
      fail(filesByLab.get(id), `Previous progress ID ${publication.previousProgressId} belongs to another published lab.`);
    }
  }
  const visited = new Set();
  const visiting = new Set();
  function validateDependencies(lab) {
    const { id, publication } = lab;
    const filename = filesByLab.get(id);
    if (visited.has(id)) return;
    if (visiting.has(id)) fail(filename, `Cyclic prerequisite at ${id}.`);
    visiting.add(id);
    if (new Set(publication.prerequisites).size !== publication.prerequisites.length) fail(filename, "Duplicate prerequisite ID.");
    for (const prerequisite of publication.prerequisites) {
      const parent = byId.get(prerequisite);
      if (!parent) fail(filename, `Unknown or draft prerequisite ${prerequisite}.`);
      validateDependencies(parent);
    }
    if (publication.type === "integration" && !publication.prerequisites.some((item) => {
      const parent = byId.get(item).publication;
      return parent.type === "hands-on" && parent.moduleId === publication.moduleId;
    })) fail(filename, "An integration lab must include a hands-on prerequisite from its module.");
    if (publication.type === "capstone" && !labs.filter((item) => item.publication.type === "integration")
      .every((item) => publication.prerequisites.includes(item.id))) fail(filename, "The capstone must reference all module integration labs.");
    visiting.delete(id);
    visited.add(id);
  }
  labs.forEach(validateDependencies);
  const localized = path.join(directory, "README.en.md");
  const english = await isFile(localized) ? (await note(localized, translatedProgramProperties)).data : undefined;
  validateLabDocuments(documents, assets, fail);
  return { handsOn: { ...program, english, modules: ordered(modules) }, labs: ordered(labs), labPaths };
}
