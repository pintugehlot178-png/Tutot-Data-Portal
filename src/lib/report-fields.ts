import type { TutorWithRelations } from "@/lib/types";
import { calculateDuration, toDdMmYyyy } from "@/lib/dates";

export type ReportFieldGroup =
  | "Identity & Personal"
  | "Employment & Joining"
  | "Contact, Academic & GNC"
  | "Experience (Entries & Exits)"
  | "KYC, Bank & Emergency"
  | "Address";

export interface ReportFieldDef {
  key: string;
  label: string;
  group: ReportFieldGroup;
  getValue: (tutor: TutorWithRelations, rowIndex: number) => string;
}

export interface ReportPreset {
  id: string;
  name: string;
  description: string;
  fields: string[];
}

export const REPORT_FIELD_GROUPS: ReportFieldGroup[] = [
  "Identity & Personal",
  "Employment & Joining",
  "Contact, Academic & GNC",
  "Experience (Entries & Exits)",
  "KYC, Bank & Emergency",
  "Address",
];

function joinAddress(parts: Array<string | null | undefined>): string {
  return parts
    .map((p) => (p ?? "").trim())
    .filter(Boolean)
    .join(", ");
}

function formatExperienceSummary(tutor: TutorWithRelations): string {
  if (!tutor.experiences || tutor.experiences.length === 0) return "—";
  return tutor.experiences
    .map((exp, i) => {
      const dur = calculateDuration(exp.entryDate, exp.exitDate, exp.isCurrent);
      const from = toDdMmYyyy(exp.entryDate) || "—";
      const to = exp.isCurrent ? "Present" : toDdMmYyyy(exp.exitDate) || "—";
      const desig = exp.designation ? ` (${exp.designation})` : "";
      return `${i + 1}. ${exp.instituteName}${desig}: ${from} - ${to} [${dur.label}]`;
    })
    .join("\n");
}

