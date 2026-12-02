import type { Certification } from "./domain";

export const saaCertificationId = "aws-saa-c03";
export const aifCertificationId = "aws-aif-c01";
export const ckaCertificationId = "cncf-cka";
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
    description: "Thực hành kiến trúc AWS theo module và luyện thi chứng chỉ SAA-C03.",
    isBuiltIn: true,
  },
  {
    id: ckaCertificationId,
    vendor: "CNCF / Linux Foundation",
    name: "Certified Kubernetes Administrator",
    examCode: "CKA",
    level: "Intermediate",
    description: "Thực hành quản trị Kubernetes theo năm nhóm kỹ năng CKA và lưu bằng chứng sau mỗi lab.",
    isBuiltIn: true,
  },
  {
    id: aifCertificationId,
    vendor: "Amazon Web Services",
    name: "AWS Certified AI Practitioner",
    examCode: "AIF-C01",
    level: "Foundational",
    description: "Ôn câu hỏi theo các miền kiến thức AIF-C01 và làm bài thi mô phỏng.",
    isBuiltIn: true,
  },
  {
    id: claudeDeveloperCertificationId,
    vendor: "Anthropic",
    name: "Claude Certified Developer – Foundations",
    examCode: "CCDV-F",
    level: "Foundations",
    description: "Ôn 95 câu CCDV-F, luyện theo danh sách đã đánh dấu hoặc làm đề mô phỏng 53 câu.",
    isBuiltIn: true,
  },
  {
    id: claudeArchitectCertificationId,
    vendor: "Anthropic",
    name: "Claude Certified Architect – Foundations",
    examCode: "CCAR-F",
    level: "Foundations",
    description: "Ôn 166 câu hỏi theo 8 chủ đề kiến trúc Claude và làm bài thi mô phỏng.",
    isBuiltIn: true,
  },
  {
    id: claudeDeveloperProfessionalCertificationId,
    vendor: "Anthropic",
    name: "Claude Certified Developer – Professional",
    examCode: "CCDV-P",
    level: "Professional",
    description: "Ôn câu hỏi tình huống về phát triển ứng dụng với Claude và làm bài thi mô phỏng.",
    isBuiltIn: true,
  },
];
