"use client";

import { useMemo, useState } from "react";
import { BarChart3, ChevronDown, ChevronUp, PieChart } from "lucide-react";
import type { TutorWithRelations } from "@/lib/types";
import {
  computeFacultyAnalytics,
  type BreakdownRow,
} from "@/lib/faculty-analytics";

function SummaryTable({
  title,
  columnHeader,
  rows,
  totalLabel,
  totalCount,
}: {
  title: string;
  columnHeader: string;
  rows: BreakdownRow[];
  totalLabel: string;
  totalCount: number;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="bg-[#1b365d] px-3.5 py-2 text-xs font-bold uppercase tracking-wide text-white">
        {title}
      </div>
      <table className="w-full text-left text-xs">
        <thead className="bg-[#2c4f82] text-white">
          <tr>
            <th className="px-3.5 py-2 font-semibold">{columnHeader}</th>
            <th className="w-20 px-3 py-2 text-center font-semibold">Count</th>
            <th className="w-24 px-3 py-2 text-right font-semibold">% Share</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.label} className="hover:bg-slate-50">
              <td className="px-3.5 py-2 font-medium text-slate-800">
                {row.label}
              </td>
              <td className="px-3 py-2 text-center font-mono font-semibold text-slate-900">
                {row.count}
              </td>
              <td className="px-3 py-2 text-right font-mono text-slate-600">
                {row.percentage.toFixed(1)}%
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-slate-300 bg-slate-50 font-bold text-slate-900">
          <tr>
            <td className="px-3.5 py-2">{totalLabel}</td>
            <td className="px-3 py-2 text-center font-mono">{totalCount}</td>
            <td className="px-3 py-2 text-right font-mono">
              {totalCount > 0 ? "100.0%" : "0.0%"}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function DesignationBarChart({ rows }: { rows: BreakdownRow[] }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const maxCount = Math.max(1, ...rows.map((r) => r.count));
  const yMax = Math.max(2, Math.ceil(maxCount * 1.2));
  const ticks = Array.from({ length: 5 }, (_, i) =>
    Math.round((yMax / 4) * i)
  ).filter((val, idx, arr) => idx === 0 || val !== arr[idx - 1]);

  const svgW = 620;
  const svgH = 260;
  const padL = 44;
  const padR = 16;
  const padT = 20;
  const padB = 68;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const barSlot = plotW / Math.max(1, rows.length);
  const barW = Math.min(36, barSlot * 0.45);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#2c4f82]" />
          <h3 className="text-sm font-bold text-slate-900">
            Faculty Count by Designation
          </h3>
        </div>
        {hovered && (
          <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
            {hovered}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="w-full select-none"
        role="img"
        aria-label="Faculty Count by Designation Bar Chart"
      >
        {/* Horizontal gridlines and Y labels */}
        {ticks.map((tick) => {
          const y = padT + plotH - (tick / yMax) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={svgW - padR}
                y2={y}
                stroke="#cbd5e1"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#475569"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Y axis line */}
        <line
          x1={padL}
          y1={padT}
          x2={padL}
          y2={padT + plotH}
          stroke="#64748b"
          strokeWidth="1.2"
        />
        {/* X axis line */}
        <line
          x1={padL}
          y1={padT + plotH}
          x2={svgW - padR}
          y2={padT + plotH}
          stroke="#64748b"
          strokeWidth="1.2"
        />

        {/* Bars */}
        {rows.map((row, idx) => {
          const cx = padL + idx * barSlot + barSlot / 2;
          const barH = (row.count / yMax) * plotH;
          const x = cx - barW / 2;
          const y = padT + plotH - barH;
          const words = (row.shortLabel || row.label).split(" ");
          const line1 = words.slice(0, Math.ceil(words.length / 2)).join(" ");
          const line2 = words.slice(Math.ceil(words.length / 2)).join(" ");

          return (
            <g
              key={row.label}
              onMouseEnter={() =>
                setHovered(
                  `${row.label}: ${row.count} (${row.percentage.toFixed(1)}%)`
                )
              }
              onMouseLeave={() => setHovered(null)}
              className="cursor-pointer"
            >
              <rect
                x={x}
                y={y}
                width={barW}
                height={Math.max(0, barH)}
                rx="3"
                fill="#4a7eba"
                className="transition-opacity hover:opacity-85"
              />
              {row.count > 0 && (
                <text
                  x={cx}
                  y={Math.max(padT + 10, y - 5)}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#1e293b"
                >
                  {row.count}
                </text>
              )}
              <text
                x={cx}
                y={padT + plotH + 16}
                textAnchor="middle"
                fontSize="9.5"
                fill="#334155"
              >
                <tspan x={cx} dy="0">
                  {line1}
                </tspan>
                {line2 && (
                  <tspan x={cx} dy="12">
                    {line2}
                  </tspan>
                )}
              </text>
            </g>
          );
        })}

        <text
          x={14}
          y={padT + plotH / 2}
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#334155"
          transform={`rotate(-90 14 ${padT + plotH / 2})`}
        >
          Tutors
        </text>
      </svg>
    </div>
  );
}

function SpecialtyPieChart({
  rows,
  total,
}: {
  rows: BreakdownRow[];
  total: number;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const nonZero = rows.filter((r) => r.count > 0);
  const cx = 115;
  const cy = 115;
  const r = 98;

  let cumulativeAngle = -Math.PI / 2;
  const slices = nonZero.map((row) => {
    const angle = total > 0 ? (row.count / total) * Math.PI * 2 : 0;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + angle;
    cumulativeAngle = endAngle;

    if (nonZero.length === 1) {
      return { row, isFullCircle: true, d: "" };
    }

    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArcFlag = angle > Math.PI ? 1 : 0;

    const d = [
      `M ${cx} ${cy}`,
      `L ${x1.toFixed(2)} ${y1.toFixed(2)}`,
      `A ${r} ${r} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
      "Z",
    ].join(" ");

    return { row, isFullCircle: false, d };
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PieChart className="h-4 w-4 text-[#2c4f82]" />
          <h3 className="text-sm font-bold text-slate-900">
            M.Sc. Specialty Breakdown
          </h3>
        </div>
        {hovered && (
          <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
            {hovered}
          </span>
        )}
      </div>

      <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-around">
        <svg
          width="230"
          height="230"
          viewBox="0 0 230 230"
          className="shrink-0"
          role="img"
          aria-label="M.Sc. Specialty Breakdown Pie Chart"
        >
          {nonZero.length === 0 ? (
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="#e2e8f0"
              stroke="#cbd5e1"
              strokeWidth="1"
            />
          ) : (
            slices.map((s) =>
              s.isFullCircle ? (
                <circle
                  key={s.row.label}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={s.row.color}
                  stroke="#ffffff"
                  strokeWidth="2"
                  onMouseEnter={() =>
                    setHovered(
                      `${s.row.label}: ${s.row.count} (${s.row.percentage.toFixed(1)}%)`
                    )
                  }
                  onMouseLeave={() => setHovered(null)}
                  className="cursor-pointer"
                />
              ) : (
                <path
                  key={s.row.label}
                  d={s.d}
                  fill={s.row.color}
                  stroke="#ffffff"
                  strokeWidth="2"
                  onMouseEnter={() =>
                    setHovered(
                      `${s.row.label}: ${s.row.count} (${s.row.percentage.toFixed(1)}%)`
                    )
                  }
                  onMouseLeave={() => setHovered(null)}
                  className="cursor-pointer transition-opacity hover:opacity-85"
                />
              )
            )
          )}
        </svg>

        <ul className="w-full max-w-xs space-y-2 text-xs">
          {rows.map((row) => (
            <li
              key={row.label}
              onMouseEnter={() =>
                setHovered(
                  `${row.label}: ${row.count} (${row.percentage.toFixed(1)}%)`
                )
              }
              onMouseLeave={() => setHovered(null)}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1 hover:bg-slate-50"
            >
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-3 w-3 shrink-0 rounded-xs"
                  style={{ backgroundColor: row.color }}
                />
                <span className="text-slate-700">{row.label}</span>
              </div>
              <span className="font-mono font-semibold text-slate-900">
                {row.count}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function FacultyAnalytics({ tutors }: { tutors: TutorWithRelations[] }) {
  const [expanded, setExpanded] = useState(true);
  const [activeOnly, setActiveOnly] = useState(true);

  const filtered = useMemo(
    () => (activeOnly ? tutors.filter((t) => t.isActive) : tutors),
    [tutors, activeOnly]
  );

  const summary = useMemo(
    () => computeFacultyAnalytics(filtered),
    [filtered]
  );

  return (
    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Faculty Distribution &amp; INC / GNC Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Live breakdown by Designation, Highest Qualification, and M.Sc.
            Nursing Specialty ({summary.totalTutors} faculty counted)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveOnly(true)}
              className={`rounded-lg px-2.5 py-1 transition ${
                activeOnly
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Active Faculty
            </button>
            <button
              type="button"
              onClick={() => setActiveOnly(false)}
              className={`rounded-lg px-2.5 py-1 transition ${
                !activeOnly
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              All Tutors
            </button>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-4 w-4" />
                Hide Charts
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" />
                Show Charts
              </>
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left: 3 Breakdown Tables */}
          <div className="space-y-4 xl:col-span-5">
            <SummaryTable
              title="Faculty by Designation"
              columnHeader="Designation"
              rows={summary.byDesignation}
              totalLabel="Total Faculty"
              totalCount={summary.totalTutors}
            />
            <SummaryTable
              title="Faculty by Highest Qualification"
              columnHeader="Qualification"
              rows={summary.byQualification}
              totalLabel="Total Qualified"
              totalCount={summary.totalTutors}
            />
            <SummaryTable
              title="M.Sc. Nursing Specialty Distribution"
              columnHeader="Nursing Specialty"
              rows={summary.bySpecialty}
              totalLabel="Total Specialty Count"
              totalCount={summary.totalTutors}
            />
          </div>

          {/* Right: Bar Chart + Pie Chart */}
          <div className="space-y-4 xl:col-span-7">
            <DesignationBarChart rows={summary.byDesignation} />
            <SpecialtyPieChart
              rows={summary.bySpecialty}
              total={summary.totalTutors}
            />
          </div>
        </div>
      )}
    </section>
  );
}