export const REPORT_FIELDS: ReportFieldDef[] = [
  // Identity & Personal
  {
    key: "srNo",
    label: "Sr. No",
    group: "Identity & Personal",
    getValue: (_t, idx) => String(idx + 1),
  },
  {
    key: "fullName",
    label: "Full Name",
    group: "Identity & Personal",
    getValue: (t) =>
      [t.title, t.firstName, t.middleName, t.lastName]
        .filter(Boolean)
        .join(" "),
  },
  {
    key: "title",
    label: "Title / Salutation",
    group: "Identity & Personal",
    getValue: (t) => t.title || "",
  },
  {
    key: "firstName",
    label: "First Name",
    group: "Identity & Personal",
    getValue: (t) => t.firstName || "",
  },
  {
    key: "middleName",
    label: "Middle Name",
    group: "Identity & Personal",
    getValue: (t) => t.middleName || "",
  },
  {
    key: "lastName",
    label: "Last Name",
    group: "Identity & Personal",
    getValue: (t) => t.lastName || "",
  },
  {
    key: "gender",
    label: "Gender",
    group: "Identity & Personal",
    getValue: (t) => t.gender || "",
  },
  {
    key: "dob",
    label: "DOB (dd/mm/yyyy)",
    group: "Identity & Personal",
    getValue: (t) => toDdMmYyyy(t.dob),
  },
  {
    key: "category",
    label: "Category",
    group: "Identity & Personal",
    getValue: (t) => t.category || "",
  },
  {
    key: "bloodGroup",
    label: "Blood Group",
    group: "Identity & Personal",
    getValue: (t) => t.bloodGroup || "",
  },
  {
    key: "fatherName",
    label: "Father's Name",
    group: "Identity & Personal",
    getValue: (t) => t.fatherName || "",
  },
  {
    key: "motherName",
    label: "Mother's Name",
    group: "Identity & Personal",
    getValue: (t) => t.motherName || "",
  },
  {
    key: "maritalStatus",
    label: "Marital Status",
    group: "Identity & Personal",
    getValue: (t) => t.maritalStatus || "",
  },
  {
    key: "spouseName",
    label: "Spouse Name",
    group: "Identity & Personal",
    getValue: (t) => t.spouseName || "",
  },
  {
    key: "religion",
    label: "Religion",
    group: "Identity & Personal",
    getValue: (t) => t.religion || "",
  },
  {
    key: "collegeName",
    label: "College / Institute",
    group: "Identity & Personal",
    getValue: (t) => t.collegeName || "",
  },

  // Employment & Joining
  {
    key: "employeeCode",
    label: "Employee Code",
    group: "Employment & Joining",
    getValue: (t) => t.employeeCode || "",
  },
  {
    key: "presentDesignation",
    label: "Designation",
    group: "Employment & Joining",
    getValue: (t) => t.presentDesignation || "",
  },
  {
    key: "joiningDesignation",
    label: "Joining Designation",
    group: "Employment & Joining",
    getValue: (t) => t.joiningDesignation || "",
  },
  {
    key: "jobType",
    label: "Job Type",
    group: "Employment & Joining",
    getValue: (t) => t.jobType || "",
  },
  {
    key: "employeeCategory",
    label: "Employee Category",
    group: "Employment & Joining",
    getValue: (t) => t.employeeCategory || "",
  },
  {
    key: "govtGiaSfi",
    label: "Govt / GIA / SFI",
    group: "Employment & Joining",
    getValue: (t) => t.govtGiaSfi || "",
  },
  {
    key: "employeeClass",
    label: "Class",
    group: "Employment & Joining",
    getValue: (t) => t.employeeClass || "",
  },
  {
    key: "joiningDate",
    label: "Joining Date",
    group: "Employment & Joining",
    getValue: (t) => toDdMmYyyy(t.joiningDate),
  },
  {
    key: "presentDesignationJoiningDate",
    label: "Present Desig. Joining Date",
    group: "Employment & Joining",
    getValue: (t) => toDdMmYyyy(t.presentDesignationJoiningDate),
  },
  {
    key: "confirmationDate",
    label: "Confirmation Date",
    group: "Employment & Joining",
    getValue: (t) => toDdMmYyyy(t.confirmationDate),
  },
  {
    key: "probationPeriodYears",
    label: "Probation Period (Yrs)",
    group: "Employment & Joining",
    getValue: (t) => t.probationPeriodYears || "",
  },
  {
    key: "probationEndDate",
    label: "Probation End Date",
    group: "Employment & Joining",
    getValue: (t) => toDdMmYyyy(t.probationEndDate),
  },
  {
    key: "appointedUnder",
    label: "Appointed Under",
    group: "Employment & Joining",
    getValue: (t) => t.appointedUnder || "",
  },
  {
    key: "reportingOfficer",
    label: "Reporting Officer",
    group: "Employment & Joining",
    getValue: (t) => t.reportingOfficer || "",
  },
  {
    key: "serviceBookNumber",
    label: "Service Book No",
    group: "Employment & Joining",
    getValue: (t) => t.serviceBookNumber || "",
  },
  {
    key: "applicationFormNumber",
    label: "Application Form No",
    group: "Employment & Joining",
    getValue: (t) => t.applicationFormNumber || "",
  },
  {
    key: "status",
    label: "Status (Active / Exited)",
    group: "Employment & Joining",
    getValue: (t) => (t.isActive ? "Active" : "Exited"),
  },
  {
    key: "reasonForExit",
    label: "Reason for Exit",
    group: "Employment & Joining",
    getValue: (t) => t.reasonForExit || "",
  },
  {
    key: "lastWorkingDay",
    label: "Last Working Day",
    group: "Employment & Joining",
    getValue: (t) => toDdMmYyyy(t.lastWorkingDay),
  },
  {
    key: "retirementDate",
    label: "Retirement Date",
    group: "Employment & Joining",
    getValue: (t) => toDdMmYyyy(t.retirementDate),
  },
  {
    key: "superannuationAge",
    label: "Superannuation Age",
    group: "Employment & Joining",
    getValue: (t) => t.superannuationAge || "",
  },

  // Contact, Academic & GNC
  {
    key: "mobileNo",
    label: "Mobile No",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.mobileNo || "",
  },
  {
    key: "phoneNo",
    label: "Phone No",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.phoneNo || "",
  },
  {
    key: "officeNo",
    label: "Office No",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.officeNo || "",
  },
  {
    key: "email",
    label: "Official Email ID",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.email || "",
  },
  {
    key: "personalEmail",
    label: "Personal Email ID",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.personalEmail || "",
  },
  {
    key: "userName",
    label: "HRMS User Name",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.userName || "",
  },
  {
    key: "faculty",
    label: "Faculty",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.faculty || "",
  },
  {
    key: "subjectOfAppointment",
    label: "Subject of Appointment",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.subjectOfAppointment || "",
  },
  {
    key: "allotedWeeklyWorkLoad",
    label: "Weekly Work Load",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.allotedWeeklyWorkLoad || "",
  },
  {
    key: "highestQualification",
    label: "Highest Qualification",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.highestQualification || "",
  },
  {
    key: "specialization",
    label: "Specialization",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.specialization || "",
  },
  {
    key: "gncRegistrationNo",
    label: "GNC Registration No",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.gncRegistrationNo || "",
  },
  {
    key: "gncRegistrationDate",
    label: "GNC Reg Date",
    group: "Contact, Academic & GNC",
    getValue: (t) => toDdMmYyyy(t.gncRegistrationDate),
  },
  {
    key: "gncRenewalDate",
    label: "GNC Renewal Date",
    group: "Contact, Academic & GNC",
    getValue: (t) => toDdMmYyyy(t.gncRenewalDate),
  },
  {
    key: "incTeacherCode",
    label: "INC Teacher Code",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.incTeacherCode || "",
  },
  {
    key: "governmentApprovalNo",
    label: "Govt Approval No",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.governmentApprovalNo || "",
  },
  {
    key: "governmentApprovalDate",
    label: "Govt Approval Date",
    group: "Contact, Academic & GNC",
    getValue: (t) => toDdMmYyyy(t.governmentApprovalDate),
  },
  {
    key: "universityApprovalNo",
    label: "University Approval No",
    group: "Contact, Academic & GNC",
    getValue: (t) => t.universityApprovalNo || "",
  },
  {
    key: "universityApprovalDate",
    label: "University Approval Date",
    group: "Contact, Academic & GNC",
    getValue: (t) => toDdMmYyyy(t.universityApprovalDate),
  },

  // Experience
  {
    key: "experienceCount",
    label: "Total Institutes Count",
    group: "Experience (Entries & Exits)",
    getValue: (t) => String(t.experiences?.length ?? t.experienceCount ?? 0),
  },
  {
    key: "totalExperienceLabel",
    label: "Net Total Experience",
    group: "Experience (Entries & Exits)",
    getValue: (t) => t.totalExperienceLabel || "0 days",
  },
  {
    key: "experienceSummary",
    label: "Entries & Exits History",
    group: "Experience (Entries & Exits)",
    getValue: (t) => formatExperienceSummary(t),
  },

  // KYC, Bank & Emergency
  {
    key: "panNo",
    label: "PAN No",
    group: "KYC, Bank & Emergency",
    getValue: (t) => t.panNo || "",
  },
  {
    key: "aadharNo",
    label: "Aadhar Card No",
    group: "KYC, Bank & Emergency",
    getValue: (t) => t.aadharNo || "",
  },
  {
    key: "epicNo",
    label: "EPIC (Voter ID) No",
    group: "KYC, Bank & Emergency",
    getValue: (t) => t.epicNo || "",
  },
  {
    key: "bankAcNo",
    label: "Bank AC No",
    group: "KYC, Bank & Emergency",
    getValue: (t) => t.bankAcNo || "",
  },
  {
    key: "ifscCode",
    label: "IFSC Code",
    group: "KYC, Bank & Emergency",
    getValue: (t) => t.ifscCode || "",
  },
  {
    key: "bankName",
    label: "Bank Name",
    group: "KYC, Bank & Emergency",
    getValue: (t) => t.bankName || "",
  },
  {
    key: "bankBranchName",
    label: "Bank Branch Name",
    group: "KYC, Bank & Emergency",
    getValue: (t) => t.bankBranchName || "",
  },
  {
    key: "vehicleNo",
    label: "Vehicle No",
    group: "KYC, Bank & Emergency",
    getValue: (t) => t.vehicleNo || "",
  },
  {
    key: "iceName",
    label: "ICE Name",
    group: "KYC, Bank & Emergency",
    getValue: (t) => t.iceName || "",
  },
  {
    key: "iceNumber",
    label: "ICE Number",
    group: "KYC, Bank & Emergency",
    getValue: (t) => t.iceNumber || "",
  },
  {
    key: "iceRelation",
    label: "ICE Relation",
    group: "KYC, Bank & Emergency",
    getValue: (t) => t.iceRelation || "",
  },
  {
    key: "isPh",
    label: "Is PH",
    group: "KYC, Bank & Emergency",
    getValue: (t) => (t.isPh ? "Yes" : "No"),
  },
  {
    key: "remarks",
    label: "Remarks",
    group: "KYC, Bank & Emergency",
    getValue: (t) => t.remarks || "",
  },

  // Address
  {
    key: "currentFullAddress",
    label: "Current Full Address",
    group: "Address",
    getValue: (t) =>
      joinAddress([
        t.currentAddressLine1,
        t.currentAddressLine2,
        t.currentAddressLine3,
        t.currentCity,
        t.currentDistrict,
        t.currentState,
        t.currentPincode,
      ]),
  },
  {
    key: "currentCity",
    label: "Current City",
    group: "Address",
    getValue: (t) => t.currentCity || "",
  },
  {
    key: "currentDistrict",
    label: "Current District",
    group: "Address",
    getValue: (t) => t.currentDistrict || "",
  },
  {
    key: "currentState",
    label: "Current State",
    group: "Address",
    getValue: (t) => t.currentState || "",
  },
  {
    key: "currentPincode",
    label: "Current PIN Code",
    group: "Address",
    getValue: (t) => t.currentPincode || "",
  },
  {
    key: "permanentFullAddress",
    label: "Permanent Full Address",
    group: "Address",
    getValue: (t) =>
      joinAddress([
        t.permanentAddressLine1,
        t.permanentAddressLine2,
        t.permanentAddressLine3,
        t.permanentCity,
        t.permanentDistrict,
        t.permanentState,
        t.permanentPincode,
      ]),
  },
  {
    key: "permanentCity",
    label: "Permanent City",
    group: "Address",
    getValue: (t) => t.permanentCity || "",
  },
  {
    key: "permanentDistrict",
    label: "Permanent District",
    group: "Address",
    getValue: (t) => t.permanentDistrict || "",
  },
  {
    key: "permanentState",
    label: "Permanent State",
    group: "Address",
    getValue: (t) => t.permanentState || "",
  },
  {
    key: "permanentPincode",
    label: "Permanent PIN Code",
    group: "Address",
    getValue: (t) => t.permanentPincode || "",
  },
];

