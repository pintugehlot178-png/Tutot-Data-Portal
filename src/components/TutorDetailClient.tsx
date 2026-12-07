"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  ClipboardCopy,
  Edit3,
  FileSpreadsheet,
  FolderOpen,
  Printer,
  Trash2,
} from "lucide-react";
import type { TutorWithRelations } from "@/lib/types";
import { PortalCopyView } from "./PortalCopyView";
import { ExperienceManager } from "./ExperienceManager";
import { DocumentVault } from "./DocumentVault";

type ActiveTab = "copy" | "experience" | "documents";

export function TutorDetailClient() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [tutor, setTutor] = useState<TutorWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("copy");
  const [deleting, setDeleting] = useState(false);

  const loadTutor = useCallback(async () => {
    try {
      const res = await fetch(`/api/tutors/${params.id}`);
      const data = (await res.json()) as {
        tutor?: TutorWithRelations;
        error?: string;
      };
      if (!res.ok || !data.tutor) {
        setError(data.error ?? "Tutor not found");
      } else {
        setTutor(data.tutor);
      }
    } catch {
      setError("Failed to fetch tutor profile");
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (!params.id) return;
    const timer = setTimeout(() => {
      void loadTutor();
    }, 0);
    return () => clearTimeout(timer);
  }, [params.id, loadTutor]);

  async function handleDeleteTutor() {
    if (!tutor) return;
    const fullName = `${tutor.title} ${tutor.firstName} ${tutor.lastName}`;
    if (
      !window.confirm(
        `Delete "${fullName}" and all experiences & uploaded certificates?`
      )
    ) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch(`/api/tutors/${tutor.id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/");
        router.refresh();
      } else {
        alert("Failed to delete tutor");
      }
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
        Loading tutor record...
      </div>
    );
  }

  if (error || !tutor) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error ?? "Tutor not found"}
      </div>
    );
  }

  const fullName = [
    tutor.title,
    tutor.firstName,
    tutor.middleName,
    tutor.lastName,
  ]
    .filter(Boolean)
    .join(" ");
  const photoDoc = tutor.documents.find((d) => d.docType === "employee_photo");
  const initials = `${tutor.firstName?.[0] ?? ""}${
    tutor.lastName?.[0] ?? ""
  }`.toUpperCase();

  return (
    <div className="space-y-6">
      {/* Top Profile Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <Link
              href="/"
              className="no-print mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>

            {photoDoc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoDoc.downloadUrl}
                alt={fullName}
                className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-lg font-bold text-indigo-700">
                {initials || "TU"}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">{fullName}</h1>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    tutor.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {tutor.isActive ? "Active" : "Exited"}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                <span>
                  <strong>Designation:</strong>{" "}
                  {tutor.presentDesignation || "—"}
                </span>
                {tutor.employeeCode && (
                  <span>
                    <strong>Emp Code:</strong>{" "}
                    <span className="font-mono">{tutor.employeeCode}</span>
                  </span>
                )}
                {tutor.gncRegistrationNo && (
                  <span>
                    <strong>GNC Reg:</strong>{" "}
                    <span className="font-mono">{tutor.gncRegistrationNo}</span>
                  </span>
                )}
                <span>
                  <strong>Total Experience:</strong>{" "}
                  <span className="font-semibold text-indigo-700">
                    {tutor.totalExperienceLabel}
                  </span>{" "}
                  ({tutor.experiences.length} institute
                  {tutor.experiences.length === 1 ? "" : "s"})
                </span>
              </div>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <Link
              href={`/tutors/${tutor.id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Profile
            </Link>
            <a
              href={`/api/export?format=xlsx&tutorId=${tutor.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Export Excel
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleDeleteTutor}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="no-print mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setActiveTab("copy")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === "copy"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <ClipboardCopy className="h-4 w-4" />
            Portal Quick-Copy (VNSGU / COGENT / GNC)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("experience")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === "experience"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Briefcase className="h-4 w-4" />
            Entries & Exits + Experience/Relieving Certs (
            {tutor.experiences.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("documents")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === "documents"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            Master Documents Vault (
            {tutor.documents.filter((d) => d.experienceId === null).length})
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "copy" && <PortalCopyView tutor={tutor} />}
      {activeTab === "experience" && (
        <ExperienceManager
          tutorId={tutor.id}
          experiences={tutor.experiences}
          documents={tutor.documents}
          onChanged={loadTutor}
        />
      )}
      {activeTab === "documents" && (
        <DocumentVault
          tutorId={tutor.id}
          documents={tutor.documents}
          onChanged={loadTutor}
        />
      )}
    </div>
  );
}
