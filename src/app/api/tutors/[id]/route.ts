import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { ensureDatabaseReady } from "@/db";
import { tutors, tutorExperiences, tutorDocuments } from "@/db/schema";
import { sanitizeTutorPayload, toSafeDocumentDto } from "@/lib/tutor-payload";
import { deleteStoredFile } from "@/lib/storage";
import { calculateTotalExperience } from "@/lib/dates";

type RouteContext = { params: Promise<{ id: string }> };

function parseTutorId(raw: string): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const tutorId = parseTutorId(id);
    if (!tutorId) {
      return NextResponse.json({ error: "Invalid tutor ID" }, { status: 400 });
    }

    const db = await ensureDatabaseReady();
    const [tutor] = await db
      .select()
      .from(tutors)
      .where(eq(tutors.id, tutorId));

    if (!tutor) {
      return NextResponse.json({ error: "Tutor not found" }, { status: 404 });
    }

    const experiences = await db
      .select()
      .from(tutorExperiences)
      .where(eq(tutorExperiences.tutorId, tutorId))
      .orderBy(desc(tutorExperiences.entryDate), desc(tutorExperiences.id));

    const docs = await db
      .select({
        id: tutorDocuments.id,
        tutorId: tutorDocuments.tutorId,
        experienceId: tutorDocuments.experienceId,
        docType: tutorDocuments.docType,
        label: tutorDocuments.label,
        fileName: tutorDocuments.fileName,
        mimeType: tutorDocuments.mimeType,
        fileSize: tutorDocuments.fileSize,
        storageProvider: tutorDocuments.storageProvider,
        blobUrl: tutorDocuments.blobUrl,
        createdAt: tutorDocuments.createdAt,
      })
      .from(tutorDocuments)
      .where(eq(tutorDocuments.tutorId, tutorId))
      .orderBy(desc(tutorDocuments.createdAt));

    const totalExp = calculateTotalExperience(experiences);

    return NextResponse.json({
      tutor: {
        ...tutor,
        totalExperienceLabel: totalExp.label,
        totalExperienceDays: totalExp.totalDays,
        experiences,
        documents: docs.map((d) =>
          toSafeDocumentDto({ ...d, fileDataBase64: null })
        ),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load tutor";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const tutorId = parseTutorId(id);
    if (!tutorId) {
      return NextResponse.json({ error: "Invalid tutor ID" }, { status: 400 });
    }

    const db = await ensureDatabaseReady();
    const body = (await request.json()) as Record<string, unknown>;
    const sanitized = sanitizeTutorPayload(body, false);

    if ("firstName" in sanitized && !sanitized.firstName) {
      return NextResponse.json(
        { error: "First Name cannot be empty" },
        { status: 400 }
      );
    }
    if ("lastName" in sanitized && !sanitized.lastName) {
      return NextResponse.json(
        { error: "Last Name cannot be empty" },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(tutors)
      .set({
        ...sanitized,
        updatedAt: new Date(),
      })
      .where(eq(tutors.id, tutorId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Tutor not found" }, { status: 404 });
    }

    return NextResponse.json({ tutor: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update tutor";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const tutorId = parseTutorId(id);
    if (!tutorId) {
      return NextResponse.json({ error: "Invalid tutor ID" }, { status: 400 });
    }

    const db = await ensureDatabaseReady();
    const docs = await db
      .select({
        storageProvider: tutorDocuments.storageProvider,
        blobUrl: tutorDocuments.blobUrl,
      })
      .from(tutorDocuments)
      .where(eq(tutorDocuments.tutorId, tutorId));

    for (const doc of docs) {
      await deleteStoredFile(doc.storageProvider, doc.blobUrl);
    }

    const [deleted] = await db
      .delete(tutors)
      .where(eq(tutors.id, tutorId))
      .returning({ id: tutors.id });

    if (!deleted) {
      return NextResponse.json({ error: "Tutor not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete tutor";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