export const REPORT_FIELD_MAP = new Map<string, ReportFieldDef>(
  REPORT_FIELDS.map((f) => [f.key, f])
);

export const REPORT_PRESETS: ReportPreset[] = [
  {
    id: "basic_contact",
    name: "Name, Designation, DOB & Mail",
    description: "Quick faculty roster with role, birth date, phone & email",
    fields: [
      "srNo",
      "fullName",
      "presentDesignation",
      "dob",
      "mobileNo",
      "email",
    ],
  },
  {
    id: "cogent",
    name: "COGENT Basic Staff List",
    description: "Matches affiliation.gujgov.edu.in Staff Basic Detail",
    fields: [
      "srNo",
      "title",
      "firstName",
      "middleName",
      "lastName",
      "presentDesignation",
      "email",
      "mobileNo",
    ],
  },
  {
    id: "gnc",
    name: "GNC & Qualification List",
    description: "Qualification, specialty, GNC Reg No & total experience",
    fields: [
      "srNo",
      "fullName",
      "presentDesignation",
      "highestQualification",
      "specialization",
      "gncRegistrationNo",
      "gncRenewalDate",
      "totalExperienceLabel",
    ],
  },
  {
    id: "bank_kyc",
    name: "Bank & KYC Details",
    description: "PAN, Aadhar, Bank Name, Account Number & IFSC",
    fields: [
      "srNo",
      "fullName",
      "presentDesignation",
      "panNo",
      "aadharNo",
      "bankName",
      "bankAcNo",
      "ifscCode",
    ],
  },
  {
    id: "experience",
    name: "Joining & Experience History",
    description: "Joining date, institute count, net experience & history",
    fields: [
      "srNo",
      "fullName",
      "presentDesignation",
      "joiningDate",
      "experienceCount",
      "totalExperienceLabel",
      "experienceSummary",
    ],
  },
];
