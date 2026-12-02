import { getLabProgramIds, getLearningContent } from "./content-registry";
import type { NavigationTarget } from "./workspace-navigation";

export const applicationRoot = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/`;
const certificationRoot = `${applicationRoot}certifications/`;
export const labDashboardId = "hands-on";
export const labJournalId = "lab-journal";
const modulePrefix = "hands-on-module-";
const journalPrefix = "lab-journal-";

export function labTarget(certificationId: string, id: string): NavigationTarget {
  return { section: "labs", certificationId, itemId: id };
}

export function labModuleTarget(certificationId: string, id: string): NavigationTarget {
  return labTarget(certificationId, modulePrefix + id);
}

export function labJournalTarget(certificationId: string, id?: string): NavigationTarget {
  return labTarget(certificationId, id ? journalPrefix + id : labJournalId);
}

export function labJournalEntry(itemId?: string) {
  return itemId?.startsWith(journalPrefix) ? itemId.slice(journalPrefix.length) : undefined;
}

export function labModuleId(itemId?: string) {
  return itemId?.startsWith(modulePrefix) ? itemId.slice(modulePrefix.length) : undefined;
}

const programs = new Map(getLabProgramIds().map((certificationId) => {
  const { handsOn, labs } = getLearningContent(certificationId);
  return [certificationId, {
    publishedIds: new Set(labs.map(({ id }) => id)),
    moduleIds: new Set(handsOn?.modules.map(({ id }) => id)),
    aliases: new Map<string, string>(labs.flatMap(({ id, publication }) => [
      [`hands-on-${id}`, id] as const,
      ...(publication?.previousProgressId ? [[`hands-on-${publication.previousProgressId}`, id] as const] : []),
    ])),
  }];
}));

export function publishedLabId(certificationId: string, itemId?: string) {
  const program = programs.get(certificationId);
  return itemId && (program?.publishedIds.has(itemId) ? itemId : program?.aliases.get(itemId));
}

export function labUrl(target: NavigationTarget, certificationId = target.certificationId) {
  if (target.section !== "labs" || !certificationId) return undefined;
  const program = programs.get(certificationId);
  if (!program) return undefined;
  const labProgramRoot = `${certificationRoot}${certificationId}/labs/`;
  const itemId = target.itemId;
  const moduleId = labModuleId(itemId);
  const labId = publishedLabId(certificationId, itemId);
  if (moduleId && program.moduleIds.has(moduleId)) return `${labProgramRoot}modules/${moduleId}/`;
  if (labId) return `${labProgramRoot}${labId}/`;
  if (itemId === labJournalId || labJournalEntry(itemId) || (itemId && itemId !== labDashboardId && !itemId.startsWith("hands-on-"))) {
    const entryId = labJournalEntry(itemId) ?? (itemId === labJournalId ? undefined : itemId);
    return `${labProgramRoot}journal/${entryId ? `?lab=${encodeURIComponent(entryId)}` : ""}`;
  }
  return labProgramRoot;
}

export function labRouteSegments(certificationId: string) {
  const program = programs.get(certificationId);
  if (!program) return [];
  const { moduleIds, publishedIds } = program;
  return [[], ["journal"], ...[...moduleIds].map((id) => ["modules", id]), ...[...publishedIds].map((id) => [id])];
}

export function labRouteTarget(certificationId: string, segments: readonly string[]): NavigationTarget | undefined {
  const program = programs.get(certificationId);
  if (!program) return undefined;
  if (segments.length === 0) return labTarget(certificationId, labDashboardId);
  if (segments.length === 1) {
    const [id] = segments;
    if (id === "journal") return labJournalTarget(certificationId);
    if (program.publishedIds.has(id)) return labTarget(certificationId, id);
  }
  if (segments.length === 2 && segments[0] === "modules" && program.moduleIds.has(segments[1])) return labModuleTarget(certificationId, segments[1]);
}

export function labTargetForUrl(url: URL) {
  if (!url.pathname.startsWith(certificationRoot)) return undefined;
  const [certificationId, section, ...segments] = url.pathname.slice(certificationRoot.length).replace(/\/$/, "").split("/");
  if (section !== "labs") return undefined;
  const target = labRouteTarget(certificationId, segments);
  const journalId = target?.itemId === labJournalId ? url.searchParams.get("lab") : null;
  return journalId ? labJournalTarget(certificationId, journalId.slice(0, 160)) : target;
}
