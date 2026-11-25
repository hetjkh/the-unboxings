import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { slugify } from "./rich-text";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

/** Max edge for catalog photos — enough for retina cards without huge payloads. */
const MAX_IMAGE_EDGE = 1600;
const WEBP_QUALITY = 78;

function buildFileName(baseName: string, extension: string): string {
  const safeBase = slugify(baseName) || "image";
  return `${Date.now()}-${safeBase}${extension}`;
}

/**
 * Resize + convert to WebP so collection grids stay light.
 * Falls back to the original buffer if Sharp can't process the file.
 */
async function optimizeImageUpload(
  file: File,
  buffer: Buffer,
): Promise<{ buffer: Buffer; contentType: string; fileName: string }> {
  const originalName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const baseName = originalName.replace(/\.[^.]+$/, "") || "image";

  try {
    const { default: sharp } = await import("sharp");
    const optimized = await sharp(buffer, { failOn: "none", animated: false })
      .rotate()
      .resize({
        width: MAX_IMAGE_EDGE,
        height: MAX_IMAGE_EDGE,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: WEBP_QUALITY, effort: 4 })
      .toBuffer();

    return {
      buffer: optimized,
      contentType: "image/webp",
      fileName: buildFileName(baseName, ".webp"),
    };
  } catch {
    const extension = path.extname(originalName) || ".png";
    return {
      buffer,
      contentType: file.type || "application/octet-stream",
      fileName: buildFileName(baseName, extension),
    };
  }
}

async function saveToLocalDisk(fileName: string, buffer: Buffer): Promise<string> {
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, fileName), buffer);
  return `/uploads/${fileName}`;
}

async function saveToVps(
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  const serviceUrl = process.env.UPLOAD_SERVICE_URL?.trim().replace(/\/+$/, "");
  const secret = process.env.UPLOAD_SERVICE_SECRET?.trim();
  if (!serviceUrl || !secret) {
    throw new Error("Set UPLOAD_SERVICE_URL and UPLOAD_SERVICE_SECRET to enable VPS image uploads.");
  }
  if (secret.length < 32) {
    throw new Error("UPLOAD_SERVICE_SECRET must have at least 32 characters and match the VPS secret.");
  }
  const endpoint = new URL(`${serviceUrl}/upload`);
  if (endpoint.protocol !== "https:" && !(process.env.NODE_ENV !== "production" && endpoint.hostname === "127.0.0.1")) {
    throw new Error("UPLOAD_SERVICE_URL must use HTTPS.");
  }
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}`, "Content-Type": contentType },
    body: new Uint8Array(buffer),
    signal: AbortSignal.timeout(25_000),
    redirect: "error",
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({})) as { path?: string; error?: string };
  if (!response.ok) {
    throw new Error(data.error || `VPS upload failed (${response.status}).`);
  }
  if (!data.path || new URL(data.path).protocol !== "https:") {
    throw new Error("VPS upload service did not return an HTTPS image URL.");
  }
  return data.path;
}

export async function saveUploadedFile(file: File): Promise<string> {
  const bytes = await file.arrayBuffer();
  const raw = Buffer.from(bytes);
  if (process.env.UPLOAD_SERVICE_URL || process.env.UPLOAD_SERVICE_SECRET || process.env.VERCEL) {
    return saveToVps(raw, file.type || "application/octet-stream");
  }
  const { buffer, fileName } = file.type.startsWith("image/")
    ? await optimizeImageUpload(file, raw)
    : {
        buffer: raw,
        fileName: buildFileName(
          file.name.replace(/\.[^.]+$/, "") || "file",
          path.extname(file.name) || "",
        ),
      };

  return saveToLocalDisk(fileName, buffer);
}
