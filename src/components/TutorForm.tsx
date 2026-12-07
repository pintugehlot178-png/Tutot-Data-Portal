"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  AlertCircle,
  Building2,
} from "lucide-react";
import type { TutorWithRelations } from "@/lib/types";
import {
  APPOINTED_UNDER_OPTIONS,
  BLOOD_GROUPS,
  CATEGORIES,
  DEFAULT_COLLEGE_NAME,
  DESIGNATIONS,
  EMPLOYEE_CATEGORIES,
  EMPLOYEE_CLASSES,
  EXIT_REASONS,
  FACULTIES,
  GENDERS,
  GOVT_GIA_SFI,
  INSTITUTE_TYPES,
  JOB_TYPES,
  MARITAL_STATUSES,
  NURSING_SUBJECTS,
  QUALIFICATIONS,
  RELIGIONS,
  SUPERANNUATION_AGES,
  TITLES,
} from "@/lib/portal-options";

interface ExperienceDraft {
  instituteName: string;
  instituteType: string;
  universityOrCouncil: string;
  designation: string;
  employmentType: string;
  departmentOrSubject: string;
  entryDate: string;
  exitDate: string;
  isCurrent: boolean;
  reasonForExit: string;
  experienceCertNumber: string;
  experienceCertIssueDate: string;
  relievingCertNumber: string;
  relievingCertIssueDate: string;
  remarks: string;
}

const EMPTY_EXP: ExperienceDraft = {
  instituteName: "",
  instituteType: "Nursing College",
  universityOrCouncil: "",
  designation: "",
  employmentType: "Full-Time",
  departmentOrSubject: "",
  entryDate: "",
  exitDate: "",
  isCurrent: false,
  reasonForExit: "",
  experienceCertNumber: "",
  experienceCertIssueDate: "",
  relievingCertNumber: "",
  relievingCertIssueDate: "",
  remarks: "",
};

type FormState = {
  collegeName: string;
  title: string;
  gender: string;
  firstName: string;
  middleName: string;
  lastName: string;
  category: string;
  bloodGroup: string;
  dob: string;
  fatherName: string;
  motherName: string;
  maritalStatus: string;
  spouseName: string;
  religion: string;
  serviceBookNumber: string;
  applicationFormNumber: string;
  employeeCode: string;
  jobType: string;
  employeeCategory: string;
  govtGiaSfi: string;
  presentDesignation: string;
  employeeClass: string;
  presentDesignationJoiningDate: string;
  appointedUnder: string;
  reportingOfficer: string;
  appointedUnderCategory: string;
  reasonForExit: string;
  isActive: boolean;
  joiningDate: string;
  probationPeriodYears: string;
  joiningDesignation: string;
  probationEndDate: string;
  confirmationDate: string;
  superannuationAge: string;
  retirementDate: string;
  lastWorkingDay: string;
  termRetirementDate: string;
  phoneNo: string;
  mobileNo: string;
  officeNo: string;
  personalEmail: string;
  email: string;
  userName: string;
  faculty: string;
  subjectOfAppointment: string;
  allotedWeeklyWorkLoad: string;
  highestQualification: string;
  specialization: string;
  gncRegistrationNo: string;
  gncRegistrationDate: string;
  gncRenewalDate: string;
  incTeacherCode: string;
  governmentApprovalNo: string;
  governmentApprovalDate: string;
  universityApprovalNo: string;
  universityApprovalDate: string;
  iceName: string;
  iceNumber: string;
  iceRelation: string;
  iceName1: string;
  iceNumber1: string;
  iceRelation1: string;
  currentAddressLine1: string;
  currentAddressLine2: string;
  currentAddressLine3: string;
  currentState: string;
  currentDistrict: string;
  currentCity: string;
  currentPincode: string;
  sameAsCurrentAddress: boolean;
  permanentAddressLine1: string;
  permanentAddressLine2: string;
  permanentAddressLine3: string;
  permanentState: string;
  permanentDistrict: string;
  permanentCity: string;
  permanentPincode: string;
  isPh: boolean;
  phDetails: string;
  panNo: string;
  epicNo: string;
  bankAcNo: string;
  ifscCode: string;
  bankName: string;
  bankBranchName: string;
  aadharNo: string;
  vehicleNo: string;
  remarks: string;
};

