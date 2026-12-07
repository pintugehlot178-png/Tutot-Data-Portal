import type { Tutor } from "@/db/schema";

export interface BreakdownRow {
  label: string;
  shortLabel?: string;
  count: number;
  percentage: number;
  color: string;
}

export interface FacultyAnalyticsSummary {
  totalTutors: number;
  byDesignation: BreakdownRow[];
  byQualification: BreakdownRow[];
  bySpecialty: BreakdownRow[];
}

const DESIGNATION_BUCKETS = [
  { label: "Principal cum Professor", shortLabel: "Principal cum Professor", color: "#3b82f6" },
  { label: "Vice Principal cum Professor", shortLabel: "Vice Principal cum Professor", color: "#2563eb" },
  { label: "Professor", shortLabel: "Professor", color: "#1d4ed8" },
  { label: "Associate Professor", shortLabel: "Associate Professor", color: "#4f46e5" },
  { label: "Assistant Professor", shortLabel: "Assistant Professor", color: "#6366f1" },
  { label: "Nursing Tutor / Clinical Instructor", shortLabel: "Nursing Tutor / Clinical Instructor", color: "#0284c7" },
] as const;

const QUALIFICATION_BUCKETS = [
  { label: "Ph.D. in Nursing", color: "#1e3a8a" },
  { label: "M.Sc. Nursing", color: "#2563eb" },
  { label: "B.Sc. Nursing", color: "#0ea5e9" },
  { label: "Post Basic B.Sc. Nursing (P.B.B.Sc.)", color: "#14b8a6" },
] as const;

const SPECIALTY_BUCKETS = [
  { label: "Medical-Surgical Nursing", color: "#3b6ea8" },
  { label: "Child Health (Pediatric) Nursing", color: "#b94a48" },
  { label: "Obstetrics & Gynecological (OBG) Nursing", color: "#89a54e" },
  { label: "Community Health Nursing", color: "#7b5ea7" },
  { label: "Mental Health (Psychiatric) Nursing", color: "#3b9ab2" },
  { label: "General / Not Applicable (B.Sc./P.B.B.Sc.)", color: "#d98236" },
] as const;

function classifyDesignation(raw?: string | null): string {
  const v = (raw ?? "").toLowerCase().trim();
  if (!v) return "Other / Unspecified";
  if (v.includes("vice principal")) return "Vice Principal cum Professor";
  if (v.includes("principal")) return "Principal cum Professor";
  if (v.includes("associate")) return "Associate Professor";
  if (v.includes("assistant")) return "Assistant Professor";
  if (v.includes("professor")) return "Professor";
  if (
    v.includes("tutor") ||
    v.includes("clinical instructor") ||
    v.includes("instructor") ||
    v.includes("lecturer")
  ) {
    return "Nursing Tutor / Clinical Instructor";
  }
  return "Other / Unspecified";
}

function classifyQualification(raw?: string | null): string {
  const v = (raw ?? "").toLowerCase().trim();
  if (!v) return "Other / Unspecified";
  if (v.includes("ph.d") || v.includes("phd")) return "Ph.D. in Nursing";
  if (v.includes("m.sc") || v.includes("msc")) return "M.Sc. Nursing";
  if (v.includes("post basic") || v.includes("p.b.b") || v.includes("pbbsc")) {
    return "Post Basic B.Sc. Nursing (P.B.B.Sc.)";
  }
  if (v.includes("b.sc") || v.includes("bsc")) return "B.Sc. Nursing";
  return "Other / Unspecified";
}

function classifySpecialty(
  specialization?: string | null,
  subject?: string | null,
  qualification?: string | null
): string {
  const combined = `${specialization ?? ""} ${subject ?? ""}`
    .toLowerCase()
    .trim();

  if (combined.includes("medical") || combined.includes("surgical")) {
    return "Medical-Surgical Nursing";
  }
  if (combined.includes("child") || combined.includes("pediatric") || combined.includes("paediatric")) {
    return "Child Health (Pediatric) Nursing";
  }
  if (
    combined.includes("obstetric") ||
    combined.includes("gynec") ||
    combined.includes("gynaec") ||
    combined.includes("obg")
  ) {
    return "Obstetrics & Gynecological (OBG) Nursing";
  }
  if (combined.includes("community")) {
    return "Community Health Nursing";
  }
  if (combined.includes("mental") || combined.includes("psychiatric")) {
    return "Mental Health (Psychiatric) Nursing";
  }
  if (combined.includes("general") || combined.includes("not applicable")) {
    return "General / Not Applicable (B.Sc./P.B.B.Sc.)";
  }

  const qual = classifyQualification(qualification);
  if (
    qual === "B.Sc. Nursing" ||
    qual === "Post Basic B.Sc. Nursing (P.B.B.Sc.)" ||
    qual === "Other / Unspecified"
  ) {
    return "General / Not Applicable (B.Sc./P.B.B.Sc.)";
  }
  return "General / Not Applicable (B.Sc./P.B.B.Sc.)";
}

function buildRows(
  buckets: ReadonlyArray<{ label: string; shortLabel?: string; color: string }>,
  counts: Map<string, number>,
  total: number,
  includeOtherRow: boolean
): BreakdownRow[] {
  const rows: BreakdownRow[] = buckets.map((b) => {
    const count = counts.get(b.label) ?? 0;
    return {
      label: b.label,
      shortLabel: b.shortLabel,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0,
      color: b.color,
    };
  });

  if (includeOtherRow) {
    const otherCount = counts.get("Other / Unspecified") ?? 0;
    if (otherCount > 0) {
      rows.push({
        label: "Other / Unspecified",
        shortLabel: "Other",
        count: otherCount,
        percentage: total > 0 ? (otherCount / total) * 100 : 0,
        color: "#94a3b8",
      });
    }
  }

  return rows;
}

export function computeFacultyAnalytics(
  tutorsList: ReadonlyArray<
    Pick<
      Tutor,
      | "presentDesignation"
      | "highestQualification"
      | "specialization"
      | "subjectOfAppointment"
    >
  >
): FacultyAnalyticsSummary {
  const total = tutorsList.length;
  const desigCounts = new Map<string, number>();
  const qualCounts = new Map<string, number>();
  const specCounts = new Map<string, number>();

  for (const t of tutorsList) {
    const d = classifyDesignation(t.presentDesignation);
    desigCounts.set(d, (desigCounts.get(d) ?? 0) + 1);

    const q = classifyQualification(t.highestQualification);
    qualCounts.set(q, (qualCounts.get(q) ?? 0) + 1);

    const s = classifySpecialty(
      t.specialization,
      t.subjectOfAppointment,
      t.highestQualification
    );
    specCounts.set(s, (specCounts.get(s) ?? 0) + 1);
  }

  return {
    totalTutors: total,
    byDesignation: buildRows(DESIGNATION_BUCKETS, desigCounts, total, true),
    byQualification: buildRows(QUALIFICATION_BUCKETS, qualCounts, total, true),
    bySpecialty: buildRows(SPECIALTY_BUCKETS, specCounts, total, false),
  };
}
