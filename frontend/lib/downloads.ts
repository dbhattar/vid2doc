import type { Job } from "@/lib/jobs";

export type DownloadKind = "markdown" | "zip" | "word" | "pdf" | "json" | "research";

export type DownloadOption = { kind: DownloadKind; label: string; url: string; filename: string };

/** The files a finished document can be downloaded as, in the order the menu shows them.
 * Only what the job actually has: a missing URL is simply not offered. A generated video
 * is downloaded elsewhere, and a document past its retention window has nothing to offer. */
export function downloadOptions(job: Job): DownloadOption[] {
  if (job.status !== "done" || job.retention_expired || job.job_type === "video_gen") return [];
  const id = job.job_id;
  const all: (DownloadOption | null)[] = [
    job.document_url ? { kind: "markdown", label: "Markdown", url: job.document_url, filename: `${id}.md` } : null,
    job.document_bundle_url ? { kind: "zip", label: "Markdown + images (.zip)", url: job.document_bundle_url, filename: `${id}.zip` } : null,
    job.document_docx_url ? { kind: "word", label: "Word", url: job.document_docx_url, filename: `${id}.docx` } : null,
    job.document_pdf_url ? { kind: "pdf", label: "PDF", url: job.document_pdf_url, filename: `${id}.pdf` } : null,
    job.document_transcript_json_url
      ? { kind: "json", label: "Transcript (JSON)", url: job.document_transcript_json_url, filename: `${id}.transcript.json` }
      : null,
    job.research_url ? { kind: "research", label: "Research", url: job.research_url, filename: `${id}.research.md` } : null,
  ];
  return all.filter((o): o is DownloadOption => o !== null);
}
