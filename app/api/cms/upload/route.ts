import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/cms/auth";
import { saveUploadedFile } from "@/lib/cms/upload";

export const runtime = "nodejs";

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  try {
    await requireAuth();
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return jsonError("No file uploaded");
    }

    if (file.size > 4 * 1024 * 1024) {
      return jsonError("Choose an image smaller than 4 MB.", 413);
    }

    if (!file.type.startsWith("image/")) {
      return jsonError("Only image files are allowed");
    }

    const path = await saveUploadedFile(file);
    return NextResponse.json({ path });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("POST /api/cms/upload failed:", error);
    const message = error instanceof Error ? error.message : "Failed to upload image";
    return jsonError(message, 500);
  }
}
