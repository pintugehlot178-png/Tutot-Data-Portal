"use client";

import { FormEvent, useState } from "react";
import {
  Plus,
  Building2,
  Calendar,
  FileBadge,
  Upload,
  Trash2,
  Edit3,
  Download,
  ExternalLink,
  X,
  Check,
  Copy,
} from "lucide-react";
import type { TutorExperience } from "@/db/schema";
import type { SafeDocumentDto } from "@/lib/tutor-payload";
import {
  calculateDuration,
  calculateTotalExperience,
  toDdMmYyyy,
} from "@/lib/dates";
import {
  DESIGNATIONS,
  EXPERIENCE_DOCUMENT_TYPES,
  EXIT_REASONS,
  INSTITUTE_TYPES,
  getDocTypeLabel,
} from "@/lib/portal-options";

interface ExperienceFormState {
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

const INITIAL_FORM: ExperienceFormState = {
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

function toFormState(exp: TutorExperience): ExperienceFormState {
  return {
    instituteName: exp.instituteName,
    instituteType: exp.instituteType ?? "Nursing College",
    universityOrCouncil: exp.universityOrCouncil ?? "",
    designation: exp.designation ?? "",
    employmentType: exp.employmentType ?? "Full-Time",
    departmentOrSubject: exp.departmentOrSubject ?? "",
    entryDate: exp.entryDate,
    exitDate: exp.exitDate ?? "",
    isCurrent: exp.isCurrent,
    reasonForExit: exp.reasonForExit ?? "",
    experienceCertNumber: exp.experienceCertNumber ?? "",
    experienceCertIssueDate: exp.experienceCertIssueDate ?? "",
    relievingCertNumber: exp.relievingCertNumber ?? "",
    relievingCertIssueDate: exp.relievingCertIssueDate ?? "",
    remarks: exp.remarks ?? "",
  };
}

const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";
const labelCls = "mb-1 block text-xs font-semibold text-slate-700";

function InstituteCertUploader({
  tutorId,
  experienceId,
  onUploaded,
}: {
  tutorId: number;
  experienceId: number;
  onUploaded: () => void;
}) {
  const [docType, setDocType] = useState("experience_certificate");
  const [label, setLabel] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Choose a certificate file first");
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("tutorId", String(tutorId));
      fd.append("experienceId", String(experienceId));
      fd.append("docType", docType);
      if (label.trim()) fd.append("label", label.trim());
      fd.append("file", file);

      const res = await fetch("/api/documents", { method: "POST", body: fd });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Upload failed");
        return;
      }
      setFile(null);
      setLabel("");
      onUploaded();
    } catch {
      setError("Network error during upload");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="no-print mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3"
    >
      <div className="mb-2 text-xs font-semibold text-slate-700">
        Attach Experience / Relieving Certificate to this Entry
      </div>
      {error && (
        <div className="mb-2 text-xs font-medium text-rose-600">{error}</div>
      )}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
        <select
          value={docType}
          onChange={(e) => setDocType(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
        >
          {EXPERIENCE_DOCUMENT_TYPES.map((dt) => (
            <option key={dt.key} value={dt.key}>
              {dt.label}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Optional note (e.g. Signed Copy)"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
        />
        <input
          type="file"
          accept="image/*,.pdf,.doc,.docx"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs file:mr-2 file:rounded file:border-0 file:bg-indigo-600 file:px-2 file:py-0.5 file:text-[11px] file:font-semibold file:text-white"
        />
        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <Upload className="h-3.5 w-3.5" />
          {uploading ? "Uploading..." : "Upload Cert"}
        </button>
      </div>
    </form>
  );
}

export function ExperienceManager({
  tutorId,
  experiences,
  documents,
  onChanged,
}: {
  tutorId: number;
  experiences: TutorExperience[];
  documents: SafeDocumentDto[];
  onChanged: () => void;
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ExperienceFormState>(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const totalExp = calculateTotalExperience(experiences);

  function startAdd() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setError(null);
    setShowAddForm(true);
  }

  function startEdit(exp: TutorExperience) {
    setShowAddForm(false);
    setEditingId(exp.id);
    setForm(toFormState(exp));
    setError(null);
  }

  function cancelForm() {
    setShowAddForm(false);
    setEditingId(null);
    setError(null);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!form.instituteName.trim() || !form.entryDate) {
      setError("Institute Name and Entry (Joining) Date are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const url = editingId
        ? `/api/experiences/${editingId}`
        : `/api/tutors/${tutorId}/experiences`;
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to save experience entry");
        return;
      }
      cancelForm();
      onChanged();
    } catch {
      setError("Network error while saving experience");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteExp(expId: number, instituteName: string) {
    if (
      !window.confirm(
        `Delete experience entry at "${instituteName}" and its attached certificates?`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/experiences/${expId}`, { method: "DELETE" });
    if (res.ok) {
      onChanged();
    } else {
      alert("Failed to delete experience entry");
    }
  }

  async function handleDeleteDoc(docId: number, fileName: string) {
    if (!window.confirm(`Delete certificate "${fileName}"?`)) return;
    const res = await fetch(`/api/documents/${docId}`, { method: "DELETE" });
    if (res.ok) onChanged();
  }

  async function copyText(key: string, text: string) {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1400);
  }

  const formElement = (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-indigo-200 bg-indigo-50/30 p-5 shadow-xs"
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">
          {editingId
            ? "Edit Institute Entry / Exit"
            : "Add New Institute Entry / Exit"}
        </h3>
        <button
          type="button"
          onClick={cancelForm}
          className="rounded-lg p-1 text-slate-500 hover:bg-slate-200/70"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {error && (
        <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2">
          <label className={labelCls}>Institute / Hospital / College Name *</label>
          <input
            type="text"
            required
            value={form.instituteName}
            onChange={(e) =>
              setForm((p) => ({ ...p, instituteName: e.target.value }))
            }
            placeholder="e.g. J & D Institute of Nursing / Civil Hospital"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Institute Type</label>
          <select
            value={form.instituteType}
            onChange={(e) =>
              setForm((p) => ({ ...p, instituteType: e.target.value }))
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
          <label className={labelCls}>University / Council</label>
          <input
            type="text"
            value={form.universityOrCouncil}
            onChange={(e) =>
              setForm((p) => ({ ...p, universityOrCouncil: e.target.value }))
            }
            placeholder="e.g. VNSGU / GNC / GTU"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Designation</label>
          <input
            type="text"
            list="exp-designations-list"
            value={form.designation}
            onChange={(e) =>
              setForm((p) => ({ ...p, designation: e.target.value }))
            }
            placeholder="e.g. Nursing Tutor / Assistant Professor"
            className={inputCls}
          />
          <datalist id="exp-designations-list">
            {DESIGNATIONS.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
        </div>
        <div>
          <label className={labelCls}>Employment Type</label>
          <select
            value={form.employmentType}
            onChange={(e) =>
              setForm((p) => ({ ...p, employmentType: e.target.value }))
            }
            className={inputCls}
          >
            <option value="Full-Time">Full-Time</option>
            <option value="Part-Time">Part-Time</option>
            <option value="Contractual">Contractual</option>
            <option value="Visiting">Visiting</option>
          </select>
        </div>

        <div>
          <label className={labelCls}>Department / Subject</label>
          <input
            type="text"
            value={form.departmentOrSubject}
            onChange={(e) =>
              setForm((p) => ({ ...p, departmentOrSubject: e.target.value }))
            }
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Entry (Joining) Date *</label>
          <input
            type="date"
            required
            value={form.entryDate}
            onChange={(e) =>
              setForm((p) => ({ ...p, entryDate: e.target.value }))
            }
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Exit (Relieving) Date</label>
          <input
            type="date"
            disabled={form.isCurrent}
            value={form.isCurrent ? "" : form.exitDate}
            onChange={(e) =>
              setForm((p) => ({ ...p, exitDate: e.target.value }))
            }
            className={inputCls}
          />
          <label className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.isCurrent}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  isCurrent: e.target.checked,
                  exitDate: e.target.checked ? "" : p.exitDate,
                }))
              }
            />
            Currently Working Here
          </label>
        </div>

        <div>
          <label className={labelCls}>Reason for Exit</label>
          <input
            type="text"
            list="exp-exit-reasons"
            value={form.reasonForExit}
            onChange={(e) =>
              setForm((p) => ({ ...p, reasonForExit: e.target.value }))
            }
            className={inputCls}
          />
          <datalist id="exp-exit-reasons">
            {EXIT_REASONS.map((r) => (
              <option key={r} value={r} />
            ))}
          </datalist>
        </div>
        <div>
          <label className={labelCls}>Experience Certificate No.</label>
          <input
            type="text"
            value={form.experienceCertNumber}
            onChange={(e) =>
              setForm((p) => ({ ...p, experienceCertNumber: e.target.value }))
            }
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Experience Cert Issue Date</label>
          <input
            type="date"
            value={form.experienceCertIssueDate}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                experienceCertIssueDate: e.target.value,
              }))
            }
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Relieving Certificate No.</label>
          <input
            type="text"
            value={form.relievingCertNumber}
            onChange={(e) =>
              setForm((p) => ({ ...p, relievingCertNumber: e.target.value }))
            }
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Relieving Cert Issue Date</label>
          <input
            type="date"
            value={form.relievingCertIssueDate}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                relievingCertIssueDate: e.target.value,
              }))
            }
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Remarks</label>
          <input
            type="text"
            value={form.remarks}
            onChange={(e) => setForm((p) => ({ ...p, remarks: e.target.value }))}
            className={inputCls}
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={cancelForm}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving
            ? "Saving..."
            : editingId
              ? "Update Entry"
              : "Save Entry / Exit"}
        </button>
      </div>
    </form>
  );

  return (
    <div className="space-y-5">
      {/* Experience Summary Header */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Multi-Institute Entries & Exits ({experiences.length})
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            Net Total Experience:{" "}
            <span className="font-bold text-indigo-700">{totalExp.label}</span>{" "}
            ({totalExp.totalDays} days across {experiences.length} stint
            {experiences.length === 1 ? "" : "s"})
          </p>
        </div>
        <button
          type="button"
          onClick={startAdd}
          className="no-print inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Institute Entry / Exit
        </button>
      </div>

      {(showAddForm || editingId !== null) && formElement}

      {experiences.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No institute entries/exits recorded yet. Click{" "}
          <strong>Add Institute Entry / Exit</strong> to log previous or current
          colleges/hospitals and attach experience & relieving certificates.
        </div>
      ) : (
        <div className="space-y-4">
          {experiences.map((exp, idx) => {
            const dur = calculateDuration(
              exp.entryDate,
              exp.exitDate,
              exp.isCurrent
            );
            const attached = documents.filter((d) => d.experienceId === exp.id);

            return (
              <div
                key={exp.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                        {idx + 1}
                      </span>
                      <Building2 className="h-4 w-4 text-slate-500" />
                      <h4 className="text-base font-bold text-slate-900">
                        {exp.instituteName}
                      </h4>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          exp.isCurrent
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {exp.isCurrent ? "Currently Working" : "Relieved / Exited"}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span>
                        <strong>Designation:</strong> {exp.designation || "—"}
                      </span>
                      <span>
                        <strong>Type:</strong> {exp.instituteType} (
                        {exp.employmentType})
                      </span>
                      {exp.universityOrCouncil && (
                        <span>
                          <strong>Univ/Council:</strong>{" "}
                          {exp.universityOrCouncil}
                        </span>
                      )}
                      {exp.departmentOrSubject && (
                        <span>
                          <strong>Dept/Subject:</strong>{" "}
                          {exp.departmentOrSubject}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="no-print flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          `exp-${exp.id}`,
                          `${exp.instituteName} | ${exp.designation} | ${toDdMmYyyy(
                            exp.entryDate
                          )} to ${
                            exp.isCurrent
                              ? "Present"
                              : toDdMmYyyy(exp.exitDate)
                          } (${dur.label})`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      {copiedId === `exp-${exp.id}` ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      Copy Summary
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(exp)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                      title="Edit Entry"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteExp(exp.id, exp.instituteName)}
                      className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                      title="Delete Entry"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Dates & Certificate Numbers */}
                <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      ENTRY & EXIT DATES
                    </div>
                    <div className="mt-1 font-mono text-sm font-semibold text-slate-900">
                      {toDdMmYyyy(exp.entryDate)} →{" "}
                      {exp.isCurrent
                        ? "Present"
                        : toDdMmYyyy(exp.exitDate) || "—"}
                    </div>
                    <div className="mt-0.5 font-medium text-indigo-700">
                      Duration: {dur.label}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-500">
                      <FileBadge className="h-3.5 w-3.5" />
                      EXPERIENCE CERT
                    </div>
                    <div className="mt-1 font-mono text-sm font-semibold text-slate-900">
                      {exp.experienceCertNumber || "—"}
                    </div>
                    <div className="mt-0.5 text-slate-500">
                      Issue:{" "}
                      {toDdMmYyyy(exp.experienceCertIssueDate) || "Not set"}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-500">
                      <FileBadge className="h-3.5 w-3.5" />
                      RELIEVING CERT
                    </div>
                    <div className="mt-1 font-mono text-sm font-semibold text-slate-900">
                      {exp.relievingCertNumber || "—"}
                    </div>
                    <div className="mt-0.5 text-slate-500">
                      Issue:{" "}
                      {toDdMmYyyy(exp.relievingCertIssueDate) || "Not set"}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="font-semibold text-slate-500">
                      EXIT REASON & REMARKS
                    </div>
                    <div className="mt-1 font-medium text-slate-900">
                      {exp.reasonForExit || "—"}
                    </div>
                    {exp.remarks && (
                      <div className="mt-0.5 text-slate-500">{exp.remarks}</div>
                    )}
                  </div>
                </div>

                {/* Attached Certificates for this Institute */}
                <div className="mt-4">
                  <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Attached Certificates for {exp.instituteName} (
                    {attached.length})
                  </div>
                  {attached.length > 0 && (
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {attached.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                        >
                          <div className="min-w-0">
                            <span className="inline-block rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                              {doc.label || getDocTypeLabel(doc.docType)}
                            </span>
                            <div
                              className="mt-0.5 truncate text-xs font-medium text-slate-800"
                              title={doc.fileName}
                            >
                              {doc.fileName}
                            </div>
                          </div>
                          <div className="no-print flex shrink-0 items-center gap-1">
                            <a
                              href={doc.downloadUrl}
                              target="_blank"
                              rel="noreferrer"
                              title="View"
                              className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                            <a
                              href={`${doc.downloadUrl}?download=1`}
                              title="Download"
                              className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteDoc(doc.id, doc.fileName)
                              }
                              title="Delete"
                              className="rounded border border-slate-200 bg-white p-1 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <InstituteCertUploader
                    tutorId={tutorId}
                    experienceId={exp.id}
                    onUploaded={onChanged}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
