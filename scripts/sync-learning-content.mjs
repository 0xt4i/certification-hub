import { copyFile, lstat, mkdir, readdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSON_SCHEMA, load } from "js-yaml";
import { z } from "zod";
import { builtInCertifications } from "../src/modules/certifications/catalog.ts";
import { readLabProgram } from "./read-lab-program.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const vault = path.join(root, "content");
const output = path.join(root, "public", "learning");
const manifest = path.join(root, "src", "modules", "learning", "generated-content.json");

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase slug such as event-streaming.");
const title = (max) => z.string().trim().min(1).max(max);
const order = z.number().int().nonnegative().default(100);
const moduleProperties = z.object({ title: title(120), summary: z.string().max(240).default(""), order });
const topicProperties = z.object({ title: title(120), order });
const lessonProperties = z.object({
  title: title(160), order,
  durationMinutes: z.number().int().min(5).max(240).default(30),
  objective: z.string().max(2000).default(""),
  relatedLabIds: z.array(slug).default([]),
});
const labProperties = z.object({
  title: title(160), order,
  objective: title(2000),
  difficulty: z.enum(["Cơ bản", "Trung cấp", "Nâng cao"]).default("Cơ bản"),
  duration: title(40).default("30 phút"),
  domain: z.string().max(120).default(""),
  trackId: slug.default("practice"), trackName: title(120).default("Thực hành"),
  moduleCode: slug.default("general"), moduleName: title(120).default("Tổng hợp"),
  services: z.array(title(100)).max(20).default([]),
  scenario: z.string().max(8000).default(""), steps: z.array(title(1000)).max(60).default([]),
  sourceType: z.enum(["original", "community-reference"]).optional(),
  sourceUrl: z.httpUrl().max(2048).optional(),
  region: z.string().max(100).optional(), costNote: z.string().max(1000).optional(),
  relatedQuestionIds: z.array(title(160)).default([]),
});
const localizedLabProperties = labProperties.pick({
  title: true, objective: true, domain: true, duration: true, scenario: true, steps: true, costNote: true,
});
const questionReferences = z.array(z.object({ id: title(160) }));

const files = new Map();
const catalogIds = new Set(builtInCertifications.map(({ id }) => id));
const assetExtension = /\.(?:png|jpe?g|webp|gif|pdf)$/i;

function fail(filename, message) {
  throw new Error(`${path.relative(root, filename)}: ${message}`);
}

async function entries(directory) {
  const stat = await lstat(directory).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
  if (!stat) return [];
  if (!stat.isDirectory() || stat.isSymbolicLink()) fail(directory, "Expected a regular directory.");
  const items = await readdir(directory, { withFileTypes: true });
  for (const item of items) {
    if (item.isSymbolicLink()) fail(path.join(directory, item.name), "Symbolic links are not supported in learning content.");
  }
  return items.sort((left, right) => left.name.localeCompare(right.name, "en"));
}

async function note(filename, properties) {
  const stat = await lstat(filename).catch((error) => {
    if (error.code === "ENOENT") fail(filename, "Required note not found.");
    throw error;
  });
  if (!stat.isFile()) fail(filename, "Expected a regular Markdown file.");
  const text = await readFile(filename, "utf8").catch((error) => {
    if (error.code === "ENOENT") fail(filename, "Required note not found.");
    throw error;
  });
  const parts = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  if (!parts) fail(filename, "Start the note with YAML properties between two --- lines.");
  try {
    return { data: properties.parse(load(parts[1], { schema: JSON_SCHEMA })), markdown: text.slice(parts[0].length).replace(/^\r?\n/, "") };
  } catch (error) {
    const message = error instanceof z.ZodError ? error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ") : error.message;
    fail(filename, message);
  }
}

function documentPath(filename) {
  return path.relative(vault, filename).split(path.sep).join("/");
}

function ordered(records) {
  return records.sort((left, right) => left.order - right.order || left.id.localeCompare(right.id, "en"))
    .map((record) => {
      const item = { ...record };
      delete item.order;
      return item;
    });
}

