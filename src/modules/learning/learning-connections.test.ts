import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildLearningConnections } from "./learning-connections";
import { saaLabs } from "./saa-data";
import { readSavedSaaBank } from "./saa-question-import";
import { saaTheoryModules } from "./saa-theory";

const bank = readSavedSaaBank(readFileSync("public/question-banks/aws-saa-c03.json", "utf8"));
const connections = buildLearningConnections(saaTheoryModules, saaLabs, bank, true);

describe("SAA learning connections", () => {
  it("connects an SQS question to the queue lesson and decoupling lab in both directions", () => {
    const question = bank.find(({ id }) => id === "saa-sub-7")!;
    expect(question.serviceIds).toContain("sqs");
    const related = connections.byQuestion.get(question.id);
    expect(related?.lessons.map(({ id }) => id)).toContain("resilient-queues");
    expect(related?.labs.map(({ id }) => id)).toContain("decoupled-orders");
    expect(connections.questionsByLesson.get("resilient-queues")).toContain(question);
    expect(connections.questionsByLab.get("decoupled-orders")).toContain(question);
    expect(connections.lessonsByLab.get("decoupled-orders")?.map(({ id }) => id)).toContain("resilient-queues");
  });

  it("requires question evidence beyond a service mentioned in a distractor", () => {
    const question = bank.find(({ id }) => id === "saa-sub-120")!;
    expect(question.serviceIds).toContain("kinesis-data-streams");
    const related = connections.byQuestion.get(question.id);
    expect(related?.labs.map(({ id }) => id) ?? []).not.toContain("kinesis-streaming");
    expect(related?.lessons.map(({ id }) => id) ?? []).not.toContain("kinesis-streaming-basics");
  });

  it("preserves practice links for migrated labs, deduplicates scoped practice and keeps twin question links", () => {
    for (const lab of saaLabs.filter(({ trackId }) => trackId !== "hands-on")) {
      expect(connections.questionsByLab.get(lab.id)?.length).toBeGreaterThan(0);
    }
    for (const group of [...connections.questionsByLesson.values(), ...connections.questionsByLab.values()]) {
      const ids = new Set(group.map(({ id }) => id));
      expect(group.some(({ duplicateOf }) => duplicateOf && ids.has(duplicateOf))).toBe(false);
    }
    const twin = bank.find(({ duplicateOf }) => duplicateOf && connections.byQuestion.has(duplicateOf))!;
    expect(connections.byQuestion.has(twin.id)).toBe(true);
  });
});
