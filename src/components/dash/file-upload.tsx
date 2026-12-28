"use client";

import { useRef, useState } from "react";
import { FileText, ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type Folder = "covers" | "gallery" | "avatars" | "content" | "resume" | "branding";

/** POST a file to /api/upload and return its public URL. */
export async function uploadFile(file: File, folder: Folder): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  body.append("folder", folder);
  const res = await fetch("/api/upload", { method: "POST", body });
  const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !json.url) throw new Error(json.error ?? "Upload failed.");
  return json.url;
}

/**
 * One uploaded file (image or PDF). The URL lives in a hidden <input> so it is
 * submitted with the surrounding <form> like any other field.
 */
export function FileUpload({
  name,
  folder,
  defaultValue,
  label,
  hint,
}: {
  name: string;
  folder: Folder;
  defaultValue?: string | null;
  label: string;
  hint?: string;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const isPdf = folder === "resume";

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      setUrl(await uploadFile(file, folder));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <input type="hidden" name={name} value={url} />
      <div className="flex items-center gap-3">
        {url && !isPdf ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview only
          <img
            src={url}
            alt=""
            className={`h-16 w-24 rounded-md border border-border ${folder === "branding" ? "bg-background object-contain p-2" : "object-cover"}`}
          />
        ) : null}
        {url && isPdf ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-accent-glow hover:underline">
            <FileText size={16} /> Current PDF
          </a>
        ) : null}
        <input
          ref={input}
          type="file"
          accept={isPdf ? "application/pdf" : "image/png,image/jpeg,image/gif,image/webp"}
          onChange={onPick}
          className="sr-only"
          id={`upload-${name}`}
        />
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
          <ImagePlus size={14} /> {busy ? "Uploading…" : url ? "Replace" : "Upload"}
        </Button>
        {url ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => setUrl("")} aria-label={`Remove ${label}`}>
            <Trash2 size={14} />
          </Button>
        ) : null}
      </div>
      {hint ? <p className="mt-1.5 text-xs text-muted">{hint}</p> : null}
      {error ? <p role="alert" className="mt-1 text-xs text-red-300">{error}</p> : null}
    </div>
  );
}

/** Several images (project gallery). Submits as repeated `name` fields. */
export function GalleryUpload({ name, defaultValue = [] }: { name: string; defaultValue?: string[] }) {
  const [urls, setUrls] = useState<string[]>(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setBusy(true);
    setError("");
    try {
      const uploaded: string[] = [];
      for (const f of files) uploaded.push(await uploadFile(f, "gallery"));
      setUrls((u) => [...u, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">Gallery</p>
      {urls.map((u) => (
        <input key={u} type="hidden" name={name} value={u} />
      ))}
      <ul className="mb-3 flex flex-wrap gap-3">
        {urls.map((u) => (
          <li key={u} className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview only */}
            <img src={u} alt="" className="h-16 w-24 rounded-md border border-border object-cover" />
            <button
              type="button"
              onClick={() => setUrls((all) => all.filter((x) => x !== u))}
              className="absolute -right-2 -top-2 rounded-full bg-red-600 p-1 text-white"
              aria-label="Remove image"
            >
              <Trash2 size={12} />
            </button>
          </li>
        ))}
      </ul>
      <input ref={input} type="file" multiple accept="image/png,image/jpeg,image/gif,image/webp" onChange={onPick} className="sr-only" id={`upload-${name}`} />
      <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
        <ImagePlus size={14} /> {busy ? "Uploading…" : "Add images"}
      </Button>
      {error ? <p role="alert" className="mt-1 text-xs text-red-300">{error}</p> : null}
    </div>
  );
}
