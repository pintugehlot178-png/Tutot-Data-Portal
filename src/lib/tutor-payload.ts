import type { NewTutor, TutorDocument } from "@/db/schema";
import { DEFAULT_COLLEGE_NAME } from "./portal-options";

const STRING_FIELDS = [
  "collegeName",
  "title",
  "gender",
  "firstName",
  "middleName",
  "lastName",
  "category",
  "bloodGroup",
  "dob",
  "fatherName",
  "motherName",
  "maritalStatus",
  "spouseName",
  "religion",
  "serviceBookNumber",
  "applicationFormNumber",
  "employeeCode",
  "jobType",
  "employeeCategory",
  "govtGiaSfi",
  "presentDesignation",
  "employeeClass",
  "presentDesignationJoiningDate",
  "appointedUnder",
  "reportingOfficer",
  "appointedUnderCategory",
  "reasonForExit",
  "joiningDate",
  "probationPeriodYears",
  "joiningDesignation",
  "probationEndDate",
  "confirmationDate",
  "superannuationAge",
  "retirementDate",
  "lastWorkingDay",
  "termRetirementDate",
  "phoneNo",
  "mobileNo",
  "officeNo",
  "personalEmail",
  "email",
  "userName",
  "faculty",
  "subjectOfAppointment",
  "allotedWeeklyWorkLoad",
  "highestQualification",
  "specialization",
  "gncRegistrationNo",
  "gncRegistrationDate",
  "gncRenewalDate",
  "incTeacherCode",
  "governmentApprovalNo",
  "governmentApprovalDate",
  "universityApprovalNo",
  "universityApprovalDate",
  "iceName",
  "iceNumber",
  "iceRelation",
  "iceName1",
  "iceNumber1",
  "iceRelation1",
  "currentAddressLine1",
  "currentAddressLine2",
  "currentAddressLine3",
  "currentState",
  "currentDistrict",
  "currentCity",
  "currentPincode",
  "permanentAddressLine1",
  "permanentAddressLine2",
  "permanentAddressLine3",
  "permanentState",
  "permanentDistrict",
  "permanentCity",
  "permanentPincode",
  "phDetails",
  "panNo",
  "epicNo",
  "bankAcNo",
  "ifscCode",
  "bankName",
  "bankBranchName",
  "aadharNo",
  "vehicleNo",
  "remarks",
] as const;

export function sanitizeTutorPayload(
  input: Record<string, unknown>,
  isCreate = false
): Partial<NewTutor> {
  const result: Record<string, unknown> = {};

  for (const key of STRING_FIELDS) {
    if (key in input) {
      const raw = input[key];
      result[key] = typeof raw === "string" ? raw.trim() : raw == null ? "" : String(raw);
    }
  }

  if ("isActive" in input) {
    result.isActive = Boolean(input.isActive);
  } else if (isCreate) {
    result.isActive = true;
  }

  if ("sameAsCurrentAddress" in input) {
    result.sameAsCurrentAddress = Boolean(input.sameAsCurrentAddress);
  }
  if ("isPh" in input) {
    result.isPh = Boolean(input.isPh);
  }

  if (result.sameAsCurrentAddress === true) {
    result.permanentAddressLine1 = result.currentAddressLine1 ?? "";
    result.permanentAddressLine2 = result.currentAddressLine2 ?? "";
    result.permanentAddressLine3 = result.currentAddressLine3 ?? "";
    result.permanentState = result.currentState ?? "";
    result.permanentDistrict = result.currentDistrict ?? "";
    result.permanentCity = result.currentCity ?? "";
    result.permanentPincode = result.currentPincode ?? "";
  }

  if (isCreate) {
    if (!result.collegeName) result.collegeName = DEFAULT_COLLEGE_NAME;
    if (!result.title) result.title = "Ms.";
    if (!result.gender) result.gender = "Female";
  }

  return result as Partial<NewTutor>;
}

export interface SafeDocumentDto {
  id: number;
  tutorId: number;
  experienceId: number | null;
  docType: string;
  label: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  storageProvider: string;
  downloadUrl: string;
  createdAt: Date;
}

export function toSafeDocumentDto(doc: TutorDocument): SafeDocumentDto {
  return {
    id: doc.id,
    tutorId: doc.tutorId,
    experienceId: doc.experienceId,
    docType: doc.docType,
    label: doc.label,
    fileName: doc.fileName,
    mimeType: doc.mimeType,
    fileSize: doc.fileSize,
    storageProvider: doc.storageProvider,
    downloadUrl: `/api/documents/${doc.id}`,
    createdAt: doc.createdAt,
  };
}
