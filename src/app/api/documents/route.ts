import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { ensureDatabaseReady } from "@/db";
import { tutors, tutorExperiences, tutorDocuments } from "@/db/schema";
import { MAX_UPLOAD_SIZE_BYTES, storeUploadedFile } from "@/lib/storage";
import { toSafeDocumentDto } from "@/lib/tutor-payload";
import { getDocTypeLabel } from "@/lib/portal-options";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const tutorIdRaw = formData.get("tutorId");
    const experienceIdRaw = formData.get("experienceId");
    const docType = String(formData.get("docType") ?? "other").trim();
    const customLabel = String(formData.get("label") ?? "").trim();

    const tutorId = Number(tutorIdRaw);
    if (!Number.isInteger(tutorId) || tutorId <= 0) {
      return NextResponse.json({ error: "Invalid tutorId" }, { status: 400 });
    }

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Please select a valid file to upload" },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 4 MB limit. Please compress or resize before uploading." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const [tutor] = await db
      .select({ id: tutors.id })
      .from(tutors)
      .where(eq(tutors.id, tutorId));
    if (!tutor) {
      return NextResponse.json({ error: "Tutor not found" }, { status: 404 });
    }

    let experienceId: number | null = null;
    if (experienceIdRaw && String(experienceIdRaw).trim() !== "") {
      const parsedExpId = Number(experienceIdRaw);
      if (!Number.isInteger(parsedExpId) || parsedExpId <= 0) {
        return NextResponse.json(
          { error: "Invalid experienceId" },
          { status: 400 }
        );
      }
      const [exp] = await db
        .select({ id: tutorExperiences.id })
        .from(tutorExperiences)
        .where(eq(tutorExperiences.id, parsedExpId));
      if (!exp) {
        return NextResponse.json(
          { error: "Experience entry not found" },
          { status: 404 }
        );
      }
      experienceId = exp.id;
    }

    const stored = await storeUploadedFile(file, `tutors/${tutorId}`);
    const label = customLabel || getDocTypeLabel(docType);

    const [created] = await db
      .insert(tutorDocuments)
      .values({
        tutorId,
        experienceId,
        docType,
        label,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        fileSize: file.size,
        storageProvider: stored.storageProvider,
        blobUrl: stored.blobUrl,
        fileDataBase64: stored.fileDataBase64,
      })
      .returning();

    return NextResponse.json(
      { document: toSafeDocumentDto(created) },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to upload document";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