function buildInitialState(initial?: TutorWithRelations): FormState {
  return {
    collegeName: initial?.collegeName ?? DEFAULT_COLLEGE_NAME,
    title: initial?.title ?? "Ms.",
    gender: initial?.gender ?? "Female",
    firstName: initial?.firstName ?? "",
    middleName: initial?.middleName ?? "",
    lastName: initial?.lastName ?? "",
    category: initial?.category ?? "",
    bloodGroup: initial?.bloodGroup ?? "",
    dob: initial?.dob ?? "",
    fatherName: initial?.fatherName ?? "",
    motherName: initial?.motherName ?? "",
    maritalStatus: initial?.maritalStatus ?? "",
    spouseName: initial?.spouseName ?? "",
    religion: initial?.religion ?? "",
    serviceBookNumber: initial?.serviceBookNumber ?? "",
    applicationFormNumber: initial?.applicationFormNumber ?? "",
    employeeCode: initial?.employeeCode ?? "",
    jobType: initial?.jobType ?? "Full-Time",
    employeeCategory: initial?.employeeCategory ?? "Permanent",
    govtGiaSfi: initial?.govtGiaSfi ?? "Self Finance (SFI)",
    presentDesignation: initial?.presentDesignation ?? "",
    employeeClass: initial?.employeeClass ?? "",
    presentDesignationJoiningDate: initial?.presentDesignationJoiningDate ?? "",
    appointedUnder: initial?.appointedUnder ?? "",
    reportingOfficer: initial?.reportingOfficer ?? "",
    appointedUnderCategory: initial?.appointedUnderCategory ?? "",
    reasonForExit: initial?.reasonForExit ?? "",
    isActive: initial?.isActive ?? true,
    joiningDate: initial?.joiningDate ?? "",
    probationPeriodYears: initial?.probationPeriodYears ?? "",
    joiningDesignation: initial?.joiningDesignation ?? "",
    probationEndDate: initial?.probationEndDate ?? "",
    confirmationDate: initial?.confirmationDate ?? "",
    superannuationAge: initial?.superannuationAge ?? "",
    retirementDate: initial?.retirementDate ?? "",
    lastWorkingDay: initial?.lastWorkingDay ?? "",
    termRetirementDate: initial?.termRetirementDate ?? "",
    phoneNo: initial?.phoneNo ?? "",
    mobileNo: initial?.mobileNo ?? "",
    officeNo: initial?.officeNo ?? "",
    personalEmail: initial?.personalEmail ?? "",
    email: initial?.email ?? "",
    userName: initial?.userName ?? "",
    faculty: initial?.faculty ?? "Nursing",
    subjectOfAppointment: initial?.subjectOfAppointment ?? "",
    allotedWeeklyWorkLoad: initial?.allotedWeeklyWorkLoad ?? "",
    highestQualification: initial?.highestQualification ?? "",
    specialization: initial?.specialization ?? "",
    gncRegistrationNo: initial?.gncRegistrationNo ?? "",
    gncRegistrationDate: initial?.gncRegistrationDate ?? "",
    gncRenewalDate: initial?.gncRenewalDate ?? "",
    incTeacherCode: initial?.incTeacherCode ?? "",
    governmentApprovalNo: initial?.governmentApprovalNo ?? "",
    governmentApprovalDate: initial?.governmentApprovalDate ?? "",
    universityApprovalNo: initial?.universityApprovalNo ?? "",
    universityApprovalDate: initial?.universityApprovalDate ?? "",
    iceName: initial?.iceName ?? "",
    iceNumber: initial?.iceNumber ?? "",
    iceRelation: initial?.iceRelation ?? "",
    iceName1: initial?.iceName1 ?? "",
    iceNumber1: initial?.iceNumber1 ?? "",
    iceRelation1: initial?.iceRelation1 ?? "",
    currentAddressLine1: initial?.currentAddressLine1 ?? "",
    currentAddressLine2: initial?.currentAddressLine2 ?? "",
    currentAddressLine3: initial?.currentAddressLine3 ?? "",
    currentState: initial?.currentState ?? "Gujarat",
    currentDistrict: initial?.currentDistrict ?? "",
    currentCity: initial?.currentCity ?? "",
    currentPincode: initial?.currentPincode ?? "",
    sameAsCurrentAddress: initial?.sameAsCurrentAddress ?? false,
    permanentAddressLine1: initial?.permanentAddressLine1 ?? "",
    permanentAddressLine2: initial?.permanentAddressLine2 ?? "",
    permanentAddressLine3: initial?.permanentAddressLine3 ?? "",
    permanentState: initial?.permanentState ?? "Gujarat",
    permanentDistrict: initial?.permanentDistrict ?? "",
    permanentCity: initial?.permanentCity ?? "",
    permanentPincode: initial?.permanentPincode ?? "",
    isPh: initial?.isPh ?? false,
    phDetails: initial?.phDetails ?? "",
    panNo: initial?.panNo ?? "",
    epicNo: initial?.epicNo ?? "",
    bankAcNo: initial?.bankAcNo ?? "",
    ifscCode: initial?.ifscCode ?? "",
    bankName: initial?.bankName ?? "",
    bankBranchName: initial?.bankBranchName ?? "",
    aadharNo: initial?.aadharNo ?? "",
    vehicleNo: initial?.vehicleNo ?? "",
    remarks: initial?.remarks ?? "",
  };
}