async function walk(directory, visit) {
  for (const entry of await entries(directory)) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(filename, visit);
    else if (entry.isFile()) await visit(filename);
  }
}

function markdownFiles(items) {
  return items.filter((entry) => entry.isFile() && !entry.name.startsWith("_") && entry.name.toLowerCase().endsWith(".md"));
}

function idFor(filename, value) {
  const result = slug.safeParse(value);
  if (!result.success) fail(filename, result.error.issues[0].message);
  return result.data;
}

async function readCertification(certificationId) {
  const directory = path.join(vault, certificationId);
  const modules = [];
  const lessonPaths = {};
  const ids = new Set();
  const addId = (filename, value) => {
    const id = idFor(filename, value);
    if (ids.has(id)) fail(filename, `Duplicate ID ${id} in ${certificationId}.`);
    ids.add(id);
    return id;
  };

  const programIds = new Set();
  const hasProgram = (await entries(directory)).some((entry) => entry.name === "modules" && entry.isDirectory());
  const discovered = hasProgram ? await readLabProgram(directory, {
    entries, note, fail, files, documentPath, walk,
    addId(filename, value) {
      const id = idFor(filename, value);
      if (programIds.has(id)) fail(filename, `Duplicate lab ID ${id}.`);
      programIds.add(id);
      return id;
    },
  }) : undefined;
  const { labs = [], labPaths = {}, handsOn } = discovered ?? {};

  const labDirectory = path.join(directory, "labs");
  const englishLabDirectory = path.join(labDirectory, "_en");
  const englishLabs = new Set(discovered ? [] : markdownFiles(await entries(englishLabDirectory)).map(({ name }) => name));
  for (const entry of discovered ? [] : markdownFiles(await entries(labDirectory))) {
    const filename = path.join(labDirectory, entry.name);
    const id = addId(filename, path.parse(entry.name).name);
    const { data, markdown } = await note(filename, labProperties);
    if (!markdown.trim() && !(data.scenario.trim() && data.steps.length)) fail(filename, "Add a Markdown body or supply both scenario and steps.");
    if (markdown.length > 50_000) fail(filename, "Lab Markdown may contain at most 50,000 characters.");
    labPaths[id] = documentPath(filename);
    const scenario = data.scenario ? `## Tình huống\n\n${data.scenario}` : "";
    const steps = data.steps.length ? `## Các bước\n\n${data.steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}` : "";
    files.set(labPaths[id], { markdown: [scenario, steps, markdown].filter(Boolean).join("\n\n") });
    const translation = englishLabs.delete(entry.name) ? await note(path.join(englishLabDirectory, entry.name), localizedLabProperties) : undefined;
    if (translation && translation.markdown.length > 50_000) fail(filename, "Translated Markdown may contain at most 50,000 characters.");
    labs.push({ id, ...data, ...(markdown.trim() ? { markdown } : {}),
      ...(translation ? { english: { ...translation.data, markdown: translation.markdown } } : {}) });
  }
  if (englishLabs.size) fail(englishLabDirectory, `Missing original lab for ${[...englishLabs].join(", ")}.`);

  async function readLessons(lessonDirectory, items, topicId) {
    const lessons = [];
    for (const item of markdownFiles(items)) {
      const filename = path.join(lessonDirectory, item.name);
      const id = addId(filename, path.parse(item.name).name);
      const { data, markdown } = await note(filename, lessonProperties);
      if (!markdown.trim()) fail(filename, "Add the lesson content below the YAML properties.");
      if (markdown.length > 50_000) fail(filename, "Lesson Markdown may contain at most 50,000 characters.");
      for (const labId of data.relatedLabIds) {
        if (!Object.hasOwn(labPaths, labId)) fail(filename, `Lab ${labId} does not exist in ${certificationId}/labs.`);
      }
      lessonPaths[id] = documentPath(filename);
      lessons.push({ id, ...data, ...(topicId ? { topicId } : {}) });
    }
    return ordered(lessons);
  }

  const theory = path.join(directory, "theory");
  const groups = await entries(theory);
  for (const entry of markdownFiles(groups)) fail(path.join(theory, entry.name), "Place lessons in a module folder with a _module.md file.");
  for (const entry of groups.filter((item) => item.isDirectory() && !/^[_.]/.test(item.name))) {
    const moduleDirectory = path.join(theory, entry.name);
    const id = addId(moduleDirectory, entry.name);
    const { data } = await note(path.join(moduleDirectory, "_module.md"), moduleProperties);
    const items = await entries(moduleDirectory);
    const topicRecords = [];
    for (const item of items.filter((child) => child.isDirectory() && !/^[_.]/.test(child.name))) {
      const topicDirectory = path.join(moduleDirectory, item.name);
      const topicId = idFor(topicDirectory, item.name);
      const { data: topic } = await note(path.join(topicDirectory, "_topic.md"), topicProperties);
      const children = await entries(topicDirectory);
      const nested = children.find((child) => child.isDirectory() && !/^[_.]/.test(child.name));
      if (nested) fail(path.join(topicDirectory, nested.name), "Place lesson notes directly in the topic folder.");
      topicRecords.push({ id: topicId, ...topic, lessons: await readLessons(topicDirectory, children, topicId) });
    }

    const orderedTopics = ordered(topicRecords);
    const topics = orderedTopics.map(({ id, title }) => ({ id, title }));
    const ungrouped = await readLessons(moduleDirectory, items);
    const lessons = [...orderedTopics.flatMap((topic) => topic.lessons), ...ungrouped];
    modules.push({ id, ...data, ...(topics.length ? { topics } : {}), lessons });
  }

  const linkedLabs = labs.filter(({ relatedQuestionIds }) => relatedQuestionIds.length);
  if (linkedLabs.length) {
    const bank = path.join(root, "public", "question-banks", `${certificationId}.json`);
    let questionRows;
    try {
      questionRows = questionReferences.parse(JSON.parse(await readFile(bank, "utf8")));
    } catch (error) {
      fail(bank, error.message);
    }
    const questions = new Set(questionRows.map(({ id }) => id));
    for (const lab of linkedLabs) {
      for (const id of lab.relatedQuestionIds) {
        if (!questions.has(id)) fail(path.join(vault, labPaths[lab.id]), `Question ${id} does not exist in ${certificationId}.`);
      }
    }
  }

  await walk(path.join(directory, "assets"), (filename) => {
    if (assetExtension.test(filename)) files.set(documentPath(filename), { filename });
  });
  return { labs: ordered(labs), modules: ordered(modules), lessonPaths, labPaths, handsOn };
}

