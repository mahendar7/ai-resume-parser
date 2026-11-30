"use client";

import { useState } from "react";

import ResumeUpload from "./components/ResumeUpload";
import ResumeForm from "./components/ResumeForm";

import type { Resume } from "@/types/resume";

export default function Home() {
  const [parsedResume, setParsedResume] = useState<Resume | null>(null);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-7xl space-y-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">
            AI Resume Parser
          </h1>
          <p className="mt-2 text-slate-500">
            Upload your resume or enter your details manually.
          </p>
        </header>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-8">
            <ResumeUpload onParsed={setParsedResume} />
          </aside>

          <section className="min-w-0">
            <ResumeForm initialData={parsedResume} />
          </section>
        </div>
      </div>
    </main>
  );
}
