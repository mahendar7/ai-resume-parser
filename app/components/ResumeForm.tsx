"use client";

import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  resumeFormSchema,
  type ResumeFormData,
} from "@/schemas/resume-form.schema";
import type { Resume } from "@/types/resume";

type Props = { initialData: Resume | null };

const companyLabelMapping = {
  company: "Company",
  position: "Job Title",
  start: "Start Date",
  end: "End Date",
};

const emptyResume: ResumeFormData = {
  name: "",
  email: "",
  phone: "",
  summary: "",
  skills: [],
  experience: [],
  education: [],
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function ResumeForm({ initialData }: Props) {
  const [skillInput, setSkillInput] = useState("");

  const {
    register,
    control,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResumeFormData>({
    resolver: zodResolver(resumeFormSchema),
    defaultValues: emptyResume,
  });

  const experience = useFieldArray({ control, name: "experience" });
  const education = useFieldArray({ control, name: "education" });
  const skills = watch("skills");

  useEffect(() => {
    if (initialData) reset(initialData);
  }, [initialData, reset]);

  function addSkill(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();

    const skill = skillInput.trim();

    if (
      !skill ||
      skills.some((item) => item.toLowerCase() === skill.toLowerCase())
    )
      return;

    setValue("skills", [...skills, skill], {
      shouldDirty: true,
      shouldValidate: true,
    });
    setSkillInput("");
  }

  function onSubmit(data: ResumeFormData) {
    console.log("Submitted resume:", data);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Personal Information */}
      <section className="space-y-5 rounded-xl border bg-white p-6">
        <h2 className="text-lg font-semibold">Personal Information</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          {(["name", "email", "phone"] as const).map((name) => (
            <Field
              key={name}
              label={name[0].toUpperCase() + name.slice(1)}
              error={errors[name]?.message}
            >
              <input
                {...register(name)}
                type={name === "email" ? "email" : "text"}
                placeholder={`Enter ${name}`}
                className={inputClass}
              />
            </Field>
          ))}
        </div>

        <Field label="Professional Summary">
          <textarea
            {...register("summary")}
            rows={4}
            placeholder="Write a short professional summary..."
            className={inputClass}
          />
        </Field>
      </section>

      {/* Skills */}
      <section className="space-y-4 rounded-xl border bg-white p-6">
        <h2 className="text-lg font-semibold">Skills</h2>

        <input
          value={skillInput}
          onChange={(e) => setSkillInput(e.target.value)}
          onKeyDown={addSkill}
          placeholder="Type a skill and press Enter"
          className={inputClass}
        />

        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-blue-50 px-3 py-1.5 text-sm text-blue-700"
            >
              {skill}
              <button
                type="button"
                onClick={() =>
                  setValue(
                    "skills",
                    skills.filter((s) => s !== skill),
                    { shouldValidate: true },
                  )
                }
                className="ml-2"
                aria-label={`Remove ${skill}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>

        {errors.skills && (
          <p className="text-xs text-red-600">{errors.skills.message}</p>
        )}
      </section>

      {/* Experience */}
      <section className="space-y-5 rounded-xl border bg-white p-6">
        <div className="flex justify-between">
          <h2 className="text-lg font-semibold">Work Experience</h2>
          <button
            type="button"
            onClick={() =>
              experience.append({
                company: "",
                position: "",
                start: "",
                end: "",
                isPresentCompany: false,
                details: [],
              })
            }
            className="text-sm font-medium text-blue-600"
          >
            + Add Experience
          </button>
        </div>

        {experience.fields.map((field, i) => (
          <div key={field.id} className="space-y-4 rounded-lg border p-5">
            <div className="flex justify-between">
              <h3 className="font-medium">Experience {i + 1}</h3>
              <button
                type="button"
                onClick={() => experience.remove(i)}
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {(["company", "position", "start", "end"] as const).map(
                (name) => (
                  <Field
                    key={name}
                    label={companyLabelMapping[name]}
                    error={errors.experience?.[i]?.[name]?.message}
                  >
                    <input
                      {...register(`experience.${i}.${name}`)}
                      disabled={
                        name === "end" &&
                        watch(`experience.${i}.isPresentCompany`)
                      }
                      placeholder={`Enter ${name}`}
                      className={inputClass}
                    />
                  </Field>
                ),
              )}
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                {...register(`experience.${i}.isPresentCompany`)}
              />
              Currently working here
            </label>

            <Field label="Responsibilities">
              <textarea
                value={(watch(`experience.${i}.details`) ?? []).join("\n")}
                onChange={(e) =>
                  setValue(
                    `experience.${i}.details`,
                    e.target.value.split("\n"),
                    { shouldDirty: true },
                  )
                }
                rows={4}
                placeholder="One responsibility per line"
                className={inputClass}
              />
            </Field>
          </div>
        ))}
      </section>

      {/* Education */}
      <section className="space-y-5 rounded-xl border bg-white p-6">
        <div className="flex justify-between">
          <h2 className="text-lg font-semibold">Education</h2>
          <button
            type="button"
            onClick={() =>
              education.append({
                degree: "",
                start: "",
                end: "",
                institution: "",
              })
            }
            className="text-sm font-medium text-blue-600"
          >
            + Add Education
          </button>
        </div>

        {education.fields.map((field, i) => (
          <div key={field.id} className="space-y-4 rounded-lg border p-5">
            <div className="flex justify-between">
              <h3 className="font-medium">Education {i + 1}</h3>
              <button
                type="button"
                onClick={() => education.remove(i)}
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {(["degree", "institution", "start", "end"] as const).map(
                (name) => (
                  <Field
                    key={name}
                    label={
                      {
                        degree: "Degree",
                        institution: "Institution",
                        start: "Start Year",
                        end: "End Year",
                      }[name]
                    }
                    error={errors.education?.[i]?.[name]?.message}
                  >
                    <input
                      {...register(`education.${i}.${name}`)}
                      placeholder={`Enter ${name}`}
                      className={inputClass}
                    />
                  </Field>
                ),
              )}
            </div>
          </div>
        ))}
      </section>

      <div className="flex justify-end border-t pt-5">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Submit Resume
        </button>
      </div>
    </form>
  );
}
