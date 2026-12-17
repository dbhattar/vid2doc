"use client";

import Link from "next/link";
import { useState } from "react";

import DownloadMenu from "@/components/DownloadMenu";
import { ClapperboardIcon, MicrophoneIcon, VideoCameraIcon } from "@/components/icons";
import { apiFetch, ApiError } from "@/lib/api";
import { displayTitle, formatDuration, type Job } from "@/lib/jobs";
import { useDriveStatus } from "@/lib/useDriveStatus";

export default function DocumentCard({ job }: { job: Job }) {
  const TypeIcon = job.job_type === "audio" ? MicrophoneIcon : job.job_type === "video_gen" ? ClapperboardIcon : VideoCameraIcon;
  const driveConnected = useDriveStatus();
  const [savingToDrive, setSavingToDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);

  async function handleSaveToDrive() {
    setSavingToDrive(true);
    setDriveError(null);
    try {
      const { folder_url, warnings } = await apiFetch<{ folder_url: string; warnings?: string[] }>(
        `/api/jobs/${job.job_id}/drive-upload`,
        { method: "POST" }
      );
      window.open(folder_url, "_blank");
      if (warnings?.length) setDriveError(`Saved, but some files failed: ${warnings.join(", ")}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setDriveError("Google Drive access was revoked -- please reconnect in Settings.");
      } else {
        setDriveError(err instanceof ApiError ? err.message : "Save to Drive failed.");
      }
    } finally {
      setSavingToDrive(false);
    }
  }

  return (
    <div className="flex flex-col rounded-lg border border-line bg-paper p-4 shadow-sm transition-all duration-150 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:border-accent hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
            job.job_type === "audio" ? "bg-paper-shade text-ink-soft" : "bg-accent-soft text-accent"
          }`}
          title={job.job_type === "audio" ? "Audio transcript" : job.job_type === "video_gen" ? "Generated video" : "Video document"}
        >
          <TypeIcon className="h-4 w-4" />
        </span>
        {job.retention_expired && (
          <span className="shrink-0 text-xs text-ink-soft" title="Removed under the earlier 7-day retention policy">
            Expired
          </span>
        )}
      </div>

      <Link
        href={`/dashboard/jobs/${job.job_id}`}
        className="mt-3 line-clamp-2 text-sm font-medium text-ink hover:text-accent hover:underline"
      >
        {displayTitle(job)}
      </Link>
      <p className="mt-1 text-xs text-ink-soft">
        {new Date(job.created_at).toLocaleDateString()} &middot; {formatDuration(job.duration_seconds)}
      </p>

      {!job.retention_expired && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
          {job.video_url ? (
            <Link
              href={`/dashboard/jobs/${job.job_id}`}
              title="Watch video"
              className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:bg-paper-shade hover:text-accent"
            >
              <ClapperboardIcon className="h-4 w-4 text-accent" />
              Watch
            </Link>
          ) : (
            <Link
              href={`/dashboard/jobs/${job.job_id}`}
              className="rounded-md px-2 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:bg-paper-shade hover:text-accent"
            >
              Open
            </Link>
          )}
          {job.job_type !== "video_gen" && (
            <DownloadMenu job={job} driveConnected={driveConnected} onSaveToDrive={handleSaveToDrive} savingToDrive={savingToDrive} size="sm" variant="outline" />
          )}
        </div>
      )}
      {driveError && <p className="mt-2 text-xs text-status-error">{driveError}</p>}
    </div>
  );
}
