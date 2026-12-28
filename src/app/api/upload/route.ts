import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { getAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireEnv } from "@/lib/env";

const FOLDERS = new Set(["covers", "gallery", "avatars", "content", "resume", "branding"]);
const MAX_IMAGE = 5 * 1024 * 1024; // 5 MB
const MAX_PDF = 10 * 1024 * 1024; // 10 MB

/**
 * Identify a file by its first bytes ("magic numbers"), NOT by the filename
 * or the Content-Type header, both of which the client controls and can fake.
 */
function sniff(bytes: Uint8Array): { ext: string; mime: string } | null {
  const startsWith = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (startsWith(0x89, 0x50, 0x4e, 0x47)) return { ext: "png", mime: "image/png" };
  if (startsWith(0xff, 0xd8, 0xff)) return { ext: "jpg", mime: "image/jpeg" };
  if (startsWith(0x47, 0x49, 0x46, 0x38)) return { ext: "gif", mime: "image/gif" };
  if (startsWith(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45)
    return { ext: "webp", mime: "image/webp" };
  if (startsWith(0x25, 0x50, 0x44, 0x46)) return { ext: "pdf", mime: "application/pdf" };
  return null;
}

export async function POST(request: NextRequest) {
  // Server Actions and route handlers are public endpoints: always re-check.
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");
  const folder = String(form.get("folder") ?? "");
  if (!(file instanceof File) || !FOLDERS.has(folder)) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type) return NextResponse.json({ error: "Only PNG, JPG, GIF, WebP or PDF files." }, { status: 415 });

  const isPdf = type.ext === "pdf";
  if (isPdf !== (folder === "resume")) {
    return NextResponse.json({ error: isPdf ? "PDFs only go in the resume field." : "Resume must be a PDF." }, { status: 415 });
  }
  if (bytes.byteLength > (isPdf ? MAX_PDF : MAX_IMAGE)) {
    return NextResponse.json({ error: `File too large (max ${isPdf ? 10 : 5} MB).` }, { status: 413 });
  }

  // Random name: prevents overwrites and guessing, and ignores the user's filename entirely.
  const path = `${folder}/${randomUUID()}.${type.ext}`;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? "media";
  const supabase = createAdminClient();
  const { error } = await supabase.storage.from(bucket).upload(path, bytes, {
    contentType: type.mime,
    cacheControl: "31536000", // names are unique, so browsers/CDN can cache for a year
    upsert: false,
  });
  if (error) return NextResponse.json({ error: "Upload failed." }, { status: 500 });

  const url = `${requireEnv("NEXT_PUBLIC_SUPABASE_URL")}/storage/v1/object/public/${bucket}/${path}`;
  return NextResponse.json({ url });
}
