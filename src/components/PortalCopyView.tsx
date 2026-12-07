"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { TutorWithRelations } from "@/lib/types";
import { toDdMmYyyy } from "@/lib/dates";

function CopyField({
  label,
  value,
  mono = false,
}: {
  label: string;
  value?: string | boolean | null;
  mono?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const display =
    typeof value === "boolean"
      ? value
        ? "Yes"
        : "No"
      : value && value.trim() !== ""
        ? value
        : "";

  async function handleCopy() {
    if (!display) return;
    await navigator.clipboard.writeText(display);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2">
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </div>
        <div
          className={`mt-0.5 truncate text-sm font-medium ${
            display ? "text-slate-900" : "text-slate-400"
          } ${mono ? "font-mono" : ""}`}
          title={display || "Not filled"}
        >
          {display || "—"}
        </div>
      </div>
      {display && (
        <button
          type="button"
          onClick={handleCopy}
          title={`Copy ${label}`}
          className="no-print shrink-0 rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-600" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </button>
      )}
    </div>
  );
}

function CopySection({
  title,
  badge,
  children,
}: {
  title: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-3.5 flex items-center justify-between border-b border-slate-100 pb-2.5">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        {badge && (
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
            {badge}
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </div>
    </div>
  );
}

export function PortalCopyView({ tutor }: { tutor: TutorWithRelations }) {
  const fullUpperName = [tutor.firstName, tutor.middleName, tutor.lastName]
    .filter(Boolean)
    .join(" ")
    .toUpperCase();

  return (
    <div className="space-y-5">
      {/* COGENT Quick Copy Card */}
      <CopySection
        title="COGENT Portal — Staff Basic Detail (affiliation.gujgov.edu.in)"
        badge="COGENT"
      >
        <CopyField label="Salutation *" value={tutor.title} />
        <CopyField label="First Name *" value={tutor.firstName} />
        <CopyField label="Middle Name" value={tutor.middleName} />
        <CopyField label="Last Name *" value={tutor.lastName} />
        <CopyField label="Full Name (UPPERCASE)" value={fullUpperName} />
        <CopyField label="Designation *" value={tutor.presentDesignation} />
        <CopyField
          label="Email Address *"
          value={tutor.email || tutor.personalEmail}
        />
        <CopyField
          label="Phone No *"
          value={tutor.mobileNo || tutor.phoneNo}
          mono
        />
      </CopySection>

      {/* GNC Quick Copy Card */}
      <CopySection
        title="GNC / Nursing Council & Qualification Summary"
        badge="GNC"
      >
        <CopyField
          label="Highest Qualification"
          value={tutor.highestQualification}
        />
        <CopyField label="Specialization" value={tutor.specialization} />
        <CopyField
          label="GNC Registration No"
          value={tutor.gncRegistrationNo}
          mono
        />
        <CopyField
          label="GNC Reg Date"
          value={toDdMmYyyy(tutor.gncRegistrationDate)}
          mono
        />
        <CopyField
          label="GNC Renewal Date"
          value={toDdMmYyyy(tutor.gncRenewalDate)}
          mono
        />
        <CopyField
          label="INC / Univ Teacher Code"
          value={tutor.incTeacherCode}
          mono
        />
        <CopyField
          label="Total Net Experience"
          value={`${tutor.totalExperienceLabel} (${tutor.experiences.length} institutes)`}
        />
      </CopySection>

      {/* VNSGU HRMS Sections */}
      <CopySection title="VNSGU HRMS — College & Personal Details" badge="VNSGU">
        <div className="sm:col-span-2 lg:col-span-3">
          <CopyField label="College *" value={tutor.collegeName} />
        </div>
        <CopyField label="Title *" value={tutor.title} />
        <CopyField label="Gender" value={tutor.gender} />
        <CopyField label="First Name *" value={tutor.firstName} />
        <CopyField label="Middle Name" value={tutor.middleName} />
        <CopyField label="Last Name *" value={tutor.lastName} />
        <CopyField label="Category *" value={tutor.category} />
        <CopyField label="Blood Group *" value={tutor.bloodGroup} />
        <CopyField label="DOB * (dd/mm/yyyy)" value={toDdMmYyyy(tutor.dob)} mono />
        <CopyField label="Father's Name *" value={tutor.fatherName} />
        <CopyField label="Mother's Name *" value={tutor.motherName} />
        <CopyField label="Marital Status *" value={tutor.maritalStatus} />
        <CopyField label="Spouse Name" value={tutor.spouseName} />
        <CopyField label="Religion *" value={tutor.religion} />
      </CopySection>

      <CopySection
        title="VNSGU HRMS — Employment, Joining & Retirement/Exit"
        badge="VNSGU"
      >
        <CopyField label="Service Book Number" value={tutor.serviceBookNumber} mono />
        <CopyField
          label="Application Form Number"
          value={tutor.applicationFormNumber}
          mono
        />
        <CopyField label="Employee Code *" value={tutor.employeeCode} mono />
        <CopyField label="Job Type *" value={tutor.jobType} />
        <CopyField label="Employee Category *" value={tutor.employeeCategory} />
        <CopyField label="Government / GIA / SFI *" value={tutor.govtGiaSfi} />
        <CopyField label="Present Designation *" value={tutor.presentDesignation} />
        <CopyField label="Class *" value={tutor.employeeClass} />
        <CopyField
          label="Present Desig. Joining Date *"
          value={toDdMmYyyy(tutor.presentDesignationJoiningDate)}
          mono
        />
        <CopyField label="Appointed Under *" value={tutor.appointedUnder} />
        <CopyField label="Reporting Officer" value={tutor.reportingOfficer} />
        <CopyField
          label="Appointed Under Category"
          value={tutor.appointedUnderCategory}
        />
        <CopyField label="Reason for Exit" value={tutor.reasonForExit} />
        <CopyField label="Is Active" value={tutor.isActive} />
        <CopyField label="Joining Date *" value={toDdMmYyyy(tutor.joiningDate)} mono />
        <CopyField
          label="Probation Period (In Year) *"
          value={tutor.probationPeriodYears}
        />
        <CopyField label="Joining Designation *" value={tutor.joiningDesignation} />
        <CopyField
          label="Probation End Date *"
          value={toDdMmYyyy(tutor.probationEndDate)}
          mono
        />
        <CopyField
          label="Confirmation Date"
          value={toDdMmYyyy(tutor.confirmationDate)}
          mono
        />
        <CopyField
          label="Superannuation Age *"
          value={tutor.superannuationAge}
        />
        <CopyField
          label="Retirement Date"
          value={toDdMmYyyy(tutor.retirementDate)}
          mono
        />
        <CopyField
          label="Last Working Day"
          value={toDdMmYyyy(tutor.lastWorkingDay)}
          mono
        />
        <CopyField
          label="Term Retirement"
          value={toDdMmYyyy(tutor.termRetirementDate)}
          mono
        />
      </CopySection>

      <CopySection
        title="VNSGU HRMS — Contact, Subject & Approval Details"
        badge="VNSGU"
      >
        <CopyField label="Phone No" value={tutor.phoneNo} mono />
        <CopyField label="Mobile No *" value={tutor.mobileNo} mono />
        <CopyField label="Office No" value={tutor.officeNo} mono />
        <CopyField label="Personal Email ID *" value={tutor.personalEmail} />
        <CopyField label="Email ID *" value={tutor.email} />
        <CopyField label="User Name *" value={tutor.userName} mono />
        <CopyField label="Faculty *" value={tutor.faculty} />
        <CopyField
          label="Subject of Appointment *"
          value={tutor.subjectOfAppointment}
        />
        <CopyField
          label="Alloted Weekly Work Load *"
          value={tutor.allotedWeeklyWorkLoad}
        />
        <CopyField
          label="Government Approval No *"
          value={tutor.governmentApprovalNo}
          mono
        />
        <CopyField
          label="Government Approval Date *"
          value={toDdMmYyyy(tutor.governmentApprovalDate)}
          mono
        />
        <CopyField
          label="University Approval No *"
          value={tutor.universityApprovalNo}
          mono
        />
        <CopyField
          label="University Approval Date *"
          value={toDdMmYyyy(tutor.universityApprovalDate)}
          mono
        />
      </CopySection>

      <CopySection
        title="VNSGU HRMS — Emergency (ICE), Address & PH"
        badge="VNSGU"
      >
        <CopyField label="ICE Name *" value={tutor.iceName} />
        <CopyField label="ICE Number *" value={tutor.iceNumber} mono />
        <CopyField label="ICE Relation *" value={tutor.iceRelation} />
        <CopyField label="ICE Name 1" value={tutor.iceName1} />
        <CopyField label="ICE Number 1" value={tutor.iceNumber1} mono />
        <CopyField label="ICE Relation 1" value={tutor.iceRelation1} />
        <CopyField
          label="Current Address Line 1 *"
          value={tutor.currentAddressLine1}
        />
        <CopyField
          label="Current Address Line 2 *"
          value={tutor.currentAddressLine2}
        />
        <CopyField
          label="Current Address Line 3"
          value={tutor.currentAddressLine3}
        />
        <CopyField label="Current State *" value={tutor.currentState} />
        <CopyField label="Current District *" value={tutor.currentDistrict} />
        <CopyField label="Current City *" value={tutor.currentCity} />
        <CopyField label="Current PIN Code" value={tutor.currentPincode} mono />
        <CopyField
          label="Permanent Address Line 1 *"
          value={tutor.permanentAddressLine1}
        />
        <CopyField
          label="Permanent Address Line 2 *"
          value={tutor.permanentAddressLine2}
        />
        <CopyField
          label="Permanent Address Line 3"
          value={tutor.permanentAddressLine3}
        />
        <CopyField label="Permanent State" value={tutor.permanentState} />
        <CopyField label="Permanent District" value={tutor.permanentDistrict} />
        <CopyField label="Permanent City" value={tutor.permanentCity} />
        <CopyField
          label="Permanent PIN Code"
          value={tutor.permanentPincode}
          mono
        />
        <CopyField label="Is PH" value={tutor.isPh} />
        <CopyField label="PH Details" value={tutor.phDetails} />
      </CopySection>

      <CopySection title="VNSGU HRMS — Miscellaneous, KYC & Bank" badge="VNSGU">
        <CopyField label="PAN No. *" value={tutor.panNo} mono />
        <CopyField label="EPIC No. *" value={tutor.epicNo} mono />
        <CopyField label="Aadhar Card No. *" value={tutor.aadharNo} mono />
        <CopyField label="Bank AC No. *" value={tutor.bankAcNo} mono />
        <CopyField label="IFSC Code *" value={tutor.ifscCode} mono />
        <CopyField label="Bank Name *" value={tutor.bankName} />
        <CopyField label="Bank Branch Name *" value={tutor.bankBranchName} />
        <CopyField label="Vehicle No" value={tutor.vehicleNo} mono />
        <div className="sm:col-span-2 lg:col-span-3">
          <CopyField label="Remarks" value={tutor.remarks} />
        </div>
      </CopySection>
    </div>
  );
}
