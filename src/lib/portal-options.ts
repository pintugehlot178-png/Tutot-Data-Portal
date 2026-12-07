export const DEFAULT_COLLEGE_NAME =
  "J & D INSTITUTE OF NURSING, GULSHAN BURHANI NAGAR AT- PIPODARA TA-MANGROL DIST - SURAT";

export const TITLES = ["Mr.", "Mrs.", "Ms.", "Dr.", "Prof."] as const;
export const GENDERS = ["Male", "Female", "Transgender"] as const;
export const CATEGORIES = ["General", "OBC / SEBC", "SC", "ST", "EWS"] as const;
export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "O+",
  "O-",
  "AB+",
  "AB-",
] as const;
export const MARITAL_STATUSES = [
  "Single",
  "Married",
  "Widowed",
  "Divorced",
] as const;
export const RELIGIONS = [
  "Hindu",
  "Muslim",
  "Christian",
  "Sikh",
  "Jain",
  "Buddhist",
  "Parsi",
  "Other",
] as const;

export const JOB_TYPES = ["Part-Time", "Full-Time"] as const;
export const EMPLOYEE_CATEGORIES = [
  "Permanent",
  "Contractual (Up to 11 Month)",
] as const;
export const GOVT_GIA_SFI = [
  "Government",
  "Grant In Aid (GIA)",
  "Self Finance (SFI)",
] as const;

export const DESIGNATIONS = [
  "Principal cum Professor",
  "Vice Principal cum Professor",
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "Nursing Tutor / Clinical Instructor",
  "IC PRINCIPAL",
  "PRINCIPAL",
  "VICE PRINCIPAL",
  "PROFESSOR",
  "ASSOCIATE PROFESSOR",
  "ASSISTANT PROFESSOR",
  "MSC NURSING TUTOR",
  "NURSING TUTOR",
  "TUTOR",
  "CLINICAL INSTRUCTOR",
  "LECTURER",
] as const;

export const EMPLOYEE_CLASSES = [
  "Class I",
  "Class II",
  "Class III",
  "Class IV",
] as const;

export const APPOINTED_UNDER_OPTIONS = [
  "UGC / INC Norms",
  "University Selection Committee",
  "Management / Trust",
  "State Government",
  "Ad-hoc / Contractual",
  "Other",
] as const;

export const EXIT_REASONS = [
  "Currently Working",
  "Resignation",
  "Better Opportunity",
  "Contract Completed",
  "Transfer",
  "Superannuation / Retirement",
  "Termination",
  "Personal / Family Reason",
  "Other",
] as const;

export const SUPERANNUATION_AGES = ["58", "60", "62", "65"] as const;

export const FACULTIES = [
  "Nursing",
  "Medical",
  "Allied Health Sciences",
  "Paramedical",
  "Science",
  "Other",
] as const;

export const NURSING_SUBJECTS = [
  "Medical-Surgical Nursing",
  "Child Health (Pediatric) Nursing",
  "Obstetrics & Gynecological (OBG) Nursing",
  "Community Health Nursing",
  "Mental Health (Psychiatric) Nursing",
  "General / Not Applicable (B.Sc./P.B.B.Sc.)",
  "Nursing Foundation",
  "Nursing Education & Management",
  "Anatomy & Physiology",
  "Microbiology",
  "Nutrition & Biochemistry",
  "Pharmacology & Pathology",
  "General Nursing",
  "Other",
] as const;

export const QUALIFICATIONS = [
  "Ph.D. in Nursing",
  "M.Sc. Nursing",
  "B.Sc. Nursing",
  "Post Basic B.Sc. Nursing (P.B.B.Sc.)",
  "Ph.D. Nursing",
  "P.B.B.Sc. Nursing",
  "GNM",
  "M.Sc. (Medical / Allied)",
  "Other",
] as const;

export const INSTITUTE_TYPES = [
  "Nursing College",
  "Hospital",
  "University / Institute",
  "Community Health Center",
  "Clinic / Nursing Home",
  "Other",
] as const;

export const MASTER_DOCUMENT_TYPES = [
  { key: "employee_photo", label: "Employee Photo", requiredForVnsgu: true },
  { key: "signature", label: "Signature", requiredForVnsgu: false },
  { key: "pan_card", label: "PAN Card", requiredForVnsgu: false },
  { key: "cheque_passbook", label: "Cheque Book / Pass Book", requiredForVnsgu: false },
  { key: "rc_book", label: "RC Book", requiredForVnsgu: false },
  { key: "aadhar_card", label: "Aadhar Card", requiredForVnsgu: false },
  { key: "gnc_registration", label: "GNC / Nursing Council Registration", requiredForVnsgu: false },
  { key: "degree_certificate", label: "Degree / Marksheet Certificates", requiredForVnsgu: false },
  { key: "approval_letter", label: "University / Govt Approval Letter", requiredForVnsgu: false },
  { key: "other", label: "Other Master Document", requiredForVnsgu: false },
] as const;

export const EXPERIENCE_DOCUMENT_TYPES = [
  { key: "experience_certificate", label: "Experience Certificate" },
  { key: "relieving_certificate", label: "Relieving Certificate" },
  { key: "appointment_letter", label: "Appointment / Joining Letter" },
  { key: "other", label: "Other Institute Document" },
] as const;

export function getDocTypeLabel(docType: string): string {
  const all = [...MASTER_DOCUMENT_TYPES, ...EXPERIENCE_DOCUMENT_TYPES];
  return all.find((d) => d.key === docType)?.label ?? docType;
}
