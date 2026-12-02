import { notFound } from "next/navigation";
import { saaCertificationId } from "@/modules/certifications/catalog";
import { getLearningContent } from "@/modules/learning/content-registry";
import { labModuleId, labRouteSegments, labRouteTarget, publishedLabId } from "@/modules/learning/lab-routes";
import { CertificationHub } from "@/modules/learning/workspace";

export const dynamicParams = false;

export function generateStaticParams() {
  return labRouteSegments().map((segments) => ({ segments }));
}

type Props = { params: Promise<{ segments?: string[] }> };

export async function generateMetadata({ params }: Props) {
  const { segments = [] } = await params;
  const target = labRouteTarget(segments);
  const { labs, handsOn } = getLearningContent(saaCertificationId, "en");
  const title = labs.find(({ id }) => id === publishedLabId(target?.itemId))?.title
    ?? handsOn?.modules.find(({ id }) => id === labModuleId(target?.itemId))?.title
    ?? (segments[0] === "journal" ? "Lab Journal" : "AWS Hands-on Labs");
  return { title: `${title} · Certification Hub` };
}

export default async function LabPage({ params }: Props) {
  const { segments = [] } = await params;
  const target = labRouteTarget(segments);
  if (!target) notFound();
  return <CertificationHub initialTarget={target}/>;
}
