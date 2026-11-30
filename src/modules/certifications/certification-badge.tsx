import Image from "next/image";
import aiPractitionerBadge from "./logos/AIF.png";
import solutionsArchitectBadge from "./logos/SAA-C03.png";
import architectBadge from "./logos/claude-certified-architect-foundations.png";
import developerBadge from "./logos/claude-certified-developer-foundations.png";
import { Icon } from "@/components/hub-ui";
import { aifCertificationId, claudeArchitectCertificationId, claudeDeveloperCertificationId, saaCertificationId } from "./catalog";

const images = new Map([
  [saaCertificationId, solutionsArchitectBadge],
  [aifCertificationId, aiPractitionerBadge],
  [claudeDeveloperCertificationId, developerBadge],
  [claudeArchitectCertificationId, architectBadge],
]);

export function CertificationBadge({ certificationId }: { certificationId: string }) {
  const image = images.get(certificationId);
  return image ? (
    <span className="hub-cert-badge hub-cert-badge--image" aria-hidden="true">
      <Image src={image} alt="" unoptimized/>
    </span>
  ) : (
    <span className="hub-cert-badge hub-cert-badge--fallback" aria-hidden="true">
      <Icon name="certifications" size={18}/>
    </span>
  );
}
