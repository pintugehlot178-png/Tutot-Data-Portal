export function toDdMmYyyy(isoDate?: string | null): string {
  if (!isoDate) return "";
  const trimmed = isoDate.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (!match) return trimmed;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export interface DurationSummary {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  label: string;
}

function parseUtcDate(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const d = new Date(Date.UTC(year, month, day));
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDurationFromDays(totalDays: number): DurationSummary {
  if (totalDays <= 0) {
    return { years: 0, months: 0, days: 0, totalDays: 0, label: "0 days" };
  }
  const years = Math.floor(totalDays / 365);
  const remAfterYears = totalDays % 365;
  const months = Math.floor(remAfterYears / 30);
  const days = remAfterYears % 30;

  const parts: string[] = [];
  if (years > 0) parts.push(`${years} yr${years > 1 ? "s" : ""}`);
  if (months > 0) parts.push(`${months} mo${months > 1 ? "s" : ""}`);
  if (days > 0 || parts.length === 0) {
    parts.push(`${days} day${days !== 1 ? "s" : ""}`);
  }
  return { years, months, days, totalDays, label: parts.join(" ") };
}

export function calculateDuration(
  entryDate?: string | null,
  exitDate?: string | null,
  isCurrent?: boolean
): DurationSummary {
  if (!entryDate) {
    return { years: 0, months: 0, days: 0, totalDays: 0, label: "—" };
  }
  const start = parseUtcDate(entryDate);
  if (!start) {
    return { years: 0, months: 0, days: 0, totalDays: 0, label: "—" };
  }

  let end: Date | null = null;
  if (exitDate && !isCurrent) {
    end = parseUtcDate(exitDate);
  } else if (isCurrent || !exitDate) {
    const now = new Date();
    end = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
  }

  if (!end || end.getTime() < start.getTime()) {
    return { years: 0, months: 0, days: 0, totalDays: 0, label: "0 days" };
  }

  const totalDays = Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;
  return formatDurationFromDays(totalDays);
}

export function calculateTotalExperience(
  experiences: Array<{
    entryDate?: string | null;
    exitDate?: string | null;
    isCurrent?: boolean;
  }>
): DurationSummary {
  if (!experiences.length) {
    return { years: 0, months: 0, days: 0, totalDays: 0, label: "0 days" };
  }

  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );

  const intervals: Array<[number, number]> = [];
  for (const exp of experiences) {
    if (!exp.entryDate) continue;
    const start = parseUtcDate(exp.entryDate);
    if (!start) continue;
    const end =
      exp.exitDate && !exp.isCurrent
        ? parseUtcDate(exp.exitDate)?.getTime() ?? todayUtc
        : todayUtc;
    if (end >= start.getTime()) {
      intervals.push([start.getTime(), end]);
    }
  }

  if (!intervals.length) {
    return { years: 0, months: 0, days: 0, totalDays: 0, label: "0 days" };
  }

  intervals.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [intervals[0]];
  for (let i = 1; i < intervals.length; i++) {
    const [start, end] = intervals[i];
    const last = merged[merged.length - 1];
    if (start <= last[1] + 86400000) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }

  const totalDays = merged.reduce(
    (sum, [s, e]) => sum + Math.floor((e - s) / 86400000) + 1,
    0
  );
  return formatDurationFromDays(totalDays);
}
