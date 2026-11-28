import { z } from "zod";

export const vendorSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().max(2000).optional(),
  logo: z.string().url().optional().or(z.literal("")),
  brandColor: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  websiteUrl: z.string().url().optional().or(z.literal("")),
  docsUrl: z.string().url().optional().or(z.literal("")),
  status: z.enum(["active", "inactive"]),
});

export const certificationSchema = z.object({
  vendorId: z.string().cuid(),
  name: z.string().trim().min(1).max(180),
  shortName: z.string().trim().max(40).optional(),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().max(4000).optional(),
  level: z.string().trim().max(80).optional(),
  category: z.string().trim().max(80).optional(),
  officialUrl: z.string().url().optional().or(z.literal("")),
  officialTrainingUrl: z.string().url().optional().or(z.literal("")),
  estimatedPreparationHours: z.number().positive().optional(),
  validityMonths: z.number().int().positive().optional(),
  renewalRequirements: z.string().max(4000).optional(),
  status: z.enum(["active", "inactive", "retired"]),
});

export const examBlueprintSchema = z.object({
  certificationId: z.string().cuid(),
  examCode: z.string().trim().min(1).max(80),
  version: z.string().trim().min(1).max(40),
  effectiveDate: z.string().datetime().optional(),
  retirementDate: z.string().datetime().optional(),
  durationMinutes: z.number().int().positive(),
  questionCount: z.number().int().positive(),
  assessmentTypes: z.array(z.string()).default([]),
  scoringStrategy: z.record(z.string(), z.unknown()),
  officialGuideUrl: z.string().url().optional().or(z.literal("")),
  verificationStatus: z.enum(["unverified", "verified"]),
});
