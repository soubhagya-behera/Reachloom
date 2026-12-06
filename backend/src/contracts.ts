import { z } from 'zod';

export const factKindSchema = z.enum(['education', 'experience', 'skill', 'interest', 'project', 'certification', 'opensource']);

// Optional structured Resume-to-Profile fields. All are free text as
// extracted/written (dates are verbatim labels, never parsed into invented
// precision); empty strings are normalized to null by the service.
export const structuredFactFields = {
  organization: z.string().trim().max(160).optional(),
  category: z.string().trim().max(80).optional(),
  employmentType: z.string().trim().max(40).optional(),
  description: z.string().trim().max(2000).optional(),
  grade: z.string().trim().max(40).optional(),
  location: z.string().trim().max(120).optional(),
  url: z.string().trim().max(500).optional(),
  startLabel: z.string().trim().max(60).optional(),
  endLabel: z.string().trim().max(60).optional(),
  technologies: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
};

export const factInputSchema = z.object({
  kind: factKindSchema,
  label: z.string().trim().min(1).max(200),
  detail: z.string().trim().max(500).optional(),
  ...structuredFactFields,
});

export const createProfileSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  headline: z.string().trim().min(1).max(160),
  location: z.string().trim().max(120).optional(),
  summary: z.string().trim().max(2000).optional(),
  facts: z.array(factInputSchema).max(100).default([]),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().max(120).nullable().optional(),
    headline: z.string().trim().min(1).max(160).optional(),
    location: z.string().trim().max(120).nullable().optional(),
    summary: z.string().trim().max(2000).nullable().optional(),
  })
  .refine((value) => value.name !== undefined || value.headline !== undefined || value.location !== undefined || value.summary !== undefined, {
    message: 'At least one field is required',
  });

export const factUpdateSchema = z.object({
  kind: factKindSchema.optional(),
  label: z.string().trim().min(1).max(200).optional(),
  detail: z.string().trim().max(500).optional(),
  confirmed: z.boolean().optional(),
  ...structuredFactFields,
});

export const listQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const generateDraftSchema = z.object({
  founderId: z.string().uuid(),
  tone: z.enum(['concise', 'warm', 'direct']).default('concise'),
});

export const updateDraftSchema = z.object({
  subject: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(5000),
});

export const testSendSchema = z.object({
  to: z.string().email().max(320),
});

export const outreachStateSchema = z.object({
  state: z.enum(['contacted', 'replied', 'follow_up']),
  note: z.string().trim().max(500).optional(),
});

export type FactInput = z.infer<typeof factInputSchema>;
export type FactUpdateInput = z.infer<typeof factUpdateSchema>;
export type CreateProfileInput = z.infer<typeof createProfileSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