const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";
const labelCls =
  "mb-1 block text-xs font-semibold text-slate-700";

function SectionCard({
  id,
  title,
  subtitle,
  children,
}: {
  id: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="mb-4 border-b border-slate-100 pb-3">
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

export function TutorForm({
  mode,
  initialTutor,
}: {
  mode: "create" | "edit";
  initialTutor?: TutorWithRelations;
}) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() =>
    buildInitialState(initialTutor)
  );
  const [experiences, setExperiences] = useState<ExperienceDraft[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateExperience(
    idx: number,
    patch: Partial<ExperienceDraft>
  ) {
    setExperiences((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError("First Name and Last Name are required.");
      return;
    }

    setSaving(true);
    try {
      const endpoint =
        mode === "create"
          ? "/api/tutors"
          : `/api/tutors/${initialTutor!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const payload =
        mode === "create" ? { ...form, experiences } : form;

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        tutor?: { id: number };
        error?: string;
      };

      if (!res.ok || !data.tutor) {
        setError(data.error ?? "Failed to save tutor record");
        return;
      }

      router.push(`/tutors/${data.tutor.id}`);
      router.refresh();
    } catch {
      setError("Network error while saving tutor");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top sticky header bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href={mode === "edit" && initialTutor ? `/tutors/${initialTutor.id}` : "/"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              {mode === "create"
                ? "Add New Tutor Profile"
                : `Edit: ${initialTutor?.title ?? ""} ${initialTutor?.firstName ?? ""} ${initialTutor?.lastName ?? ""}`}
            </h1>
            <p className="text-xs text-slate-500">
              Includes VNSGU HRMS, COGENT (Staff Basic Detail), GNC Nursing Council, and Multi-Institute fields
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving
              ? "Saving..."
              : mode === "create"
                ? "Save & Upload Docs / Experiences"
                : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Quick Jump Nav */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-2 text-xs font-medium">
        {[
          { href: "#sec-personal", label: "1. College & Personal" },
          { href: "#sec-employment", label: "2. Employment & Joining" },
          { href: "#sec-contact", label: "3. Contact, Subject & GNC" },
          { href: "#sec-address", label: "4. Emergency & Address" },
          { href: "#sec-misc", label: "5. Bank, KYC & Misc" },
          ...(mode === "create"
            ? [{ href: "#sec-exp", label: "6. Entries & Exits" }]
            : []),
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="rounded-lg px-2.5 py-1.5 text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
          >
            {item.label}
          </a>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. College & Personal Details */}
      <SectionCard
        id="sec-personal"
        title="1. College & Personal Details"
        subtitle="Matches VNSGU HRMS & COGENT Basic Detail"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-3">
            <label className={labelCls}>College / Institute Name *</label>
            <input
              type="text"
              value={form.collegeName}
              onChange={(e) => setField("collegeName", e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Title / Salutation *</label>
            <select
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
              className={inputCls}
            >
              {TITLES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Gender *</label>
            <div className="flex h-10 items-center gap-4 rounded-xl border border-slate-200 px-3">
              {GENDERS.map((g) => (
                <label key={g} className="inline-flex items-center gap-1.5 text-sm">
                  <input
                    type="radio"
                    name="gender"
                    value={g}
                    checked={form.gender === g}
                    onChange={() => setField("gender", g)}
                  />
                  {g}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className={labelCls}>Category *</label>
            <select
              value={form.category}
              onChange={(e) => setField("category", e.target.value)}
              className={inputCls}
            >
              <option value="">--- Please Select ---</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>First Name *</label>
            <input
              type="text"
              required
              value={form.firstName}
              onChange={(e) => setField("firstName", e.target.value)}
              placeholder="e.g. MANSI"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Middle Name (Father / Husband)</label>
            <input
              type="text"
              value={form.middleName}
              onChange={(e) => setField("middleName", e.target.value)}
              placeholder="e.g. SANJAYBHAI"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Last Name *</label>
            <input
              type="text"
              required
              value={form.lastName}
              onChange={(e) => setField("lastName", e.target.value)}
              placeholder="e.g. CHAUHAN"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Date of Birth (DOB) *</label>
            <input
              type="date"
              value={form.dob}
              onChange={(e) => setField("dob", e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Blood Group *</label>
            <select
              value={form.bloodGroup}
              onChange={(e) => setField("bloodGroup", e.target.value)}
              className={inputCls}
            >
              <option value="">--- Please Select ---</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Religion *</label>
            <select
              value={form.religion}
              onChange={(e) => setField("religion", e.target.value)}
              className={inputCls}
            >
              <option value="">--- Please Select ---</option>
              {RELIGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Father&apos;s Name *</label>
            <input
              type="text"
              value={form.fatherName}
              onChange={(e) => setField("fatherName", e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Mother&apos;s Name *</label>
            <input
              type="text"
              value={form.motherName}
              onChange={(e) => setField("motherName", e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Marital Status *</label>
            <select
              value={form.maritalStatus}
              onChange={(e) => setField("maritalStatus", e.target.value)}
              className={inputCls}
            >
              <option value="">--- Please Select ---</option>
              {MARITAL_STATUSES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Spouse Name</label>
            <input
              type="text"
              value={form.spouseName}
              onChange={(e) => setField("spouseName", e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      </SectionCard>

      {/* 2. Employment, Joining & Retirement/Exit Details */}
      <SectionCard
        id="sec-employment"
        title="2. Employment, Joining & Exit Details"
        subtitle="Current college employment master details for VNSGU HRMS & COGENT"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={labelCls}>Service Book Number</label>
            <input
              type="text"
              value={form.serviceBookNumber}
              onChange={(e) => setField("serviceBookNumber", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Application Form Number</label>
            <input
              type="text"
              value={form.applicationFormNumber}
              onChange={(e) => setField("applicationFormNumber", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Employee Code *</label>
            <input
              type="text"
              value={form.employeeCode}
              onChange={(e) => setField("employeeCode", e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Job Type *</label>
            <div className="flex h-10 items-center gap-4 rounded-xl border border-slate-200 px-3">
              {JOB_TYPES.map((jt) => (
                <label key={jt} className="inline-flex items-center gap-1.5 text-sm">
                  <input
                    type="radio"
                    name="jobType"
                    value={jt}
                    checked={form.jobType === jt}
                    onChange={() => setField("jobType", jt)}
                  />
                  {jt}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className={labelCls}>Employee Category *</label>
            <div className="flex h-10 flex-wrap items-center gap-3 rounded-xl border border-slate-200 px-3">
              {EMPLOYEE_CATEGORIES.map((ec) => (
                <label key={ec} className="inline-flex items-center gap-1.5 text-xs sm:text-sm">
                  <input
                    type="radio"
                    name="employeeCategory"
                    value={ec}
                    checked={form.employeeCategory === ec}
                    onChange={() => setField("employeeCategory", ec)}
                  />
                  {ec}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className={labelCls}>Government / GIA / SFI *</label>
            <div className="flex h-10 flex-wrap items-center gap-3 rounded-xl border border-slate-200 px-3">
              {GOVT_GIA_SFI.map((opt) => (
                <label key={opt} className="inline-flex items-center gap-1.5 text-xs">
                  <input
                    type="radio"
                    name="govtGiaSfi"
                    value={opt}
                    checked={form.govtGiaSfi === opt}
                    onChange={() => setField("govtGiaSfi", opt)}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className={labelCls}>Present Designation *</label>
            <input
              type="text"
              list="designations-list"
              value={form.presentDesignation}
              onChange={(e) => setField("presentDesignation", e.target.value)}
              placeholder="e.g. MSC NURSING TUTOR"
              className={inputCls}
            />
            <datalist id="designations-list">
              {DESIGNATIONS.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </div>

          <div>
            <label className={labelCls}>Class *</label>
            <select
              value={form.employeeClass}
              onChange={(e) => setField("employeeClass", e.target.value)}
              className={inputCls}
            >
              <option value="">--- Please Select ---</option>
              {EMPLOYEE_CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>
              Present Designation Joining Date *
            </label>
            <input
              type="date"
              value={form.presentDesignationJoiningDate}
              onChange={(e) =>
                setField("presentDesignationJoiningDate", e.target.value)
              }
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Appointed Under *</label>
            <input
              type="text"
              list="appointed-under-list"
              value={form.appointedUnder}
              onChange={(e) => setField("appointedUnder", e.target.value)}
              className={inputCls}
            />
            <datalist id="appointed-under-list">
              {APPOINTED_UNDER_OPTIONS.map((opt) => (
                <option key={opt} value={opt} />
              ))}
            </datalist>
          </div>

          <div>
            <label className={labelCls}>Reporting Officer</label>
            <input
              type="text"
              value={form.reportingOfficer}
              onChange={(e) => setField("reportingOfficer", e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Appointed Under Category</label>
            <select
              value={form.appointedUnderCategory}
              onChange={(e) =>
                setField("appointedUnderCategory", e.target.value)
              }
              className={inputCls}
            >
              <option value="">--- Please Select ---</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Reason for Exit</label>
            <input
              type="text"
              list="exit-reasons-list"
              value={form.reasonForExit}
              onChange={(e) => setField("reasonForExit", e.target.value)}
              className={inputCls}
            />
            <datalist id="exit-reasons-list">
              {EXIT_REASONS.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </div>

          <div className="flex items-end">
            <label className="inline-flex h-10 w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setField("isActive", e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              Is Active Employee
            </label>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
            Joining & Retirement / Exit Dates
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={labelCls}>Joining Date *</label>
              <input
                type="date"
                value={form.joiningDate}
                onChange={(e) => setField("joiningDate", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Probation Period (In Year) *</label>
              <input
                type="text"
                value={form.probationPeriodYears}
                onChange={(e) =>
                  setField("probationPeriodYears", e.target.value)
                }
                placeholder="e.g. 1 or 2"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Joining Designation *</label>
              <input
                type="text"
                list="designations-list"
                value={form.joiningDesignation}
                onChange={(e) => setField("joiningDesignation", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Probation End Date *</label>
              <input
                type="date"
                value={form.probationEndDate}
                onChange={(e) => setField("probationEndDate", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Confirmation Date</label>
              <input
                type="date"
                value={form.confirmationDate}
                onChange={(e) => setField("confirmationDate", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Superannuation Age *</label>
              <select
                value={form.superannuationAge}
                onChange={(e) => setField("superannuationAge", e.target.value)}
                className={inputCls}
              >
                <option value="">--- Please Select ---</option>
                {SUPERANNUATION_AGES.map((age) => (
                  <option key={age} value={age}>
                    {age} Years
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Retirement Date</label>
              <input
                type="date"
                value={form.retirementDate}
                onChange={(e) => setField("retirementDate", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Last Working Day</label>
              <input
                type="date"
                value={form.lastWorkingDay}
                onChange={(e) => setField("lastWorkingDay", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Term Retirement</label>
              <input
                type="date"
                value={form.termRetirementDate}
                onChange={(e) => setField("termRetirementDate", e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 3. Contact, Subject Appointment, Approvals & GNC */}
      <SectionCard
        id="sec-contact"
        title="3. Contact, Subject Appointment, Approvals & GNC Details"
        subtitle="Covers VNSGU Contact/Approvals, COGENT Email/Phone, and GNC Registration"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={labelCls}>Mobile No *</label>
            <input
              type="text"
              value={form.mobileNo}
              onChange={(e) => setField("mobileNo", e.target.value)}
              placeholder="10-digit mobile"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Phone No</label>
            <input
              type="text"
              value={form.phoneNo}
              onChange={(e) => setField("phoneNo", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Office No</label>
            <input
              type="text"
              value={form.officeNo}
              onChange={(e) => setField("officeNo", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Personal Email ID *</label>
            <input
              type="email"
              value={form.personalEmail}
              onChange={(e) => setField("personalEmail", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Official / Portal Email ID *</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>User Name *</label>
            <input
              type="text"
              value={form.userName}
              onChange={(e) => setField("userName", e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Faculty *</label>
            <input
              type="text"
              list="faculties-list"
              value={form.faculty}
              onChange={(e) => setField("faculty", e.target.value)}
              className={inputCls}
            />
            <datalist id="faculties-list">
              {FACULTIES.map((f) => (
                <option key={f} value={f} />
              ))}
            </datalist>
          </div>
          <div>
            <label className={labelCls}>Subject of Appointment *</label>
            <input
              type="text"
              list="subjects-list"
              value={form.subjectOfAppointment}
              onChange={(e) => setField("subjectOfAppointment", e.target.value)}
              className={inputCls}
            />
            <datalist id="subjects-list">
              {NURSING_SUBJECTS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
          <div>
            <label className={labelCls}>Alloted Weekly Work Load *</label>
            <input
              type="text"
              value={form.allotedWeeklyWorkLoad}
              onChange={(e) =>
                setField("allotedWeeklyWorkLoad", e.target.value)
              }
              placeholder="e.g. 16 Hours"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Government Approval No *</label>
            <input
              type="text"
              value={form.governmentApprovalNo}
              onChange={(e) => setField("governmentApprovalNo", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Government Approval Date *</label>
            <input
              type="date"
              value={form.governmentApprovalDate}
              onChange={(e) =>
                setField("governmentApprovalDate", e.target.value)
              }
              className={inputCls}
            />
          </div>
          <div className="hidden lg:block" />

          <div>
            <label className={labelCls}>University Approval No *</label>
            <input
              type="text"
              value={form.universityApprovalNo}
              onChange={(e) => setField("universityApprovalNo", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>University Approval Date *</label>
            <input
              type="date"
              value={form.universityApprovalDate}
              onChange={(e) =>
                setField("universityApprovalDate", e.target.value)
              }
              className={inputCls}
            />
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-indigo-700">
            GNC / Nursing Council & Qualification Details
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={labelCls}>Highest Qualification</label>
              <input
                type="text"
                list="qualifications-list"
                value={form.highestQualification}
                onChange={(e) =>
                  setField("highestQualification", e.target.value)
                }
                placeholder="e.g. M.Sc. Nursing"
                className={inputCls}
              />
              <datalist id="qualifications-list">
                {QUALIFICATIONS.map((q) => (
                  <option key={q} value={q} />
                ))}
              </datalist>
            </div>
            <div>
              <label className={labelCls}>Specialization</label>
              <input
                type="text"
                value={form.specialization}
                onChange={(e) => setField("specialization", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>INC / University Teacher Code</label>
              <input
                type="text"
                value={form.incTeacherCode}
                onChange={(e) => setField("incTeacherCode", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>GNC Registration No</label>
              <input
                type="text"
                value={form.gncRegistrationNo}
                onChange={(e) => setField("gncRegistrationNo", e.target.value)}
                placeholder="e.g. A-12345 / RNRM No"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>GNC Registration Date</label>
              <input
                type="date"
                value={form.gncRegistrationDate}
                onChange={(e) =>
                  setField("gncRegistrationDate", e.target.value)
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>GNC Renewal / Valid Upto Date</label>
              <input
                type="date"
                value={form.gncRenewalDate}
                onChange={(e) => setField("gncRenewalDate", e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 4. Emergency (ICE), Address & PH */}
      <SectionCard
        id="sec-address"
        title="4. In Case of Emergency (ICE), Address & Physical Handicap"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>ICE Name *</label>
            <input
              type="text"
              value={form.iceName}
              onChange={(e) => setField("iceName", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>ICE Number *</label>
            <input
              type="text"
              value={form.iceNumber}
              onChange={(e) => setField("iceNumber", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>ICE Relation *</label>
            <input
              type="text"
              value={form.iceRelation}
              onChange={(e) => setField("iceRelation", e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>ICE Name 1</label>
            <input
              type="text"
              value={form.iceName1}
              onChange={(e) => setField("iceName1", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>ICE Number 1</label>
            <input
              type="text"
              value={form.iceNumber1}
              onChange={(e) => setField("iceNumber1", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>ICE Relation 1</label>
            <input
              type="text"
              value={form.iceRelation1}
              onChange={(e) => setField("iceRelation1", e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-100 pt-5 lg:grid-cols-2">
          {/* Current Address */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Current Address
            </h3>
            <div>
              <label className={labelCls}>Current Address Line 1 *</label>
              <input
                type="text"
                value={form.currentAddressLine1}
                onChange={(e) =>
                  setField("currentAddressLine1", e.target.value)
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Current Address Line 2 *</label>
              <input
                type="text"
                value={form.currentAddressLine2}
                onChange={(e) =>
                  setField("currentAddressLine2", e.target.value)
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Current Address Line 3</label>
              <input
                type="text"
                value={form.currentAddressLine3}
                onChange={(e) =>
                  setField("currentAddressLine3", e.target.value)
                }
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Current State *</label>
                <input
                  type="text"
                  value={form.currentState}
                  onChange={(e) => setField("currentState", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Current District *</label>
                <input
                  type="text"
                  value={form.currentDistrict}
                  onChange={(e) => setField("currentDistrict", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Current City *</label>
                <input
                  type="text"
                  value={form.currentCity}
                  onChange={(e) => setField("currentCity", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Current PIN Code</label>
                <input
                  type="text"
                  value={form.currentPincode}
                  onChange={(e) => setField("currentPincode", e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Permanent Address */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Permanent Address
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-700">
                <input
                  type="checkbox"
                  checked={form.sameAsCurrentAddress}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setForm((prev) => ({
                      ...prev,
                      sameAsCurrentAddress: checked,
                      ...(checked
                        ? {
                            permanentAddressLine1: prev.currentAddressLine1,
                            permanentAddressLine2: prev.currentAddressLine2,
                            permanentAddressLine3: prev.currentAddressLine3,
                            permanentState: prev.currentState,
                            permanentDistrict: prev.currentDistrict,
                            permanentCity: prev.currentCity,
                            permanentPincode: prev.currentPincode,
                          }
                        : {}),
                    }));
                  }}
                />
                Same As Current Address
              </label>
            </div>
            <div>
              <label className={labelCls}>Permanent Address Line 1 *</label>
              <input
                type="text"
                disabled={form.sameAsCurrentAddress}
                value={
                  form.sameAsCurrentAddress
                    ? form.currentAddressLine1
                    : form.permanentAddressLine1
                }
                onChange={(e) =>
                  setField("permanentAddressLine1", e.target.value)
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Permanent Address Line 2 *</label>
              <input
                type="text"
                disabled={form.sameAsCurrentAddress}
                value={
                  form.sameAsCurrentAddress
                    ? form.currentAddressLine2
                    : form.permanentAddressLine2
                }
                onChange={(e) =>
                  setField("permanentAddressLine2", e.target.value)
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Permanent Address Line 3</label>
              <input
                type="text"
                disabled={form.sameAsCurrentAddress}
                value={
                  form.sameAsCurrentAddress
                    ? form.currentAddressLine3
                    : form.permanentAddressLine3
                }
                onChange={(e) =>
                  setField("permanentAddressLine3", e.target.value)
                }
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Permanent State</label>
                <input
                  type="text"
                  disabled={form.sameAsCurrentAddress}
                  value={
                    form.sameAsCurrentAddress
                      ? form.currentState
                      : form.permanentState
                  }
                  onChange={(e) => setField("permanentState", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Permanent District</label>
                <input
                  type="text"
                  disabled={form.sameAsCurrentAddress}
                  value={
                    form.sameAsCurrentAddress
                      ? form.currentDistrict
                      : form.permanentDistrict
                  }
                  onChange={(e) =>
                    setField("permanentDistrict", e.target.value)
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Permanent City</label>
                <input
                  type="text"
                  disabled={form.sameAsCurrentAddress}
                  value={
                    form.sameAsCurrentAddress
                      ? form.currentCity
                      : form.permanentCity
                  }
                  onChange={(e) => setField("permanentCity", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Permanent PIN Code</label>
                <input
                  type="text"
                  disabled={form.sameAsCurrentAddress}
                  value={
                    form.sameAsCurrentAddress
                      ? form.currentPincode
                      : form.permanentPincode
                  }
                  onChange={(e) => setField("permanentPincode", e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <div className="flex items-center">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={form.isPh}
                onChange={(e) => setField("isPh", e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              Physical Handicap (Is PH)
            </label>
          </div>
          {form.isPh && (
            <div>
              <label className={labelCls}>PH Details / Percentage</label>
              <input
                type="text"
                value={form.phDetails}
                onChange={(e) => setField("phDetails", e.target.value)}
                placeholder="Type & disability percentage"
                className={inputCls}
              />
            </div>
          )}
        </div>
      </SectionCard>

      {/* 5. Miscellaneous / KYC / Bank */}
      <SectionCard
        id="sec-misc"
        title="5. Miscellaneous, KYC & Bank Details"
        subtitle="PAN, EPIC, Aadhar, Bank Account, IFSC, Vehicle No & Remarks"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={labelCls}>PAN No. *</label>
            <input
              type="text"
              value={form.panNo}
              onChange={(e) => setField("panNo", e.target.value.toUpperCase())}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>EPIC No. (Voter ID) *</label>
            <input
              type="text"
              value={form.epicNo}
              onChange={(e) => setField("epicNo", e.target.value.toUpperCase())}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Aadhar Card No. *</label>
            <input
              type="text"
              value={form.aadharNo}
              onChange={(e) => setField("aadharNo", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Bank AC No. *</label>
            <input
              type="text"
              value={form.bankAcNo}
              onChange={(e) => setField("bankAcNo", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>IFSC Code *</label>
            <input
              type="text"
              value={form.ifscCode}
              onChange={(e) =>
                setField("ifscCode", e.target.value.toUpperCase())
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Bank Name *</label>
            <input
              type="text"
              value={form.bankName}
              onChange={(e) => setField("bankName", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Bank Branch Name *</label>
            <input
              type="text"
              value={form.bankBranchName}
              onChange={(e) => setField("bankBranchName", e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Vehicle No</label>
            <input
              type="text"
              value={form.vehicleNo}
              onChange={(e) =>
                setField("vehicleNo", e.target.value.toUpperCase())
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className={labelCls}>Remarks</label>
            <textarea
              rows={2}
              value={form.remarks}
              onChange={(e) => setField("remarks", e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      </SectionCard>

      {/* 6. Initial Institute Entries & Exits (only in Create mode; full manager + certificate uploads are on Tutor Detail page) */}
      {mode === "create" && (
        <SectionCard
          id="sec-exp"
          title="6. Multiple Entries & Exits (Previous & Current Institutes)"
          subtitle="Optional: Add initial institute tenures now. You can add more stints and upload each Experience & Relieving Certificate right after saving."
        >
          <div className="space-y-4">
            {experiences.map((exp, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                    <Building2 className="h-4 w-4 text-indigo-600" />
                    Institute Entry #{idx + 1}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setExperiences((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Institute / Hospital Name *</label>
                    <input
                      type="text"
                      value={exp.instituteName}
                      onChange={(e) =>
                        updateExperience(idx, { instituteName: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Institute Type</label>
                    <select
                      value={exp.instituteType}
                      onChange={(e) =>
                        updateExperience(idx, { instituteType: e.target.value })
                      }
                      className={inputCls}
                    >
                      {INSTITUTE_TYPES.map((it) => (
                        <option key={it} value={it}>
                          {it}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Designation</label>
                    <input
                      type="text"
                      list="designations-list"
                      value={exp.designation}
                      onChange={(e) =>
                        updateExperience(idx, { designation: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Entry (Joining) Date *</label>
                    <input
                      type="date"
                      value={exp.entryDate}
                      onChange={(e) =>
                        updateExperience(idx, { entryDate: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Exit (Relieving) Date</label>
                    <input
                      type="date"
                      disabled={exp.isCurrent}
                      value={exp.isCurrent ? "" : exp.exitDate}
                      onChange={(e) =>
                        updateExperience(idx, { exitDate: e.target.value })
                      }
                      className={inputCls}
                    />
                    <label className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      <input
                        type="checkbox"
                        checked={exp.isCurrent}
                        onChange={(e) =>
                          updateExperience(idx, {
                            isCurrent: e.target.checked,
                            exitDate: e.target.checked ? "" : exp.exitDate,
                          })
                        }
                      />
                      Currently Working Here
                    </label>
                  </div>
                  <div>
                    <label className={labelCls}>Experience Cert No.</label>
                    <input
                      type="text"
                      value={exp.experienceCertNumber}
                      onChange={(e) =>
                        updateExperience(idx, {
                          experienceCertNumber: e.target.value,
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Relieving Cert No.</label>
                    <input
                      type="text"
                      value={exp.relievingCertNumber}
                      onChange={(e) =>
                        updateExperience(idx, {
                          relievingCertNumber: e.target.value,
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Reason for Exit</label>
                    <input
                      type="text"
                      list="exit-reasons-list"
                      value={exp.reasonForExit}
                      onChange={(e) =>
                        updateExperience(idx, { reasonForExit: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => setExperiences((prev) => [...prev, { ...EMPTY_EXP }])}
              className="inline-flex items-center gap-2 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/60 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              <Plus className="h-4 w-4" />
              Add Institute Entry / Exit
            </button>
          </div>
        </SectionCard>
      )}

      <div className="flex justify-end gap-3 pb-10">
        <Link
          href={mode === "edit" && initialTutor ? `/tutors/${initialTutor.id}` : "/"}
          className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving
            ? "Saving..."
            : mode === "create"
              ? "Save & Open Document Vault"
              : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
