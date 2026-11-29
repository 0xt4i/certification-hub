import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseSaaDirectory } from "../src/modules/learning/saa-question-import.ts";

const dataDir = fileURLToPath(new URL("../aws-saa-c03/data/", import.meta.url));
const outputDir = new URL("../public/question-banks/", import.meta.url);
const output = new URL("aws-saa-c03.json", outputDir);
const entries = await readdir(dataDir, { recursive: true, withFileTypes: true });
const files = await Promise.all(entries.filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
  .map(async (entry) => {
    const path = join(entry.parentPath, entry.name);
    return {
      webkitRelativePath: `data/${relative(dataDir, path).replaceAll("\\", "/")}`,
      size: (await stat(path)).size,
      text: () => readFile(path, "utf8"),
    };
  }));
files.sort((left, right) => left.webkitRelativePath.localeCompare(right.webkitRelativePath));

const questions = await parseSaaDirectory(files);
const sourcePaths = new Set(files.map((file) => file.webkitRelativePath));
for (const name of ["questions.json", "main.json", "sets.json", "external/aws_quiz_final.json"]) {
  if (!sourcePaths.has(`data/${name}`)) throw new Error(`Missing SAA source file: ${name}`);
}
await mkdir(outputDir, { recursive: true });
await writeFile(output, `[\n${questions.map((question) => JSON.stringify(question)).join(",\n")}\n]\n`);
console.log(`Bundled ${questions.length} SAA-C03 questions.`);
