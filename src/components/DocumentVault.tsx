"use client";

import { FormEvent, useState } from "react";
import {
  Upload,
  Trash2,
  Download,
  ExternalLink,
  CheckCircle2,
  Circle,
  FileText,
} from "lucide-react";
import type { SafeDocumentDto } from "@/lib/tutor-payload";
import {
  MASTER_DOCUMENT_TYPES,
  getDocTypeLabel,
} from "@/lib/portal-options";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DocumentVault({
  tutorId,
  documents,
  onChanged,
}: {
  tutorId: number;
  documents: SafeDocumentDto[];
  onChanged: () => void;
}) {
  const [docType, setDocType] = useState<string>("employee_photo");
  const [customLabel, setCustomLabel] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const masterDocs = documents.filter((d) => d.experienceId === null);

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please select a file first.");
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("tutorId", String(tutorId));
      fd.append("docType", docType);
      if (customLabel.trim()) fd.append("label", customLabel.trim());
      fd.append("file", file);

      const res = await fetch("/api/documents", { method: "POST", body: fd });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Upload failed");
        return;
      }
      setFile(null);
      setCustomLabel("");
      const input = document.getElementById(
        "master-doc-file-input"
      ) as HTMLInputElement | null;
      if (input) input.value = "";
      onChanged();
    } catch {
      setError("Network error while uploading");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: number, fileName: string) {
    if (!window.confirm(`Delete "${fileName}"?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      if (res.ok) {
        onChanged();
      } else {
        const data = (await res.json()) as { error?: string };
        alert(data.error ?? "Failed to delete document");
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* VNSGU Upload Checklist */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900">
          VNSGU HRMS & GNC Master Documents Checklist
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Track required master files (RC Book, Cheque/Passbook, PAN Card,
          Signature, Employee Photo, Aadhar, GNC Registration, Degrees).
        </p>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {MASTER_DOCUMENT_TYPES.filter((d) => d.key !== "other").map((dt) => {
            const count = masterDocs.filter((d) => d.docType === dt.key).length;
            return (
              <button
                key={dt.key}
                type="button"
                onClick={() => setDocType(dt.key)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                  docType === dt.key
                    ? "border-indigo-400 bg-indigo-50 text-indigo-800"
                    : count > 0
                      ? "border-emerald-200 bg-emerald-50/70 text-emerald-800"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {count > 0 ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-slate-400" />
                )}
                <div className="min-w-0">
                  <div className="truncate font-semibold">
                    {dt.label}
                    {dt.requiredForVnsgu ? " *" : ""}
                  </div>
                  <div className="text-[11px] opacity-80">
                    {count > 0 ? `${count} uploaded` : "Click to upload"}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <h3 className="text-sm font-bold text-slate-900">
          Upload Master Document (Max 4 MB per file)
        </h3>
        {error && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Document Type
            </label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {MASTER_DOCUMENT_TYPES.map((dt) => (
                <option key={dt.key} value={dt.key}>
                  {dt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Custom Label (Optional)
            </label>
            <input
              type="text"
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder="e.g. M.Sc. Nursing Degree"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Select File (Image / PDF)
            </label>
            <input
              id="master-doc-file-input"
              type="file"
              accept="image/*,.pdf,.doc,.docx"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-white"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={uploading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              {uploading ? "Uploading..." : "Upload File"}
            </button>
          </div>
        </div>
      </form>

      {/* Uploaded Master Files Grid */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="mb-4 text-sm font-bold text-slate-900">
          Uploaded Master Documents ({masterDocs.length})
        </h3>
        {masterDocs.length === 0 ? (
          <p className="text-sm text-slate-500">
            No master documents uploaded yet. Upload photo, signature, PAN,
            passbook, RC book, or GNC certificates above.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {masterDocs.map((doc) => {
              const isImage = doc.mimeType.startsWith("image/");
              return (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                        {doc.label || getDocTypeLabel(doc.docType)}
                      </span>
                      <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                        {doc.storageProvider === "vercel_blob"
                          ? "Blob"
                          : "Neon DB"}
                      </span>
                    </div>

                    {isImage ? (
                      <div className="mt-2.5 overflow-hidden rounded-lg border border-slate-200 bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={doc.downloadUrl}
                          alt={doc.fileName}
                          className="h-36 w-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="mt-2.5 flex h-24 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400">
                        <FileText className="h-9 w-9" />
                      </div>
                    )}

                    <div
                      className="mt-2 truncate text-xs font-semibold text-slate-800"
                      title={doc.fileName}
                    >
                      {doc.fileName}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {formatBytes(doc.fileSize)}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200 pt-2.5">
                    <div className="flex items-center gap-1.5">
                      <a
                        href={doc.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        View
                      </a>
                      <a
                        href={`${doc.downloadUrl}?download=1`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Save
                      </a>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === doc.id}
                      onClick={() => handleDelete(doc.id, doc.fileName)}
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                      title="Delete Document"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
