import { describe, expect, it } from "vitest";
import { groupLabsByModule, saaLabs, scoreQuestions } from "./saa-data";
import type { PracticeQuestion } from "./saa-data";

describe("SAA learning links", () => {
  it("publishes the IAM lab with its curated practice questions", () => {
    const lab = saaLabs.find(({ id }) => id === "iam-users-groups-roles");
    expect(lab?.relatedQuestionIds).toEqual(["saa-sub-268", "saa-sub-272", "saa-main-10727"]);
  });

  it("scores only questions answered correctly", () => {
    const questions: PracticeQuestion[] = ["example-1", "example-2"].map((id) => ({
      id, domain: "Example", prompt: "Practice question", explanation: "",
      options: [{ id: "a", text: "First" }, { id: "b", text: "Second" }], correctOptionId: "b",
    }));
    const result = scoreQuestions(questions, { "example-1": "b", "example-2": "a" });

    expect(result).toEqual({ correct: 1, total: 2, percentage: 50 });
  });

  it("groups the community Kinesis lab by its track and module", () => {
    const group = groupLabsByModule(saaLabs).find((item) => item.moduleCode === "01-kinesis");

    expect(group?.trackName).toBe("Phân tích và truyền dữ liệu");
    expect(group?.moduleName).toBe("Amazon Kinesis Data Streams");
    expect(group?.labs.map(({ id }) => id)).toEqual(["kinesis-streaming"]);
  });
});
