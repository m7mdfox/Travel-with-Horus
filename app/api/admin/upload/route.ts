import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BYTES = 8 * 1024 * 1024;

/** Accepted image types and the extension we store them with. */
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** First bytes of a real image, so a renamed file cannot slip through. */
const SIGNATURES: Record<string, number[][]> = {
  jpg: [
    [0xff, 0xd8, 0xff],
    [0xff, 0xd8, 0xff, 0xe0],
    [0xff, 0xd8, 0xff, 0xe1],
  ],
  png: [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
  webp: [], // checked with the RIFF/WEBP pair below
};

function hasSignature(bytes: Uint8Array, ext: string) {
  if (ext === "webp") {
    return (
      bytes.length > 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    );
  }
  const options = SIGNATURES[ext] ?? [];
  return options.some((signature) => signature.every((byte, index) => bytes[index] === byte));
}

function safeStem(name: string) {
  const stem = path
    .parse(name)
    .name.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return stem || "photo";
}

function timestamp() {
  return new Date().toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
}

async function saveToCloud(filename: string, bytes: Uint8Array<ArrayBuffer>, mime: string) {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "This host cannot store uploads on disk and has no Blob storage configured." },
      { status: 501 },
    );
  }

  try {
    const response = await fetch(`https://blob.vercel-storage.com/${encodeURIComponent(filename)}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": mime,
        "x-api-version": "7",
        "x-content-type": mime,
        "x-vercel-blob-access": "public",
      },
      body: bytes,
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      console.error("POST /api/admin/upload: Blob returned", response.status);
    } else {
      const blob: { url?: unknown } = await response.json();
      if (typeof blob.url === "string" && new URL(blob.url).protocol === "https:") {
        return NextResponse.json({ url: blob.url }, { status: 201 });
      }
    }
  } catch {
    console.error("POST /api/admin/upload: Blob upload failed");
  }

  return NextResponse.json(
    { error: "Cloud storage could not save the photo. Please try again." },
    { status: 502 },
  );
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "The upload could not be read. Send the photo as multipart/form-data." },
      { status: 400 },
    );
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Choose a photo to upload." }, { status: 400 });
  }

  const mime = (file.type || "").toLowerCase();
  const ext = ALLOWED_TYPES[mime];
  if (!ext) {
    return NextResponse.json(
      { error: "Only JPG, PNG and WEBP photos are allowed." },
      { status: 415 },
    );
  }

  if (file.size > MAX_BYTES) {
    const size = (file.size / (1024 * 1024)).toFixed(1);
    return NextResponse.json(
      { error: `That photo is ${size} MB. The limit is 8 MB.` },
      { status: 413 },
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!hasSignature(bytes, ext)) {
    return NextResponse.json(
      { error: "This file is not a real JPG, PNG or WEBP image." },
      { status: 415 },
    );
  }

  const filename = `${timestamp()}-${safeStem(file.name)}-${randomBytes(3).toString("hex")}.${ext}`;
  const directory = path.join(process.cwd(), "public", "uploads");

  if (process.env.VERCEL === "1") return saveToCloud(filename, bytes, mime);

  try {
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), bytes, { flag: "wx" });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      return saveToCloud(filename, bytes, mime);
    }
    console.error("POST /api/admin/upload failed", error);
    return NextResponse.json(
      { error: "Could not save the photo on the server. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      url: `/uploads/${filename}`,
      filename,
      size: bytes.byteLength,
      type: mime,
    },
    { status: 201 },
  );
}
