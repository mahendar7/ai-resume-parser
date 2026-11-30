import { z } from "zod";

export const resumeSchema = z.object({
  resume: z
    .custom<FileList>()
    .refine((files) => files?.length > 0, "Resume is required")
    .refine(
      (files) => files?.[0]?.type === "application/pdf",
      "Only PDF files are allowed",
    )
    .refine(
      (files) => files?.[0]?.size <= 5 * 1024 * 1024,
      "Maximum file size is 5 MB",
    ),
});

export type ResumeFormData = z.infer<typeof resumeSchema>;
