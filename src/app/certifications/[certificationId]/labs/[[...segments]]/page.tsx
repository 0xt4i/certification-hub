import { notFound } from "next/navigation";
import { getLabProgramIds, getLearningContent } from "@/modules/learning/content-registry";
import { labModuleId, labRouteSegments, labRouteTarget, publishedLabId } from "@/modules/learning/lab-routes";
import { CertificationHub } from "@/modules/learning/workspace";

export const dynamicParams = false;

export function generateStaticParams() {
  return getLabProgramIds().flatMap((certificationId) =>
    labRouteSegments(certificationId).map((segments) => ({ certificationId, segments })));
}

type Props = { params: Promise<{ certificationId: string; segments?: string[] }> };

export async function generateMetadata({ params }: Props) {
  const { certificationId, segments = [] } = await params;
  const target = labRouteTarget(certificationId, segments);
  const { labs, handsOn } = getLearningContent(certificationId, "en");
  const title = labs.find(({ id }) => id === publishedLabId(certificationId, target?.itemId))?.title
    ?? handsOn?.modules.find(({ id }) => id === labModuleId(target?.itemId))?.title
    ?? (segments[0] === "journal" ? "Lab Journal" : handsOn?.navigationTitle ?? "Hands-on Labs");
  return { title: `${title} · Certification Hub` };
}

export default async function LabPage({ params }: Props) {
  const { certificationId, segments = [] } = await params;
  const target = labRouteTarget(certificationId, segments);
  if (!target) notFound();
  return <CertificationHub initialTarget={target}/>;
}
