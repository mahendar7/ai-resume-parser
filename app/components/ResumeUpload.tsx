"use client";

import { useState } from "react";

import type { Resume } from "@/types/resume";

type Props = {
  onParsed: (data: Resume) => void;
};

export default function ResumeUpload({ onParsed }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleUpload() {
    if (!file) return;

    try {
      setLoading(true);
      setError("");

      const formData = new FormData();
      formData.append("resume", file);

      const response = await fetch("/api/parse-resume", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to parse resume.");
      }

      const resume: Resume = {
        name: data.name ?? "",
        email: data.email ?? "",
        phone: data.phone ?? "",
        summary: data.summary ?? "",
        skills: data.skills ?? [],
        experience: (data.experience ?? []).map(
          (item: Resume["experience"][number]) => ({
            company: item.company ?? "",
            position: item.position ?? "",
            start: item.start ?? "",
            end: item.end ?? "",
            isPresentCompany: item.isPresentCompany ?? false,
            details: item.details ?? [],
          }),
        ),
        education: (data.education ?? []).map(
          (item: Resume["education"][number]) => ({
            degree: item.degree ?? "",
            start: item.start ?? "",
            end: item.end ?? "",
            institution: item.institution ?? "",
          }),
        ),
      };

      onParsed(resume);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Import your resume
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Upload a PDF and let AI fill in your information. You can edit
          everything afterward.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setError("");
          }}
          className="block w-full rounded-lg border border-slate-200 bg-slate-50 p-2 text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-blue-700"
        />

        <button
          type="button"
          onClick={handleUpload}
          disabled={!file || loading}
          className="shrink-0 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Parsing..." : "Upload & Parse"}
        </button>
      </div>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </section>
  );
}
