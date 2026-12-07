import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import * as XLSX from "xlsx";
import { ensureDatabaseReady } from "@/db";
import { tutors, tutorExperiences, tutorDocuments } from "@/db/schema";
import { calculateDuration, calculateTotalExperience, toDdMmYyyy } from "@/lib/dates";
import { computeFacultyAnalytics } from "@/lib/faculty-analytics";

function csvCell(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = (searchParams.get("format") ?? "xlsx").toLowerCase();
    const tutorIdParam = searchParams.get("tutorId");

    const db = await ensureDatabaseReady();

    let tutorRows = await db
      .select()
      .from(tutors)
      .orderBy(desc(tutors.updatedAt), desc(tutors.id));

    if (tutorIdParam) {
      const targetId = Number(tutorIdParam);
      if (Number.isInteger(targetId) && targetId > 0) {
        tutorRows = tutorRows.filter((t) => t.id === targetId);
      }
    }

    const expRows = tutorIdParam
      ? await db
          .select()
          .from(tutorExperiences)
          .where(eq(tutorExperiences.tutorId, Number(tutorIdParam)))
          .orderBy(desc(tutorExperiences.entryDate))
      : await db
          .select()
          .from(tutorExperiences)
          .orderBy(desc(tutorExperiences.entryDate));

    const docRows = await db
      .select({
        id: tutorDocuments.id,
        tutorId: tutorDocuments.tutorId,
        experienceId: tutorDocuments.experienceId,
        docType: tutorDocuments.docType,
        label: tutorDocuments.label,
        fileName: tutorDocuments.fileName,
      })
      .from(tutorDocuments);

    const expByTutor = new Map<number, typeof expRows>();
    for (const exp of expRows) {
      const arr = expByTutor.get(exp.tutorId) ?? [];
      arr.push(exp);
      expByTutor.set(exp.tutorId, arr);
    }

    const docsByTutor = new Map<number, typeof docRows>();
    const docsByExp = new Map<number, typeof docRows>();
    for (const doc of docRows) {
      const arr = docsByTutor.get(doc.tutorId) ?? [];
      arr.push(doc);
      docsByTutor.set(doc.tutorId, arr);
      if (doc.experienceId) {
        const expArr = docsByExp.get(doc.experienceId) ?? [];
        expArr.push(doc);
        docsByExp.set(doc.experienceId, expArr);
      }
    }

    const tutorNameById = new Map<number, string>();
    for (const t of tutorRows) {
      tutorNameById.set(
        t.id,
        [t.title, t.firstName, t.middleName, t.lastName]
          .filter(Boolean)
          .join(" ")
      );
    }

    const masterData = tutorRows.map((t, index) => {
      const exps = expByTutor.get(t.id) ?? [];
      const docs = docsByTutor.get(t.id) ?? [];
      const totalExp = calculateTotalExperience(exps);
      return {
        "Sr No": index + 1,
        "Tutor ID": t.id,
        "College": t.collegeName,
        "Title / Salutation": t.title,
        "Gender": t.gender,
        "First Name": t.firstName,
        "Middle Name": t.middleName,
        "Last Name": t.lastName,
        "Full Name": tutorNameById.get(t.id) ?? "",
        "Category": t.category,
        "Blood Group": t.bloodGroup,
        "DOB (dd/mm/yyyy)": toDdMmYyyy(t.dob),
        "Father's Name": t.fatherName,
        "Mother's Name": t.motherName,
        "Marital Status": t.maritalStatus,
        "Spouse Name": t.spouseName,
        "Religion": t.religion,
        "Service Book No": t.serviceBookNumber,
        "Application Form No": t.applicationFormNumber,
        "Employee Code": t.employeeCode,
        "Job Type": t.jobType,
        "Employee Category": t.employeeCategory,
        "Govt / GIA / SFI": t.govtGiaSfi,
        "Present Designation": t.presentDesignation,
        "Class": t.employeeClass,
        "Present Designation Joining Date": toDdMmYyyy(
          t.presentDesignationJoiningDate
        ),
        "Appointed Under": t.appointedUnder,
        "Reporting Officer": t.reportingOfficer,
        "Appointed Under Category": t.appointedUnderCategory,
        "Reason for Exit": t.reasonForExit,
        "Is Active": t.isActive ? "Yes" : "No",
        "Joining Date": toDdMmYyyy(t.joiningDate),
        "Probation Period (Years)": t.probationPeriodYears,
        "Joining Designation": t.joiningDesignation,
        "Probation End Date": toDdMmYyyy(t.probationEndDate),
        "Confirmation Date": toDdMmYyyy(t.confirmationDate),
        "Superannuation Age": t.superannuationAge,
        "Retirement Date": toDdMmYyyy(t.retirementDate),
        "Last Working Day": toDdMmYyyy(t.lastWorkingDay),
        "Term Retirement": toDdMmYyyy(t.termRetirementDate),
        "Phone No": t.phoneNo,
        "Mobile No": t.mobileNo,
        "Office No": t.officeNo,
        "Personal Email ID": t.personalEmail,
        "Official Email ID": t.email,
        "User Name": t.userName,
        "Faculty": t.faculty,
        "Subject of Appointment": t.subjectOfAppointment,
        "Alloted Weekly Work Load": t.allotedWeeklyWorkLoad,
        "Highest Qualification": t.highestQualification,
        "Specialization": t.specialization,
        "GNC Registration No": t.gncRegistrationNo,
        "GNC Reg Date": toDdMmYyyy(t.gncRegistrationDate),
        "GNC Renewal Date": toDdMmYyyy(t.gncRenewalDate),
        "INC Teacher Code": t.incTeacherCode,
        "Govt Approval No": t.governmentApprovalNo,
        "Govt Approval Date": toDdMmYyyy(t.governmentApprovalDate),
        "University Approval No": t.universityApprovalNo,
        "University Approval Date": toDdMmYyyy(t.universityApprovalDate),
        "ICE Name": t.iceName,
        "ICE Number": t.iceNumber,
        "ICE Relation": t.iceRelation,
        "ICE Name 1": t.iceName1,
        "ICE Number 1": t.iceNumber1,
        "ICE Relation 1": t.iceRelation1,
        "Current Address Line 1": t.currentAddressLine1,
        "Current Address Line 2": t.currentAddressLine2,
        "Current Address Line 3": t.currentAddressLine3,
        "Current State": t.currentState,
        "Current District": t.currentDistrict,
        "Current City": t.currentCity,
        "Current PIN": t.currentPincode,
        "Permanent Address Line 1": t.permanentAddressLine1,
        "Permanent Address Line 2": t.permanentAddressLine2,
        "Permanent Address Line 3": t.permanentAddressLine3,
        "Permanent State": t.permanentState,
        "Permanent District": t.permanentDistrict,
        "Permanent City": t.permanentCity,
        "Permanent PIN": t.permanentPincode,
        "Is PH": t.isPh ? "Yes" : "No",
        "PH Details": t.phDetails,
        "PAN No": t.panNo,
        "EPIC No": t.epicNo,
        "Aadhar No": t.aadharNo,
        "Bank AC No": t.bankAcNo,
        "IFSC Code": t.ifscCode,
        "Bank Name": t.bankName,
        "Bank Branch Name": t.bankBranchName,
        "Vehicle No": t.vehicleNo,
        "Total Institute Entries": exps.length,
        "Net Total Experience": totalExp.label,
        "Uploaded Documents Count": docs.length,
        "Remarks": t.remarks,
      };
    });

    const experienceData = expRows.map((exp, idx) => {
      const duration = calculateDuration(exp.entryDate, exp.exitDate, exp.isCurrent);
      const attached = docsByExp.get(exp.id) ?? [];
      return {
        "Sr No": idx + 1,
        "Tutor ID": exp.tutorId,
        "Tutor Name": tutorNameById.get(exp.tutorId) ?? `Tutor #${exp.tutorId}`,
        "Institute Name": exp.instituteName,
        "Institute Type": exp.instituteType,
        "University / Council": exp.universityOrCouncil,
        "Designation": exp.designation,
        "Employment Type": exp.employmentType,
        "Department / Subject": exp.departmentOrSubject,
        "Entry / Joining Date": toDdMmYyyy(exp.entryDate),
        "Exit / Relieving Date": exp.isCurrent
          ? "Currently Working"
          : toDdMmYyyy(exp.exitDate),
        "Duration": duration.label,
        "Reason for Exit": exp.reasonForExit,
        "Experience Cert No": exp.experienceCertNumber,
        "Experience Cert Issue Date": toDdMmYyyy(exp.experienceCertIssueDate),
        "Relieving Cert No": exp.relievingCertNumber,
        "Relieving Cert Issue Date": toDdMmYyyy(exp.relievingCertIssueDate),
        "Attached Certificates": attached.map((d) => `${d.label} (${d.fileName})`).join("; "),
        "Remarks": exp.remarks,
      };
    });

    const cogentData = tutorRows.map((t, index) => ({
      "Sr. No": index + 1,
      "Salutation": t.title,
      "First Name": t.firstName,
      "Middle Name": t.middleName,
      "Last Name": t.lastName,
      "Full Name (Upper)": [t.firstName, t.middleName, t.lastName]
        .filter(Boolean)
        .join(" ")
        .toUpperCase(),
      "Designation": t.presentDesignation,
      "Email Address": t.email || t.personalEmail,
      "Phone No": t.mobileNo || t.phoneNo,
      "GNC Reg No": t.gncRegistrationNo,
      "Qualification": t.highestQualification,
    }));

    if (format === "csv") {
      const headers = masterData.length ? Object.keys(masterData[0]) : ["No Data"];
      const lines = [
        headers.map(csvCell).join(","),
        ...masterData.map((row) =>
          headers.map((h) => csvCell((row as Record<string, unknown>)[h])).join(",")
        ),
      ];
      const csvText = "\uFEFF" + lines.join("\r\n");
      return new NextResponse(csvText, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="tutor-portal-export-${new Date()
            .toISOString()
            .slice(0, 10)}.csv"`,
        },
      });
    }

    const wb = XLSX.utils.book_new();
    const wsMaster = XLSX.utils.json_to_sheet(
      masterData.length ? masterData : [{ Message: "No tutors found" }]
    );
    const wsExp = XLSX.utils.json_to_sheet(
      experienceData.length
        ? experienceData
        : [{ Message: "No institute entry/exit records found" }]
    );
    const wsCogent = XLSX.utils.json_to_sheet(
      cogentData.length ? cogentData : [{ Message: "No tutors found" }]
    );

    const analytics = computeFacultyAnalytics(tutorRows);
    const analyticsAoA: Array<Array<string | number>> = [
      ["FACULTY BY DESIGNATION", "", ""],
      ["Designation", "Count", "% Share"],
      ...analytics.byDesignation.map((r) => [
        r.label,
        r.count,
        `${r.percentage.toFixed(1)}%`,
      ]),
      [
        "Total Faculty",
        analytics.totalTutors,
        analytics.totalTutors > 0 ? "100.0%" : "0.0%",
      ],
      [],
      ["FACULTY BY HIGHEST QUALIFICATION", "", ""],
      ["Qualification", "Count", "% Share"],
      ...analytics.byQualification.map((r) => [
        r.label,
        r.count,
        `${r.percentage.toFixed(1)}%`,
      ]),
      [
        "Total Qualified",
        analytics.totalTutors,
        analytics.totalTutors > 0 ? "100.0%" : "0.0%",
      ],
      [],
      ["M.SC. NURSING SPECIALTY DISTRIBUTION", "", ""],
      ["Nursing Specialty", "Count", "% Share"],
      ...analytics.bySpecialty.map((r) => [
        r.label,
        r.count,
        `${r.percentage.toFixed(1)}%`,
      ]),
      [
        "Total Specialty Count",
        analytics.totalTutors,
        analytics.totalTutors > 0 ? "100.0%" : "0.0%",
      ],
    ];
    const wsAnalytics = XLSX.utils.aoa_to_sheet(analyticsAoA);

    XLSX.utils.book_append_sheet(wb, wsMaster, "Tutors Master (VNSGU)");
    XLSX.utils.book_append_sheet(wb, wsExp, "Entries & Exits History");
    XLSX.utils.book_append_sheet(wb, wsCogent, "COGENT & GNC Sheet");
    XLSX.utils.book_append_sheet(wb, wsAnalytics, "Faculty Analytics");

    const xlsxBuffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

    return new NextResponse(new Uint8Array(xlsxBuffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="tutor-portal-export-${new Date()
          .toISOString()
          .slice(0, 10)}.xlsx"`,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to export tutor data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
