import type { Certification } from "./domain";

export const saaCertificationId = "aws-saa-c03";

export const builtInCertifications: Certification[] = [
  {
    id: saaCertificationId,
    vendor: "Amazon Web Services",
    name: "Solutions Architect – Associate",
    examCode: "SAA-C03",
    level: "Associate",
    description: "Bộ nội dung học tập minh họa hiện có trong Certification Hub.",
    isBuiltIn: true,
  },
];
