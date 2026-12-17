import { describe, expect, it } from "vitest";

import { downloadOptions } from "./downloads";
import type { Job } from "./jobs";

const base = {
  job_id: "j1",
  status: "done",
  progress_stage: null,
  job_type: "video",
  title: "T",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
  duration_seconds: 60,
  billed_cents: 10,
  document_url: "/d.md",
  document_bundle_url: "/d.zip",
  document_docx_url: "/d.docx",
  document_pdf_url: "/d.pdf",
  document_transcript_json_url: "/t.json",
} as unknown as Job;

describe("downloadOptions", () => {
  it("lists every file the job has, in menu order", () => {
    expect(downloadOptions(base).map((o) => o.kind)).toEqual(["markdown", "zip", "word", "pdf", "json"]);
  });

  it("names the files after the job", () => {
    expect(downloadOptions(base).map((o) => o.filename)).toEqual(["j1.md", "j1.zip", "j1.docx", "j1.pdf", "j1.transcript.json"]);
  });

  it("offers only what exists", () => {
    const job = { ...base, document_bundle_url: undefined, document_pdf_url: undefined, research_url: "/r.md" } as Job;
    expect(downloadOptions(job).map((o) => o.kind)).toEqual(["markdown", "word", "json", "research"]);
  });

  it("offers nothing until the job is done, once the document has expired, or for a generated video", () => {
    expect(downloadOptions({ ...base, status: "processing" } as Job)).toEqual([]);
    expect(downloadOptions({ ...base, retention_expired: true } as Job)).toEqual([]);
    expect(downloadOptions({ ...base, job_type: "video_gen" } as Job)).toEqual([]);
  });
});
