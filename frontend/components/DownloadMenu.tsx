"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { buttonClassName } from "@/components/Button";
import { ArchiveIcon, ChevronDownIcon, DriveIcon, GlobeIcon, JsonFileIcon, MarkdownFileIcon, PdfFileIcon, WordFileIcon } from "@/components/icons";
import { downloadAuthenticated } from "@/lib/api";
import { downloadOptions, type DownloadKind } from "@/lib/downloads";
import type { Job } from "@/lib/jobs";

const ICONS: Record<DownloadKind, (props: { className?: string }) => React.ReactElement> = {
  markdown: (p) => <MarkdownFileIcon className={`${p.className ?? ""} text-ink`} />,
  zip: (p) => <ArchiveIcon className={`${p.className ?? ""} text-amber-600`} />,
  word: (p) => <WordFileIcon className={`${p.className ?? ""} text-blue-700`} />,
  pdf: (p) => <PdfFileIcon className={`${p.className ?? ""} text-ink-soft`} />,
  json: (p) => <JsonFileIcon className={`${p.className ?? ""} text-emerald-600`} />,
  research: (p) => <GlobeIcon className={`${p.className ?? ""} text-accent`} />,
};

const ITEM = "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-ink transition-colors hover:bg-paper-shade focus:bg-paper-shade focus:outline-none";

/** One "Download" button that opens the list of files a finished document comes in, plus Save to Drive.
 * Replaces a column of seven buttons: the page keeps one primary action, the rest is a click away. */
export default function DownloadMenu({
  job,
  driveConnected,
  onSaveToDrive,
  savingToDrive,
  size = "md",
  align = "right",
  variant = "primary",
}: {
  job: Job;
  driveConnected: boolean;
  onSaveToDrive: () => void;
  savingToDrive: boolean;
  size?: "sm" | "md";
  align?: "left" | "right";
  variant?: "primary" | "outline";
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const options = downloadOptions(job);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (open) rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [open]);

  if (options.length === 0) return null;

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
      return;
    }
    if (!open || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    const items = Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const at = items.indexOf(document.activeElement as HTMLElement);
    const next = e.key === "ArrowDown" ? (at + 1) % items.length : (at - 1 + items.length) % items.length;
    items[next]?.focus();
  }

  return (
    <div className="relative inline-block" ref={rootRef} onKeyDown={onKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={buttonClassName(variant, size === "sm" ? "!px-3 !py-1.5" : "")}
      >
        Download
        <ChevronDownIcon className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Download as"
          className={`absolute z-30 mt-2 w-60 rounded-lg border border-line bg-paper p-1.5 shadow-lg ${align === "right" ? "right-0" : "left-0"}`}
        >
          {options.map((o) => {
            const Icon = ICONS[o.kind];
            return (
              <button
                key={o.kind}
                role="menuitem"
                type="button"
                className={ITEM}
                onClick={() => {
                  setOpen(false);
                  void downloadAuthenticated(o.url, o.filename);
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {o.label}
              </button>
            );
          })}
          <div className="my-1 border-t border-line" />
          {driveConnected ? (
            <button
              role="menuitem"
              type="button"
              className={ITEM}
              disabled={savingToDrive}
              onClick={() => {
                setOpen(false);
                onSaveToDrive();
              }}
            >
              <DriveIcon className="h-4 w-4 shrink-0" />
              {savingToDrive ? "Saving to Drive..." : "Save to Drive"}
            </button>
          ) : (
            <Link
              role="menuitem"
              href="/settings/integrations"
              className={`${ITEM} text-ink-soft`}
              title="Connect Google Drive in Settings to enable this"
            >
              <DriveIcon className="h-4 w-4 shrink-0" />
              Connect Google Drive
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
