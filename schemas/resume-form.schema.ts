import { z } from "zod";

export const resumeFormSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(20, "Phone number is too long")
    .regex(/^[+\d\s()-]+$/, "Enter a valid phone number"),

  summary: z.string(),

  skills: z.array(z.string()).min(1, "Add at least one skill"),

  experience: z.array(
    z
      .object({
        company: z.string().trim().min(1, "Company is required"),
        position: z.string().trim().min(1, "Job title is required"),
        start: z.string().trim().min(1, "Start date is required"),
        end: z.string(),
        isPresentCompany: z.boolean(),
        details: z.array(z.string()),
      })
      .refine((item) => item.isPresentCompany || item.end.trim().length > 0, {
        message: "End date is required",
        path: ["end"],
      }),
  ),

  education: z.array(
    z.object({
      degree: z.string().trim().min(1, "Degree is required"),
      start: z.string().trim().min(1, "Start year is required"),
      end: z.string().trim().min(1, "End year is required"),
      institution: z.string().trim().min(1, "Institution is required"),
    }),
  ),
});

export type ResumeFormData = z.infer<typeof resumeFormSchema>;
