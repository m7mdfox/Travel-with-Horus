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

  try {
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), bytes, { flag: "wx" });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      return NextResponse.json(
        {
          error:
            "Direct disk uploads require cloud storage on serverless hosting; paste an image URL or select a house photo.",
        },
        { status: 501 },
      );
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
