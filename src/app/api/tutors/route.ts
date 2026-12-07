import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { ensureDatabaseReady } from "@/db";
import { tutors, tutorExperiences, tutorDocuments } from "@/db/schema";
import { sanitizeTutorPayload, toSafeDocumentDto } from "@/lib/tutor-payload";
import { calculateTotalExperience } from "@/lib/dates";

export async function GET(request: Request) {
  try {
    const db = await ensureDatabaseReady();
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q") ?? "").trim().toLowerCase();
    const status = searchParams.get("status") ?? "all"; // all | active | exited

    const allTutors = await db
      .select()
      .from(tutors)
      .orderBy(desc(tutors.updatedAt), desc(tutors.id));

    const allExperiences = await db
      .select()
      .from(tutorExperiences)
      .orderBy(desc(tutorExperiences.entryDate));

    const allDocs = await db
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
      .from(tutorDocuments);

    const expByTutor = new Map<number, typeof allExperiences>();
    for (const exp of allExperiences) {
      const list = expByTutor.get(exp.tutorId) ?? [];
      list.push(exp);
      expByTutor.set(exp.tutorId, list);
    }

    const docsByTutor = new Map<number, typeof allDocs>();
    for (const doc of allDocs) {
      const list = docsByTutor.get(doc.tutorId) ?? [];
      list.push(doc);
      docsByTutor.set(doc.tutorId, list);
    }

    const enriched = allTutors
      .filter((t) => {
        if (status === "active" && !t.isActive) return false;
        if (status === "exited" && t.isActive) return false;
        if (!query) return true;

        const fullName = `${t.title} ${t.firstName} ${t.middleName ?? ""} ${t.lastName}`.toLowerCase();
        const haystack = [
          fullName,
          t.employeeCode,
          t.presentDesignation,
          t.email,
          t.personalEmail,
          t.mobileNo,
          t.phoneNo,
          t.gncRegistrationNo,
          t.panNo,
          t.aadharNo,
          t.subjectOfAppointment,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      })
      .map((t) => {
        const experiences = expByTutor.get(t.id) ?? [];
        const docs = docsByTutor.get(t.id) ?? [];
        const totalExp = calculateTotalExperience(experiences);
        const photoDoc = docs.find((d) => d.docType === "employee_photo");
        return {
          ...t,
          experienceCount: experiences.length,
          documentCount: docs.length,
          totalExperienceLabel: totalExp.label,
          totalExperienceDays: totalExp.totalDays,
          photoUrl: photoDoc ? `/api/documents/${photoDoc.id}` : null,
          experiences,
          documents: docs.map((d) =>
            toSafeDocumentDto({ ...d, fileDataBase64: null })
          ),
        };
      });

    return NextResponse.json({ tutors: enriched });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load tutors";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const db = await ensureDatabaseReady();
    const body = (await request.json()) as Record<string, unknown>;

    const firstName =
      typeof body.firstName === "string" ? body.firstName.trim() : "";
    const lastName =
      typeof body.lastName === "string" ? body.lastName.trim() : "";

    if (!firstName || !lastName) {
      return NextResponse.json(
        { error: "First Name and Last Name are required" },
        { status: 400 }
      );
    }

    const sanitized = sanitizeTutorPayload(body, true);
    const [created] = await db
      .insert(tutors)
      .values({
        ...sanitized,
        firstName,
        lastName,
        updatedAt: new Date(),
      })
      .returning();

    // Optionally insert initial experience entries if submitted with create
    const initialExperiences = Array.isArray(body.experiences)
      ? body.experiences
      : [];
    const createdExperiences = [];
    for (const rawExp of initialExperiences) {
      if (!rawExp || typeof rawExp !== "object") continue;
      const exp = rawExp as Record<string, unknown>;
      const instituteName = String(exp.instituteName ?? "").trim();
      const entryDate = String(exp.entryDate ?? "").trim();
      if (!instituteName || !entryDate) continue;

      const [insertedExp] = await db
        .insert(tutorExperiences)
        .values({
          tutorId: created.id,
          instituteName,
          instituteType: String(exp.instituteType ?? "Nursing College"),
          universityOrCouncil: String(exp.universityOrCouncil ?? ""),
          designation: String(exp.designation ?? ""),
          employmentType: String(exp.employmentType ?? "Full-Time"),
          departmentOrSubject: String(exp.departmentOrSubject ?? ""),
          entryDate,
          exitDate: Boolean(exp.isCurrent) ? "" : String(exp.exitDate ?? ""),
          isCurrent: Boolean(exp.isCurrent),
          reasonForExit: String(exp.reasonForExit ?? ""),
          experienceCertNumber: String(exp.experienceCertNumber ?? ""),
          experienceCertIssueDate: String(exp.experienceCertIssueDate ?? ""),
          relievingCertNumber: String(exp.relievingCertNumber ?? ""),
          relievingCertIssueDate: String(exp.relievingCertIssueDate ?? ""),
          remarks: String(exp.remarks ?? ""),
        })
        .returning();
      createdExperiences.push(insertedExp);
    }

    // Check duplicate check? Not blocking since tutors could share names, return created
    const docs = await db
      .select()
      .from(tutorDocuments)
      .where(eq(tutorDocuments.tutorId, created.id));

    return NextResponse.json(
      {
        tutor: {
          ...created,
          experiences: createdExperiences,
          documents: docs.map(toSafeDocumentDto),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create tutor";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
