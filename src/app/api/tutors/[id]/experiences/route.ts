import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { ensureDatabaseReady } from "@/db";
import { tutors, tutorExperiences } from "@/db/schema";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const tutorId = Number(id);
    if (!Number.isInteger(tutorId) || tutorId <= 0) {
      return NextResponse.json({ error: "Invalid tutor ID" }, { status: 400 });
    }

    const db = await ensureDatabaseReady();
    const [existingTutor] = await db
      .select({ id: tutors.id })
      .from(tutors)
      .where(eq(tutors.id, tutorId));
    if (!existingTutor) {
      return NextResponse.json({ error: "Tutor not found" }, { status: 404 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const instituteName = String(body.instituteName ?? "").trim();
    const entryDate = String(body.entryDate ?? "").trim();

    if (!instituteName || !entryDate) {
      return NextResponse.json(
        { error: "Institute Name and Entry (Joining) Date are required" },
        { status: 400 }
      );
    }

    const isCurrent = Boolean(body.isCurrent);
    const [created] = await db
      .insert(tutorExperiences)
      .values({
        tutorId,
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
      .returning();

    return NextResponse.json({ experience: created }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to add experience entry";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
