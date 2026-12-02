import { z } from "zod";
import type { IconName } from "@/components/hub-ui";

export const navigation = [
  { label: "Không gian", items: [
    { id: "overview", label: "Tổng quan" },
    { id: "certifications", label: "Chứng chỉ" },
    { id: "planner", label: "Kế hoạch học" },
  ] },
  { label: "Học tập", items: [
    { id: "labs", label: "Nhật ký lab" },
    { id: "materials", label: "Thư viện tài liệu" },
    { id: "flashcards", label: "Flashcards" },
  ] },
  { label: "Luyện tập", items: [
    { id: "practice", label: "Câu hỏi luyện tập" },
    { id: "exam", label: "Thi thử" },
    { id: "analytics", label: "Phân tích học tập" },
  ] },
] as const satisfies readonly { label: string; items: readonly { id: IconName; label: string }[] }[];

export const settings = { id: "settings", label: "Cài đặt" } as const;
export const destinations = [...navigation[0].items, ...navigation[1].items, ...navigation[2].items, settings];
const archivedSections = ["theory", "knowledge"] as const;
export type Section = (typeof destinations)[number]["id"] | (typeof archivedSections)[number];

export type PracticeScope = { kind: "lesson" | "lab"; id: string } | { kind: "completedLabs" };
export type QuestionLocation = { section: "practice" | "exam"; itemId: string; practiceScope?: PracticeScope };
export type NavigationTarget = {
  section: Section;
  itemId?: string;
  certificationId?: string;
  practiceScope?: PracticeScope;
  openQuestionReader?: boolean;
  returnToQuestion?: QuestionLocation;
  fragment?: string;
};
export type SearchEntry = NavigationTarget & { title: string; detail: string; keywords?: string };
const practiceScopeSchema = z.union([
  z.object({ kind: z.enum(["lesson", "lab"]), id: z.string().min(1) }),
  z.object({ kind: z.literal("completedLabs") }),
]);
const questionLocationSchema = z.object({
  section: z.enum(["practice", "exam"]),
  itemId: z.string().min(1),
  practiceScope: practiceScopeSchema.optional(),
});
const workspaceTargetSchema = z.object({
  section: z.enum([...destinations.map(({ id }) => id), ...archivedSections]),
  certificationId: z.string().min(1),
  itemId: z.string().min(1).optional(),
  practiceScope: practiceScopeSchema.optional(),
  openQuestionReader: z.boolean().optional(),
  returnToQuestion: questionLocationSchema.optional(),
  fragment: z.string().min(1).max(300).optional(),
});
const workspaceHistoryKey = "certificationHub";
const workspaceHistorySchema = z.object({
  [workspaceHistoryKey]: z.object({
    position: z.int().nonnegative(),
    target: workspaceTargetSchema,
  }),
});
export type WorkspaceHistoryEntry = z.infer<typeof workspaceHistorySchema>[typeof workspaceHistoryKey];

export function readWorkspaceHistory(state: unknown) {
  const entry = workspaceHistorySchema.safeParse(state).data?.[workspaceHistoryKey];
  return entry && { ...entry, target: { ...activeWorkspaceTarget(entry.target), certificationId: entry.target.certificationId } };
}

export function activeWorkspaceTarget(target: NavigationTarget): NavigationTarget {
  if (target.section === "theory" || target.section === "knowledge") {
    return { section: "labs", certificationId: target.certificationId, returnToQuestion: target.returnToQuestion };
  }
  if (target.practiceScope?.kind === "lesson") return { ...target, practiceScope: undefined };
  return target;
}

export function workspaceHistoryState(target: NavigationTarget, certificationId: string, position: number) {
  return workspaceHistorySchema.parse({
    [workspaceHistoryKey]: {
      position,
      target: { ...activeWorkspaceTarget(target), certificationId },
    },
  });
}

export function foldSearchText(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{Mark}/gu, "").replaceAll("đ", "d");
}

export function searchContent(entries: SearchEntry[], query: string) {
  const phrase = foldSearchText(query.trim()).replace(/\s+/g, " ");
  if (!phrase) return entries.slice(0, 6);

  const terms = phrase.split(" ");
  return entries.flatMap((entry) => {
    const title = foldSearchText(entry.title);
    if (title === phrase) return [{ entry, score: 3 }];
    if (title.includes(phrase)) return [{ entry, score: 2 }];
    if (terms.every((term) => title.includes(term))) return [{ entry, score: 1 }];
    const text = `${title} ${foldSearchText(`${entry.detail} ${entry.keywords ?? ""}`)}`;
    return terms.every((term) => text.includes(term)) ? [{ entry, score: 0 }] : [];
  }).sort((left, right) => right.score - left.score).slice(0, 20).map(({ entry }) => entry);
}
