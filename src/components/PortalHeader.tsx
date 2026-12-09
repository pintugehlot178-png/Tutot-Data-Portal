"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FileSpreadsheet,
  FileText,
  GraduationCap,
  LogOut,
  Plus,
  LayoutDashboard,
  SlidersHorizontal,
} from "lucide-react";
import { Suspense, useState } from "react";

function HeaderNavLinks() {
  const pathname = usePathname();
  return (
    <nav className="ml-4 hidden items-center gap-1 md:flex">
      <Link
        href="/"
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
          pathname === "/"
            ? "bg-indigo-50 text-indigo-700"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`}
      >
        <LayoutDashboard className="h-4 w-4" />
        Dashboard
      </Link>
      <Link
        href="/tutors/new"
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
          pathname === "/tutors/new"
            ? "bg-indigo-50 text-indigo-700"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`}
      >
        <Plus className="h-4 w-4" />
        Add Tutor
      </Link>
      <Link
        href="/reports"
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
          pathname === "/reports"
            ? "bg-indigo-50 text-indigo-700"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`}
      >
        <SlidersHorizontal className="h-4 w-4" />
        Custom Reports
      </Link>
    </nav>
  );
}

export function PortalHeader() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-slate-900 hover:opacity-90"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold leading-tight tracking-tight">
                TutorVault
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                VNSGU HRMS • COGENT • GNC Portal
              </div>
            </div>
          </Link>

          <Suspense fallback={null}>
            <HeaderNavLinks />
          </Suspense>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/export?format=xlsx"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Export Excel
          </a>
          <a
            href="/api/export?format=csv"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <FileText className="h-4 w-4" />
            CSV
          </a>
          <Link
            href="/reports"
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 md:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Reports
          </Link>
          <Link
            href="/tutors/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 md:hidden"
          >
            <Plus className="h-4 w-4" />
            Add
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            {loggingOut ? "Signing out..." : "Logout"}
          </button>
        </div>
      </div>
    </header>
  );
}
