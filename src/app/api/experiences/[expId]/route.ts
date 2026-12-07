import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { ensureDatabaseReady } from "@/db";
import { tutorExperiences, tutorDocuments } from "@/db/schema";
import { deleteStoredFile } from "@/lib/storage";

type RouteContext = { params: Promise<{ expId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { expId } = await context.params;
    const experienceId = Number(expId);
    if (!Number.isInteger(experienceId) || experienceId <= 0) {
      return NextResponse.json(
        { error: "Invalid experience ID" },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const body = (await request.json()) as Record<string, unknown>;
    const instituteName = String(body.instituteName ?? "").trim();
    const entryDate = String(body.entryDate ?? "").trim();

    if (!instituteName || !entryDate) {
      return NextResponse.json(
        { error: "Institute Name and Entry Date are required" },
        { status: 400 }
      );
    }

    const isCurrent = Boolean(body.isCurrent);
    const [updated] = await db
      .update(tutorExperiences)
      .set({
        instituteName,
        instituteType: String(body.instituteType ?? "Nursing College").trim(),
        universityOrCouncil: String(body.universityOrCouncil ?? "").trim(),
        designation: String(body.designation ?? "").trim(),
        employmentType: String(body.employmentType ?? "Full-Time").trim(),
        departmentOrSubject: String(body.departmentOrSubject ?? "").trim(),
        entryDate,
        exitDate: isCurrent ? "" : String(body.exitDate ?? "").trim(),
        isCurrent,
        reasonForExit: isCurrent
          ? "Currently Working"
          : String(body.reasonForExit ?? "").trim(),
        experienceCertNumber: String(body.experienceCertNumber ?? "").trim(),
        experienceCertIssueDate: String(
          body.experienceCertIssueDate ?? ""
        ).trim(),
        relievingCertNumber: String(body.relievingCertNumber ?? "").trim(),
        relievingCertIssueDate: String(
          body.relievingCertIssueDate ?? ""
        ).trim(),
        remarks: String(body.remarks ?? "").trim(),
        updatedAt: new Date(),
      })
      .where(eq(tutorExperiences.id, experienceId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Experience entry not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ experience: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update experience entry";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { expId } = await context.params;
    const experienceId = Number(expId);
    if (!Number.isInteger(experienceId) || experienceId <= 0) {
      return NextResponse.json(
        { error: "Invalid experience ID" },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const attachedDocs = await db
      .select({
        storageProvider: tutorDocuments.storageProvider,
        blobUrl: tutorDocuments.blobUrl,
      })
      .from(tutorDocuments)
      .where(eq(tutorDocuments.experienceId, experienceId));

    for (const doc of attachedDocs) {
      await deleteStoredFile(doc.storageProvider, doc.blobUrl);
    }

    const [deleted] = await db
      .delete(tutorExperiences)
      .where(eq(tutorExperiences.id, experienceId))
      .returning({ id: tutorExperiences.id });

    if (!deleted) {
      return NextResponse.json(
        { error: "Experience entry not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete experience entry";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
