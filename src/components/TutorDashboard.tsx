"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  Briefcase,
  FileCheck2,
  Copy,
  Check,
  Edit3,
  Trash2,
  Eye,
  Database,
  AlertTriangle,
  FileSpreadsheet,
  Building2,
  SlidersHorizontal,
} from "lucide-react";
import type { TutorWithRelations } from "@/lib/types";
import { toDdMmYyyy } from "@/lib/dates";
import { FacultyAnalytics } from "./FacultyAnalytics";

interface HealthStatus {
  ok: boolean;
  databaseConfigured: boolean;
  databaseConnected: boolean;
  storageMode: "vercel_blob" | "neon_db";
  error: string | null;
}

export function TutorDashboard() {
  const [tutors, setTutors] = useState<TutorWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthStatus | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "exited">(
    "all"
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const healthRes = await fetch("/api/health");
      const healthData = (await healthRes.json()) as HealthStatus;
      setHealth(healthData);

      if (!healthData.databaseConfigured) {
        setTutors([]);
        setLoading(false);
        return;
      }

      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await fetch(`/api/tutors?${params.toString()}`);
      const data = (await res.json()) as {
        tutors?: TutorWithRelations[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Failed to fetch tutors");
      } else {
        setTutors(data.tutors ?? []);
      }
    } catch {
      setError("Failed to connect to portal API");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadData]);

  async function handleCopy(key: string, value: string) {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  }

  async function handleDelete(id: number, fullName: string) {
    if (
      !window.confirm(
        `Delete "${fullName}" along with all experience entries and uploaded documents? This cannot be undone.`
      )
    ) {
      return;
    }
    setDeletingId(id);
    try {
      const res = await fetch(`/api/tutors/${id}`, { method: "DELETE" });
      if (res.ok) {
        setTutors((prev) => prev.filter((t) => t.id !== id));
      } else {
        const data = (await res.json()) as { error?: string };
        alert(data.error ?? "Failed to delete tutor");
      }
    } finally {
      setDeletingId(null);
    }
  }

  const totalTutors = tutors.length;
  const activeCount = tutors.filter((t) => t.isActive).length;
  const totalExperiences = tutors.reduce(
    (sum, t) => sum + (t.experienceCount ?? t.experiences?.length ?? 0),
    0
  );
  const totalDocs = tutors.reduce(
    (sum, t) => sum + (t.documentCount ?? t.documents?.length ?? 0),
    0
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Page Title & Quick Actions */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Tutor Master Registry
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Store complete faculty profiles, multi-institute entries & exits,
            experience/relieving certificates, and copy into VNSGU HRMS, COGENT,
            or GNC portals.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {health && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                health.ok
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              {health.ok
                ? `Neon Connected • Storage: ${
                    health.storageMode === "vercel_blob"
                      ? "Vercel Blob"
                      : "Neon DB"
                  }`
                : "Database Setup Needed"}
            </span>
          )}
          <Link
            href="/reports"
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Custom Report (PDF / Excel)
          </Link>
          <Link
            href="/tutors/new"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add New Tutor
          </Link>
        </div>
      </div>

      {/* Neon Setup Banner when DATABASE_URL is not configured yet */}
      {health && !health.databaseConfigured && (
        <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div className="space-y-2 text-sm">
              <div className="font-bold">
                Connect your Neon PostgreSQL Database to start saving tutors
              </div>
              <p className="text-amber-900">
                Set <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs font-semibold">DATABASE_URL</code>{" "}
                in your Vercel Project Environment Variables (or local{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs font-semibold">.env.local</code>
                ). Tables are created automatically on first connection, or you
                can run{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs font-semibold">
                  npm run db:push
                </code>
                .
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
            <span>Total Tutors</span>
            <Users className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {totalTutors}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
            <span>Active Staff</span>
            <UserCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {activeCount}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
            <span>Entries & Exits</span>
            <Briefcase className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {totalExperiences}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
            <span>Certificates & Docs</span>
            <FileCheck2 className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {totalDocs}
          </div>
        </div>
      </div>

      {/* Faculty Analytics (INC / GNC Distribution Tables & Charts) */}
      {health?.databaseConfigured && <FacultyAnalytics tutors={tutors} />}

      {/* Search & Filter Bar */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Name, Employee Code, Designation, GNC Reg No, Mobile, Email, PAN, Aadhar..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
          {(
            [
              { key: "all", label: "All" },
              { key: "active", label: "Active" },
              { key: "exited", label: "Exited" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.key
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tutors Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading tutor records...
          </div>
        ) : tutors.length === 0 ? (
          <div className="p-12 text-center">
            <Building2 className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              {search || statusFilter !== "all"
                ? "No matching tutors found"
                : "No tutors added yet"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {search || statusFilter !== "all"
                ? "Try clearing your search or switching the status filter."
                : "Add your first tutor with personal, employment, GNC, bank, document, and multi-institute entry/exit records."}
            </p>
            <div className="mt-5">
              <Link
                href="/tutors/new"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Add First Tutor
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3.5">Tutor & Code</th>
                  <th className="px-4 py-3.5">Designation & Subject</th>
                  <th className="px-4 py-3.5">Contact (Quick Copy)</th>
                  <th className="px-4 py-3.5">GNC / Joining</th>
                  <th className="px-4 py-3.5">Entries & Exits</th>
                  <th className="px-4 py-3.5">Docs</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tutors.map((t) => {
                  const fullName = [
                    t.title,
                    t.firstName,
                    t.middleName,
                    t.lastName,
                  ]
                    .filter(Boolean)
                    .join(" ");
                  const plainName = [t.firstName, t.middleName, t.lastName]
                    .filter(Boolean)
                    .join(" ")
                    .toUpperCase();
                  const primaryPhone = t.mobileNo || t.phoneNo || "";
                  const primaryEmail = t.email || t.personalEmail || "";
                  const initials = `${t.firstName?.[0] ?? ""}${
                    t.lastName?.[0] ?? ""
                  }`.toUpperCase();

                  return (
                    <tr
                      key={t.id}
                      className="transition hover:bg-indigo-50/30"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {t.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={t.photoUrl}
                              alt={fullName}
                              className="h-10 w-10 rounded-full border border-slate-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                              {initials || "TU"}
                            </div>
                          )}
                          <div>
                            <Link
                              href={`/tutors/${t.id}`}
                              className="font-semibold text-slate-900 hover:text-indigo-700"
                            >
                              {fullName}
                            </Link>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                              {t.employeeCode && (
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700">
                                  {t.employeeCode}
                                </span>
                              )}
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  t.isActive
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {t.isActive ? "Active" : "Exited"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-800">
                          {t.presentDesignation || "—"}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {t.subjectOfAppointment ||
                            t.highestQualification ||
                            "—"}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="space-y-1 text-xs">
                          {primaryPhone ? (
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(`phone-${t.id}`, primaryPhone)
                              }
                              className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 font-mono text-slate-700 hover:bg-indigo-100 hover:text-indigo-800"
                              title="Copy phone number"
                            >
                              {copiedKey === `phone-${t.id}` ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3 text-slate-400" />
                              )}
                              {primaryPhone}
                            </button>
                          ) : (
                            <span className="text-slate-400">No phone</span>
                          )}
                          <div>
                            {primaryEmail ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy(`email-${t.id}`, primaryEmail)
                                }
                                className="inline-flex items-center gap-1 text-slate-600 hover:text-indigo-700"
                                title="Copy email"
                              >
                                {copiedKey === `email-${t.id}` ? (
                                  <Check className="h-3 w-3 text-emerald-600" />
                                ) : (
                                  <Copy className="h-3 w-3 text-slate-400" />
                                )}
                                <span className="max-w-[180px] truncate">
                                  {primaryEmail}
                                </span>
                              </button>
                            ) : (
                              <span className="text-slate-400">No email</span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-xs">
                        <div className="font-mono text-slate-700">
                          {t.gncRegistrationNo || "No GNC No"}
                        </div>
                        <div className="mt-0.5 text-slate-500">
                          {t.joiningDate
                            ? `Joined: ${toDdMmYyyy(t.joiningDate)}`
                            : "—"}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-xs">
                        <div className="font-semibold text-slate-800">
                          {t.experienceCount ?? 0} Institute
                          {(t.experienceCount ?? 0) === 1 ? "" : "s"}
                        </div>
                        <div className="mt-0.5 text-slate-500">
                          Total: {t.totalExperienceLabel || "0 days"}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-xs">
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 font-semibold text-sky-700">
                          {t.documentCount ?? 0} files
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopy(`name-${t.id}`, plainName)}
                            title="Copy UPPERCASE full name for COGENT"
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                          >
                            {copiedKey === `name-${t.id}` ? (
                              <Check className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                          <Link
                            href={`/tutors/${t.id}`}
                            title="Open Portal Quick-Copy, Entries/Exits & Documents"
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Open
                          </Link>
                          <Link
                            href={`/tutors/${t.id}/edit`}
                            title="Edit Master Profile"
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>
                          <a
                            href={`/api/export?format=xlsx&tutorId=${t.id}`}
                            title="Export Tutor Excel"
                            className="rounded-lg border border-slate-200 p-1.5 text-emerald-700 hover:bg-emerald-50"
                          >
                            <FileSpreadsheet className="h-4 w-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDelete(t.id, fullName)}
                            disabled={deletingId === t.id}
                            title="Delete Tutor"
                            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
