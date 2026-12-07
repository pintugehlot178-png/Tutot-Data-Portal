import { neon } from "@neondatabase/serverless";
import { drizzle, NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

let cachedDb: NeonHttpDatabase<typeof schema> | null = null;
let schemaReadyPromise: Promise<void> | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getDb(): NeonHttpDatabase<typeof schema> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL is not configured. Please add your Neon PostgreSQL connection string in .env.local or Vercel Environment Variables."
    );
  }
  if (!cachedDb) {
    const sql = neon(url);
    cachedDb = drizzle(sql, { schema });
  }
  return cachedDb;
}

export async function ensureDatabaseReady(): Promise<NeonHttpDatabase<typeof schema>> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL is not configured. Please add your Neon PostgreSQL connection string in .env.local or Vercel Environment Variables."
    );
  }

  if (!schemaReadyPromise) {
    const sql = neon(url);
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS tutors (
          id SERIAL PRIMARY KEY,
          college_name TEXT NOT NULL DEFAULT 'J & D INSTITUTE OF NURSING, GULSHAN BURHANI NAGAR AT- PIPODARA TA-MANGROL DIST - SURAT',
          title TEXT NOT NULL DEFAULT 'Ms.',
          gender TEXT NOT NULL DEFAULT 'Female',
          first_name TEXT NOT NULL,
          middle_name TEXT DEFAULT '',
          last_name TEXT NOT NULL,
          category TEXT DEFAULT '',
          blood_group TEXT DEFAULT '',
          dob TEXT DEFAULT '',
          father_name TEXT DEFAULT '',
          mother_name TEXT DEFAULT '',
          marital_status TEXT DEFAULT '',
          spouse_name TEXT DEFAULT '',
          religion TEXT DEFAULT '',
          service_book_number TEXT DEFAULT '',
          application_form_number TEXT DEFAULT '',
          employee_code TEXT DEFAULT '',
          job_type TEXT DEFAULT 'Full-Time',
          employee_category TEXT DEFAULT 'Permanent',
          govt_gia_sfi TEXT DEFAULT 'Self Finance (SFI)',
          present_designation TEXT DEFAULT '',
          employee_class TEXT DEFAULT '',
          present_designation_joining_date TEXT DEFAULT '',
          appointed_under TEXT DEFAULT '',
          reporting_officer TEXT DEFAULT '',
          appointed_under_category TEXT DEFAULT '',
          reason_for_exit TEXT DEFAULT '',
          is_active BOOLEAN NOT NULL DEFAULT true,
          joining_date TEXT DEFAULT '',
          probation_period_years TEXT DEFAULT '',
          joining_designation TEXT DEFAULT '',
          probation_end_date TEXT DEFAULT '',
          confirmation_date TEXT DEFAULT '',
          superannuation_age TEXT DEFAULT '',
          retirement_date TEXT DEFAULT '',
          last_working_day TEXT DEFAULT '',
          term_retirement_date TEXT DEFAULT '',
          phone_no TEXT DEFAULT '',
          mobile_no TEXT DEFAULT '',
          office_no TEXT DEFAULT '',
          personal_email TEXT DEFAULT '',
          email TEXT DEFAULT '',
          user_name TEXT DEFAULT '',
          faculty TEXT DEFAULT 'Nursing',
          subject_of_appointment TEXT DEFAULT '',
          alloted_weekly_work_load TEXT DEFAULT '',
          highest_qualification TEXT DEFAULT '',
          specialization TEXT DEFAULT '',
          gnc_registration_no TEXT DEFAULT '',
          gnc_registration_date TEXT DEFAULT '',
          gnc_renewal_date TEXT DEFAULT '',
          inc_teacher_code TEXT DEFAULT '',
          government_approval_no TEXT DEFAULT '',
          government_approval_date TEXT DEFAULT '',
          university_approval_no TEXT DEFAULT '',
          university_approval_date TEXT DEFAULT '',
          ice_name TEXT DEFAULT '',
          ice_number TEXT DEFAULT '',
          ice_relation TEXT DEFAULT '',
          ice_name_1 TEXT DEFAULT '',
          ice_number_1 TEXT DEFAULT '',
          ice_relation_1 TEXT DEFAULT '',
          current_address_line_1 TEXT DEFAULT '',
          current_address_line_2 TEXT DEFAULT '',
          current_address_line_3 TEXT DEFAULT '',
          current_state TEXT DEFAULT 'Gujarat',
          current_district TEXT DEFAULT '',
          current_city TEXT DEFAULT '',
          current_pincode TEXT DEFAULT '',
          same_as_current_address BOOLEAN NOT NULL DEFAULT false,
          permanent_address_line_1 TEXT DEFAULT '',
          permanent_address_line_2 TEXT DEFAULT '',
          permanent_address_line_3 TEXT DEFAULT '',
          permanent_state TEXT DEFAULT 'Gujarat',
          permanent_district TEXT DEFAULT '',
          permanent_city TEXT DEFAULT '',
          permanent_pincode TEXT DEFAULT '',
          is_ph BOOLEAN NOT NULL DEFAULT false,
          ph_details TEXT DEFAULT '',
          pan_no TEXT DEFAULT '',
          epic_no TEXT DEFAULT '',
          bank_ac_no TEXT DEFAULT '',
          ifsc_code TEXT DEFAULT '',
          bank_name TEXT DEFAULT '',
          bank_branch_name TEXT DEFAULT '',
          aadhar_no TEXT DEFAULT '',
          vehicle_no TEXT DEFAULT '',
          remarks TEXT DEFAULT '',
          created_at TIMESTAMP NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS tutor_experiences (
          id SERIAL PRIMARY KEY,
          tutor_id INTEGER NOT NULL REFERENCES tutors(id) ON DELETE CASCADE,
          institute_name TEXT NOT NULL,
          institute_type TEXT DEFAULT 'Nursing College',
          university_or_council TEXT DEFAULT '',
          designation TEXT NOT NULL DEFAULT '',
          employment_type TEXT DEFAULT 'Full-Time',
          department_or_subject TEXT DEFAULT '',
          entry_date TEXT NOT NULL,
          exit_date TEXT DEFAULT '',
          is_current BOOLEAN NOT NULL DEFAULT false,
          reason_for_exit TEXT DEFAULT '',
          experience_cert_number TEXT DEFAULT '',
          experience_cert_issue_date TEXT DEFAULT '',
          relieving_cert_number TEXT DEFAULT '',
          relieving_cert_issue_date TEXT DEFAULT '',
          remarks TEXT DEFAULT '',
          created_at TIMESTAMP NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS tutor_documents (
          id SERIAL PRIMARY KEY,
          tutor_id INTEGER NOT NULL REFERENCES tutors(id) ON DELETE CASCADE,
          experience_id INTEGER REFERENCES tutor_experiences(id) ON DELETE CASCADE,
          doc_type TEXT NOT NULL,
          label TEXT NOT NULL DEFAULT '',
          file_name TEXT NOT NULL,
          mime_type TEXT NOT NULL,
          file_size INTEGER NOT NULL,
          storage_provider TEXT NOT NULL DEFAULT 'neon_db',
          blob_url TEXT,
          file_data_base64 TEXT,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }

  await schemaReadyPromise;
  return getDb();
}