try {
  const certifications = {};
  for (const entry of (await entries(vault)).filter((item) => item.isDirectory() && !/^[_.]/.test(item.name))) {
    if (!catalogIds.has(entry.name)) fail(path.join(vault, entry.name), "Use a certification ID from src/modules/certifications/catalog.ts.");
    certifications[entry.name] = await readCertification(entry.name);
  }
  if (!Object.keys(certifications).length) fail(vault, "No certification folders to publish.");
  const obsolete = [];
  await walk(output, (filename) => {
    const relative = path.relative(output, filename).split(path.sep).join("/");
    if (!files.has(relative)) obsolete.push(filename);
  });
  for (const [relative, file] of files) {
    const destination = path.join(output, relative);
    await mkdir(path.dirname(destination), { recursive: true });
    if (file.filename) await copyFile(file.filename, destination);
    else await writeFile(destination, file.markdown, "utf8");
  }
  for (const filename of obsolete) await unlink(filename);
  const JSONOutput = `${JSON.stringify(certifications, null, 2)}\n`;
  const previous = await readFile(manifest, "utf8").catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
  if (previous !== JSONOutput) {
    const temporaryManifest = `${manifest}.${process.pid}.tmp`;
    await writeFile(temporaryManifest, JSONOutput, "utf8");
    await rename(temporaryManifest, manifest);
  }
  console.log(`Published ${Object.keys(certifications).length} certification folders and ${files.size} learning files.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
