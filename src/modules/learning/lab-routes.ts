import { saaCertificationId } from "../certifications/catalog";
import { getLearningContent } from "./content-registry";
import type { NavigationTarget } from "./workspace-navigation";

export const applicationRoot = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/`;
const prefix = `certifications/${saaCertificationId}/labs/`;
export const labProgramRoot = `${applicationRoot}${prefix}`;
export const labDashboardId = "hands-on";
export const labJournalId = "lab-journal";
const modulePrefix = "hands-on-module-";
const journalPrefix = "lab-journal-";

export function labTarget(id: string): NavigationTarget {
  return { section: "labs", certificationId: saaCertificationId, itemId: id };
}

export function labModuleTarget(id: string): NavigationTarget {
  return { section: "labs", certificationId: saaCertificationId, itemId: modulePrefix + id };
}

export function labJournalTarget(id?: string): NavigationTarget {
  return { section: "labs", certificationId: saaCertificationId, itemId: id ? journalPrefix + id : labJournalId };
}

export function labJournalEntry(itemId?: string) {
  return itemId?.startsWith(journalPrefix) ? itemId.slice(journalPrefix.length) : undefined;
}

export function labModuleId(itemId?: string) {
  return itemId?.startsWith(modulePrefix) ? itemId.slice(modulePrefix.length) : undefined;
}

const { handsOn: program, labs } = getLearningContent(saaCertificationId);
const publishedIds = new Set(labs.map(({ id }) => id));
const moduleIds = new Set(program?.modules.map(({ id }) => id));
const aliases = new Map<string, string>(labs.flatMap(({ id, publication }) => [
  [`hands-on-${id}`, id] as const,
  ...(publication?.previousProgressId ? [[`hands-on-${publication.previousProgressId}`, id] as const] : []),
]));

export function publishedLabId(itemId?: string) {
  return itemId && (publishedIds.has(itemId) ? itemId : aliases.get(itemId));
}

export function labUrl(target: NavigationTarget, certificationId = target.certificationId) {
  if (target.section !== "labs" || certificationId !== saaCertificationId) return undefined;
  const itemId = target.itemId;
  const moduleId = labModuleId(itemId);
  const labId = publishedLabId(itemId);
  if (moduleId && moduleIds.has(moduleId)) return `${labProgramRoot}modules/${moduleId}/`;
  if (labId) return `${labProgramRoot}${labId}/`;
  if (itemId === labJournalId || labJournalEntry(itemId) || (itemId && itemId !== labDashboardId && !itemId.startsWith("hands-on-"))) {
    const entryId = labJournalEntry(itemId) ?? (itemId === labJournalId ? undefined : itemId);
    return `${labProgramRoot}journal/${entryId ? `?lab=${encodeURIComponent(entryId)}` : ""}`;
  }
  return labProgramRoot;
}

export function labRouteSegments() {
  return [[], ["journal"], ...[...moduleIds].map((id) => ["modules", id]), ...[...publishedIds].map((id) => [id])];
}

export function labRouteTarget(segments: readonly string[]): NavigationTarget | undefined {
  if (segments.length === 0) return { section: "labs", certificationId: saaCertificationId, itemId: labDashboardId };
  if (segments.length === 1) {
    const [id] = segments;
    if (id === "journal") return labJournalTarget();
    if (publishedIds.has(id)) return { section: "labs", certificationId: saaCertificationId, itemId: id };
  }
  if (segments.length === 2 && segments[0] === "modules" && moduleIds.has(segments[1])) return labModuleTarget(segments[1]);
}

export function labTargetForUrl(url: URL) {
  if (!url.pathname.startsWith(labProgramRoot)) return undefined;
  const relative = url.pathname.slice(labProgramRoot.length).replace(/\/$/, "");
  const target = labRouteTarget(relative ? relative.split("/") : []);
  const journalId = target?.itemId === labJournalId ? url.searchParams.get("lab") : null;
  return journalId ? labJournalTarget(journalId.slice(0, 160)) : target;
}
