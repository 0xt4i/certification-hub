import type { Certification } from "./domain";

export const saaCertificationId = "aws-saa-c03";
export const aifCertificationId = "aws-aif-c01";
export const claudeDeveloperCertificationId = "anthropic-ccdv-f";
export const claudeArchitectCertificationId = "anthropic-ccar-f";
export const claudeDeveloperProfessionalCertificationId = "anthropic-ccdv-p";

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
  {
    id: aifCertificationId,
    vendor: "Amazon Web Services",
    name: "AWS Certified AI Practitioner",
    examCode: "AIF-C01",
    level: "Foundational",
    description: "Lộ trình lý thuyết tiếng Việt theo năm miền kiến thức AIF-C01, có ví dụ và câu tự kiểm tra.",
    isBuiltIn: true,
  },
  {
    id: claudeDeveloperCertificationId,
    vendor: "Anthropic",
    name: "Claude Certified Developer – Foundations",
    examCode: "CCDV-F",
    level: "Foundations",
    description: "95 câu luyện tập tiếng Anh từ CCDV-F Practice Quiz. Ôn theo danh sách câu đánh dấu hoặc làm đề mô phỏng 53 câu.",
    isBuiltIn: true,
  },
  {
    id: claudeArchitectCertificationId,
    vendor: "Anthropic",
    name: "Claude Certified Architect – Foundations",
    examCode: "CCAR-F",
    level: "Foundations",
    description: "166 câu hỏi theo 8 chủ đề kiến trúc Claude, kèm lời giải tiếng Việt và đề thi mô phỏng.",
    isBuiltIn: true,
  },
  {
    id: claudeDeveloperProfessionalCertificationId,
    vendor: "Anthropic",
    name: "Claude Certified Developer – Professional",
    examCode: "CCDV-P",
    level: "Professional",
    description: "Ôn câu hỏi tình huống tiếng Anh với lời giải tiếng Việt và chế độ thi mô phỏng.",
    isBuiltIn: true,
  },
];
