import { NextRequest, NextResponse } from "next/server";
import { getData } from "pdf-parse/worker";
import { PDFParse } from "pdf-parse";

import groq from "@/lib/groq";
import { isAllowedOrigin } from "@/lib/validate-origin";

PDFParse.setWorker(getData());

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  let parser: PDFParse | undefined;

  try {
    const formData = await request.formData();
    const file = formData.get("resume");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Resume file is required." },
        { status: 400 },
      );
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are supported." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    parser = new PDFParse({ data: buffer });

    const { text } = await parser.getText();

    if (!text.trim()) {
      return NextResponse.json(
        { error: "Could not extract text from this PDF." },
        { status: 400 },
      );
    }

    const response = await groq.chat.completions.create({
      //   model: "openai/gpt-oss-20b",
      model: "openai/gpt-oss-20b",
      max_completion_tokens: 8192,
      messages: [
        {
          role: "system",
          content: `
You are an expert resume parser.

Extract all relevant information from the provided resume text.

Return one valid JSON object with exactly this structure:

{
  "name": null,
  "email": null,
  "phone": null,
  "summary": null,
  "skills": [],
  "experience": [
    {
      "company": null,
      "position": null,
      "start": null,
      "end": null,
      "isPresentCompany": false,
      "details": []
    }
  ],
  "education": [
    {
      "degree": null,
      "start": null,
      "end": null,
      "institution": null
    }
  ]
}

Extraction rules:

1. Extract the candidate's name, email, and phone number.
2. Extract the professional summary if available.
3. Extract all technical and professional skills.
4. Extract EVERY work experience entry in the resume.
5. Do not combine multiple companies into one experience entry.
6. For each experience, extract company, position, start date, end date, and responsibilities.
7. Set isPresentCompany to true only when the resume explicitly indicates Present, Current, or ongoing employment.
8. Never assume the latest company is the current company.
9. Extract EVERY education entry.
10. Use null for missing text values.
11. Use empty arrays when no items are found.
12. Do not invent or assume information.
13. Preserve the original meaning of the resume.
14. Return valid JSON only. Do not include Markdown or code fences.
          `,
        },
        {
          role: "user",
          content: text,
        },
      ],
      response_format: {
        type: "json_object",
      },
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      throw new Error("The AI returned an empty response.");
    }

    const result = JSON.parse(content);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Resume parsing error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to parse resume.",
      },
      { status: 500 },
    );
  } finally {
    await parser?.destroy();
  }
}
