import {
  pgTable,
  serial,
  text,
  boolean,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const tutors = pgTable("tutors", {
  id: serial("id").primaryKey(),

  // College Details
  collegeName: text("college_name")
    .notNull()
    .default(
      "J & D INSTITUTE OF NURSING, GULSHAN BURHANI NAGAR AT- PIPODARA TA-MANGROL DIST - SURAT"
    ),

  // Personal Details (VNSGU HRMS + COGENT Salutation/Names)
  title: text("title").notNull().default("Ms."),
  gender: text("gender").notNull().default("Female"),
  firstName: text("first_name").notNull(),
  middleName: text("middle_name").default(""),
  lastName: text("last_name").notNull(),
  category: text("category").default(""),
  bloodGroup: text("blood_group").default(""),
  dob: text("dob").default(""), // YYYY-MM-DD
  fatherName: text("father_name").default(""),
  motherName: text("mother_name").default(""),
  maritalStatus: text("marital_status").default(""),
  spouseName: text("spouse_name").default(""),
  religion: text("religion").default(""),

  // Employment Details (Current/Latest Master Entry)
  serviceBookNumber: text("service_book_number").default(""),
  applicationFormNumber: text("application_form_number").default(""),
  employeeCode: text("employee_code").default(""),
  jobType: text("job_type").default("Full-Time"), // Full-Time | Part-Time
  employeeCategory: text("employee_category").default("Permanent"), // Permanent | Contractual (Up to 11 Month)
  govtGiaSfi: text("govt_gia_sfi").default("Self Finance (SFI)"), // Government | Grant In Aid (GIA) | Self Finance (SFI)
  presentDesignation: text("present_designation").default(""),
  employeeClass: text("employee_class").default(""),
  presentDesignationJoiningDate: text("present_designation_joining_date").default(""),
  appointedUnder: text("appointed_under").default(""),
  reportingOfficer: text("reporting_officer").default(""),
  appointedUnderCategory: text("appointed_under_category").default(""),
  reasonForExit: text("reason_for_exit").default(""),
  isActive: boolean("is_active").notNull().default(true),

  // Joining Details
  joiningDate: text("joining_date").default(""),
  probationPeriodYears: text("probation_period_years").default(""),
  joiningDesignation: text("joining_designation").default(""),
  probationEndDate: text("probation_end_date").default(""),
  confirmationDate: text("confirmation_date").default(""),

  // Retirement / Exit Details
  superannuationAge: text("superannuation_age").default(""),
  retirementDate: text("retirement_date").default(""),
  lastWorkingDay: text("last_working_day").default(""),
  termRetirementDate: text("term_retirement_date").default(""),

  // Contact Details
  phoneNo: text("phone_no").default(""),
  mobileNo: text("mobile_no").default(""),
  officeNo: text("office_no").default(""),
  personalEmail: text("personal_email").default(""),
  email: text("email").default(""),
  userName: text("user_name").default(""),

  // Subject Appointment & GNC / Academic Details
  faculty: text("faculty").default("Nursing"),
  subjectOfAppointment: text("subject_of_appointment").default(""),
  allotedWeeklyWorkLoad: text("alloted_weekly_work_load").default(""),
  highestQualification: text("highest_qualification").default(""),
  specialization: text("specialization").default(""),
  gncRegistrationNo: text("gnc_registration_no").default(""),
  gncRegistrationDate: text("gnc_registration_date").default(""),
  gncRenewalDate: text("gnc_renewal_date").default(""),
  incTeacherCode: text("inc_teacher_code").default(""),

  // Approval Details
  governmentApprovalNo: text("government_approval_no").default(""),
  governmentApprovalDate: text("government_approval_date").default(""),
  universityApprovalNo: text("university_approval_no").default(""),
  universityApprovalDate: text("university_approval_date").default(""),

  // In Case of Emergency (ICE)
  iceName: text("ice_name").default(""),
  iceNumber: text("ice_number").default(""),
  iceRelation: text("ice_relation").default(""),
  iceName1: text("ice_name_1").default(""),
  iceNumber1: text("ice_number_1").default(""),
  iceRelation1: text("ice_relation_1").default(""),

  // Address
  currentAddressLine1: text("current_address_line_1").default(""),
  currentAddressLine2: text("current_address_line_2").default(""),
  currentAddressLine3: text("current_address_line_3").default(""),
  currentState: text("current_state").default("Gujarat"),
  currentDistrict: text("current_district").default(""),
  currentCity: text("current_city").default(""),
  currentPincode: text("current_pincode").default(""),
  sameAsCurrentAddress: boolean("same_as_current_address")
    .notNull()
    .default(false),
  permanentAddressLine1: text("permanent_address_line_1").default(""),
  permanentAddressLine2: text("permanent_address_line_2").default(""),
  permanentAddressLine3: text("permanent_address_line_3").default(""),
  permanentState: text("permanent_state").default("Gujarat"),
  permanentDistrict: text("permanent_district").default(""),
  permanentCity: text("permanent_city").default(""),
  permanentPincode: text("permanent_pincode").default(""),

  // Physical Handicap Details
  isPh: boolean("is_ph").notNull().default(false),
  phDetails: text("ph_details").default(""),

  // Miscellaneous / KYC & Bank
  panNo: text("pan_no").default(""),
  epicNo: text("epic_no").default(""),
  bankAcNo: text("bank_ac_no").default(""),
  ifscCode: text("ifsc_code").default(""),
  bankName: text("bank_name").default(""),
  bankBranchName: text("bank_branch_name").default(""),
  aadharNo: text("aadhar_no").default(""),
  vehicleNo: text("vehicle_no").default(""),
  remarks: text("remarks").default(""),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Multiple Entries & Exits across various institutes + Experience & Relieving Cert details
export const tutorExperiences = pgTable("tutor_experiences", {
  id: serial("id").primaryKey(),
  tutorId: integer("tutor_id")
    .notNull()
    .references(() => tutors.id, { onDelete: "cascade" }),
  instituteName: text("institute_name").notNull(),
  instituteType: text("institute_type").default("Nursing College"), // Nursing College | Hospital | University | Clinic | Other
  universityOrCouncil: text("university_or_council").default(""),
  designation: text("designation").notNull().default(""),
  employmentType: text("employment_type").default("Full-Time"), // Full-Time | Part-Time | Contractual | Visiting
  departmentOrSubject: text("department_or_subject").default(""),
  entryDate: text("entry_date").notNull(), // YYYY-MM-DD (Joining date)
  exitDate: text("exit_date").default(""), // YYYY-MM-DD (Relieving / last working date)
  isCurrent: boolean("is_current").notNull().default(false),
  reasonForExit: text("reason_for_exit").default(""),
  experienceCertNumber: text("experience_cert_number").default(""),
  experienceCertIssueDate: text("experience_cert_issue_date").default(""),
  relievingCertNumber: text("relieving_cert_number").default(""),
  relievingCertIssueDate: text("relieving_cert_issue_date").default(""),
  remarks: text("remarks").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Uploaded Documents (Master Docs + Multiple Experience & Relieving Certificates)
export const tutorDocuments = pgTable("tutor_documents", {
  id: serial("id").primaryKey(),
  tutorId: integer("tutor_id")
    .notNull()
    .references(() => tutors.id, { onDelete: "cascade" }),
  experienceId: integer("experience_id").references(() => tutorExperiences.id, {
    onDelete: "cascade",
  }),
  docType: text("doc_type").notNull(), // rc_book | cheque_passbook | pan_card | signature | employee_photo | aadhar_card | gnc_registration | degree_certificate | experience_certificate | relieving_certificate | appointment_letter | approval_letter | other
  label: text("label").notNull().default(""),
  fileName: text("file_name").notNull(),
  mimeType: text("mime_type").notNull(),
  fileSize: integer("file_size").notNull(),
  storageProvider: text("storage_provider").notNull().default("neon_db"), // vercel_blob | neon_db
  blobUrl: text("blob_url"),
  fileDataBase64: text("file_data_base64"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tutorsRelations = relations(tutors, ({ many }) => ({
  experiences: many(tutorExperiences),
  documents: many(tutorDocuments),
}));

export const tutorExperiencesRelations = relations(
  tutorExperiences,
  ({ one, many }) => ({
    tutor: one(tutors, {
      fields: [tutorExperiences.tutorId],
      references: [tutors.id],
    }),
    documents: many(tutorDocuments),
  })
);

export const tutorDocumentsRelations = relations(tutorDocuments, ({ one }) => ({
  tutor: one(tutors, {
    fields: [tutorDocuments.tutorId],
    references: [tutors.id],
  }),
  experience: one(tutorExperiences, {
    fields: [tutorDocuments.experienceId],
    references: [tutorExperiences.id],
  }),
}));

export type Tutor = typeof tutors.$inferSelect;
export type NewTutor = typeof tutors.$inferInsert;
export type TutorExperience = typeof tutorExperiences.$inferSelect;
export type NewTutorExperience = typeof tutorExperiences.$inferInsert;
export type TutorDocument = typeof tutorDocuments.$inferSelect;
export type NewTutorDocument = typeof tutorDocuments.$inferInsert;
