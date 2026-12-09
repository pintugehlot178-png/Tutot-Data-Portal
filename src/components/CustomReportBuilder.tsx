"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Search,
  SlidersHorizontal,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import type { TutorWithRelations } from "@/lib/types";
import {
  REPORT_FIELD_GROUPS,
  REPORT_FIELD_MAP,
  REPORT_FIELDS,
  REPORT_PRESETS,
  type ReportFieldDef,
} from "@/lib/report-fields";

type StatusFilter = "all" | "active" | "exited";
type PdfOrientation = "auto" | "portrait" | "landscape";

export function CustomReportBuilder() {
  const [tutors, setTutors] = useState<TutorWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reportTitle, setReportTitle] = useState(
    "J & D Institute of Nursing — Custom Staff Report"
  );
  const [selectedFields, setSelectedFields] = useState<string[]>([
    "srNo",
    "fullName",
    "presentDesignation",
    "dob",
    "mobileNo",
    "email",
  ]);
  const [orientation, setOrientation] = useState<PdfOrientation>("auto");

  // Staff filtering
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [designationFilter, setDesignationFilter] = useState("all");
  const [qualificationFilter, setQualificationFilter] = useState("all");
  const [staffSearch, setStaffSearch] = useState("");
  const [excludedIds, setExcludedIds] = useState<Set<number>>(new Set());

  // Field search
  const [fieldSearch, setFieldSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/tutors");
        const data = (await res.json()) as {
          tutors?: TutorWithRelations[];
          error?: string;
        };
        if (!cancelled) {
          if (!res.ok) {
            setError(data.error ?? "Failed to load tutors");
          } else {
            setTutors(data.tutors ?? []);
          }
        }
      } catch {
        if (!cancelled) setError("Failed to connect to portal API");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const designations = useMemo(() => {
    const set = new Set<string>();
    for (const t of tutors) {
      if (t.presentDesignation?.trim()) set.add(t.presentDesignation.trim());
    }
    return Array.from(set).sort();
  }, [tutors]);

  const qualifications = useMemo(() => {
    const set = new Set<string>();
    for (const t of tutors) {
      if (t.highestQualification?.trim())
        set.add(t.highestQualification.trim());
    }
    return Array.from(set).sort();
  }, [tutors]);

  const matchingTutors = useMemo(() => {
    const q = staffSearch.trim().toLowerCase();
    return tutors.filter((t) => {
      if (statusFilter === "active" && !t.isActive) return false;
      if (statusFilter === "exited" && t.isActive) return false;
      if (
        designationFilter !== "all" &&
        (t.presentDesignation ?? "").trim() !== designationFilter
      ) {
        return false;
      }
      if (
        qualificationFilter !== "all" &&
        (t.highestQualification ?? "").trim() !== qualificationFilter
      ) {
        return false;
      }
      if (!q) return true;
      const fullName =
        `${t.title} ${t.firstName} ${t.middleName ?? ""} ${t.lastName}`.toLowerCase();
      return (
        fullName.includes(q) ||
        (t.presentDesignation ?? "").toLowerCase().includes(q) ||
        (t.email ?? "").toLowerCase().includes(q) ||
        (t.mobileNo ?? "").toLowerCase().includes(q) ||
        (t.employeeCode ?? "").toLowerCase().includes(q)
      );
    });
  }, [
    tutors,
    statusFilter,
    designationFilter,
    qualificationFilter,
    staffSearch,
  ]);

  const reportRows = useMemo(
    () => matchingTutors.filter((t) => !excludedIds.has(t.id)),
    [matchingTutors, excludedIds]
  );

  const selectedFieldDefs: ReportFieldDef[] = useMemo(
    () =>
      selectedFields
        .map((key) => REPORT_FIELD_MAP.get(key))
        .filter((def): def is ReportFieldDef => Boolean(def)),
    [selectedFields]
  );

  function toggleField(key: string) {
    setSelectedFields((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  function moveField(index: number, delta: -1 | 1) {
    setSelectedFields((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  function toggleGroupFields(group: string, selectAll: boolean) {
    const groupKeys = REPORT_FIELDS.filter((f) => f.group === group).map(
      (f) => f.key
    );
    setSelectedFields((prev) => {
      if (selectAll) {
        const merged = [...prev];
        for (const k of groupKeys) {
          if (!merged.includes(k)) merged.push(k);
        }
        return merged;
      }
      return prev.filter((k) => !groupKeys.includes(k));
    });
  }

  function toggleTutorIncluded(id: number) {
    setExcludedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAllMatchingTutors() {
    setExcludedIds((prev) => {
      const next = new Set(prev);
      for (const t of matchingTutors) next.delete(t.id);
      return next;
    });
  }

  function deselectAllMatchingTutors() {
    setExcludedIds((prev) => {
      const next = new Set(prev);
      for (const t of matchingTutors) next.add(t.id);
      return next;
    });
  }

  function buildTableMatrix(): { headers: string[]; body: string[][] } {
    const headers = selectedFieldDefs.map((f) => f.label);
    const body = reportRows.map((tutor, idx) =>
      selectedFieldDefs.map((f) => f.getValue(tutor, idx) || "—")
    );
    return { headers, body };
  }

  function safeFilenameBase(): string {
    const cleaned = reportTitle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const datePart = new Date().toISOString().slice(0, 10);
    return `${cleaned || "custom-staff-report"}-${datePart}`;
  }

  function handleDownloadPdf() {
    if (selectedFieldDefs.length === 0 || reportRows.length === 0) return;

    const { headers, body } = buildTableMatrix();
    const chosenOrientation: "portrait" | "landscape" =
      orientation === "auto"
        ? selectedFieldDefs.length > 5
          ? "landscape"
          : "portrait"
        : orientation;

    const doc = new jsPDF({
      orientation: chosenOrientation,
      unit: "pt",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const title = reportTitle.trim() || "Custom Staff Report";
    const subtitle = `Generated on ${new Date().toLocaleDateString("en-GB")}  |  Total Staff: ${reportRows.length}  |  Columns: ${selectedFieldDefs.length}`;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(27, 54, 93);
    doc.text(title, 32, 34, { maxWidth: pageWidth - 64 });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(subtitle, 32, 50);

    autoTable(doc, {
      startY: 62,
      head: [headers],
      body,
      theme: "grid",
      margin: { left: 32, right: 32, bottom: 34 },
      styles: {
        fontSize: selectedFieldDefs.length > 8 ? 7.5 : 8.5,
        cellPadding: 5,
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.5,
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: [27, 54, 93],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      didDrawPage: (data) => {
        const pageCount = doc.getNumberOfPages();
        const pageHeight = doc.internal.pageSize.getHeight();
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(
          `Page ${data.pageNumber} of ${pageCount}`,
          pageWidth - 32,
          pageHeight - 16,
          { align: "right" }
        );
      },
    });

    doc.save(`${safeFilenameBase()}.pdf`);
  }

  function handleDownloadExcel() {
    if (selectedFieldDefs.length === 0 || reportRows.length === 0) return;

    const { headers, body } = buildTableMatrix();
    const title = reportTitle.trim() || "Custom Staff Report";
    const meta = `Generated on ${new Date().toLocaleDateString("en-GB")} | Total Staff: ${reportRows.length}`;

    const aoa: string[][] = [[title], [meta], [], headers, ...body];
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    ws["!cols"] = headers.map((header, colIdx) => {
      const maxLen = Math.max(
        header.length,
        ...body.map((row) =>
          Math.max(
            ...String(row[colIdx] ?? "")
              .split("\n")
              .map((line) => line.length)
          )
        )
      );
      return { wch: Math.min(48, Math.max(12, maxLen + 3)) };
    });

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Custom Report");
    XLSX.writeFile(wb, `${safeFilenameBase()}.xlsx`);
  }

  function handleDownloadCsv() {
    if (selectedFieldDefs.length === 0 || reportRows.length === 0) return;
    const { headers, body } = buildTableMatrix();
    const esc = (v: string) =>
      /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
    const lines = [
      headers.map(esc).join(","),
      ...body.map((row) => row.map(esc).join(",")),
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeFilenameBase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const canExport =
    !loading && selectedFieldDefs.length > 0 && reportRows.length > 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Header & Download Actions */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-indigo-600" />
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Custom Staff Report Builder
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Pick any combination of staff fields (Name, Designation, DOB, Email,
            GNC, Bank, Experience, Address) and download directly as PDF, Excel,
            or CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canExport}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
          <button
            type="button"
            disabled={!canExport}
            onClick={handleDownloadExcel}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Download Excel
          </button>
          <button
            type="button"
            disabled={!canExport}
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileText className="h-4 w-4" />
            CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Report Title, Orientation & Quick Presets */}
      <div className="mb-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Report Heading / Title (Printed at top of PDF & Excel)
            </label>
            <input
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              placeholder="Enter custom report heading..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              PDF Page Orientation
            </label>
            <select
              value={orientation}
              onChange={(e) => setOrientation(e.target.value as PdfOrientation)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
            >
              <option value="auto">
                Auto (Landscape if 6+ columns)
              </option>
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            Quick Report Presets
          </div>
          <div className="flex flex-wrap gap-2">
            {REPORT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedFields(preset.fields)}
                title={preset.description}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {preset.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedFields([])}
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              Clear Columns
            </button>
          </div>
        </div>
      </div>

      {/* Main Builder Grid: Left = Staff Filters, Right = Field Selector */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Staff Filter & Selection */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">
                1. Filter &amp; Pick Staff ({reportRows.length} selected)
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={selectAllMatchingTutors}
                className="text-indigo-600 hover:underline"
              >
                Select All
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={deselectAllMatchingTutors}
                className="text-slate-500 hover:underline"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={staffSearch}
                onChange={(e) => setStaffSearch(e.target.value)}
                placeholder="Search staff by name, code, mobile..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as StatusFilter)
                }
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              >
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="exited">Exited Only</option>
              </select>

              <select
                value={designationFilter}
                onChange={(e) => setDesignationFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              >
                <option value="all">All Roles</option>
                {designations.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={qualificationFilter}
                onChange={(e) => setQualificationFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              >
                <option value="all">All Quals</option>
                {qualifications.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3 max-h-80 space-y-1 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-2">
            {loading ? (
              <div className="p-4 text-center text-xs text-slate-500">
                Loading staff list...
              </div>
            ) : matchingTutors.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500">
                No staff match the current filter.
              </div>
            ) : (
              matchingTutors.map((t) => {
                const checked = !excludedIds.has(t.id);
                const fullName = [
                  t.title,
                  t.firstName,
                  t.middleName,
                  t.lastName,
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <label
                    key={t.id}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition ${
                      checked
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-400 hover:bg-white/60"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleTutorIncluded(t.id)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                      />
                      <span className="truncate font-medium">{fullName}</span>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-500">
                      {t.presentDesignation || "—"}
                    </span>
                  </label>
                );
              })
            )}
          </div>
        </div>

        {/* Column Selector */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <h2 className="text-sm font-bold text-slate-900">
              2. Choose Details / Columns ({selectedFieldDefs.length} selected)
            </h2>
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={fieldSearch}
                onChange={(e) => setFieldSearch(e.target.value)}
                placeholder="Find a column (e.g. PAN, DOB)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="max-h-96 space-y-4 overflow-y-auto pr-1">
            {REPORT_FIELD_GROUPS.map((group) => {
              const q = fieldSearch.trim().toLowerCase();
              const fields = REPORT_FIELDS.filter(
                (f) =>
                  f.group === group &&
                  (!q || f.label.toLowerCase().includes(q))
              );
              if (fields.length === 0) return null;

              const allSelected = fields.every((f) =>
                selectedFields.includes(f.key)
              );

              return (
                <div
                  key={group}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                      {group}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleGroupFields(group, !allSelected)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline"
                    >
                      {allSelected ? (
                        <>
                          <Square className="h-3 w-3" />
                          Clear Group
                        </>
                      ) : (
                        <>
                          <CheckSquare className="h-3 w-3" />
                          Select Group
                        </>
                      )}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {fields.map((f) => {
                      const active = selectedFields.includes(f.key);
                      return (
                        <label
                          key={f.key}
                          className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                            active
                              ? "border-indigo-300 bg-indigo-50 font-semibold text-indigo-800"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={active}
                            onChange={() => toggleField(f.key)}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                          />
                          <span className="truncate">{f.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Column Order Strip */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">
          3. Column Order (Use arrows to reorder left/right for PDF &amp; Excel)
        </div>
        {selectedFieldDefs.length === 0 ? (
          <p className="text-xs text-slate-500">
            No columns selected. Pick columns above or choose a Quick Preset.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selectedFieldDefs.map((field, idx) => (
              <div
                key={field.key}
                className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50/80 px-2.5 py-1 text-xs font-semibold text-indigo-900"
              >
                <span className="text-[10px] text-indigo-500">{idx + 1}.</span>
                <span>{field.label}</span>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveField(idx, -1)}
                  title="Move Left"
                  className="rounded p-0.5 text-indigo-600 hover:bg-indigo-100 disabled:opacity-30"
                >
                  <ArrowLeft className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  disabled={idx === selectedFieldDefs.length - 1}
                  onClick={() => moveField(idx, 1)}
                  title="Move Right"
                  className="rounded p-0.5 text-indigo-600 hover:bg-indigo-100 disabled:opacity-30"
                >
                  <ArrowRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleField(field.key)}
                  title="Remove Column"
                  className="rounded p-0.5 text-rose-600 hover:bg-rose-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live Preview Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Live Report Preview
            </h2>
            <p className="text-xs text-slate-500">
              Showing {reportRows.length} staff row
              {reportRows.length === 1 ? "" : "s"} × {selectedFieldDefs.length}{" "}
              column{selectedFieldDefs.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        {selectedFieldDefs.length === 0 || reportRows.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Select at least one column and one staff member above to preview and
            export your custom report.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-[#1b365d] text-white">
                <tr>
                  {selectedFieldDefs.map((f) => (
                    <th
                      key={f.key}
                      className="whitespace-nowrap px-3.5 py-2.5 font-semibold"
                    >
                      {f.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reportRows.map((tutor, rowIdx) => (
                  <tr key={tutor.id} className="hover:bg-slate-50">
                    {selectedFieldDefs.map((f) => (
                      <td
                        key={f.key}
                        className="whitespace-pre-line px-3.5 py-2.5 text-slate-800"
                      >
                        {f.getValue(tutor, rowIdx) || "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
