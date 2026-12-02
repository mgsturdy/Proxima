import { createHash, timingSafeEqual } from "node:crypto";
import { readdirSync } from "node:fs";
import { join } from "node:path";

// Monthly analytics reports live in docs/client as
// YYYY-MM-DD-<month>-monthly-analytics.pdf, where the date is the day the
// report was generated and <month> is the month it covers.

export const REPORTS_DIR = join(process.cwd(), "docs", "client");
export const REPORTS_COOKIE = "proxima-reports";

const MONTHS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

const FILENAME = /^(\d{4})-(\d{2})-(\d{2})-([a-z]+)-monthly-analytics\.pdf$/;

export type Report = {
  /** Period covered, as YYYY-MM. Used in URLs. */
  slug: string;
  file: string;
  /** e.g. "November 2026" */
  title: string;
  /** Date the report was generated, YYYY-MM-DD. */
  generated: string;
};

export function parseReportFilename(file: string): Report | null {
  const m = FILENAME.exec(file);
  if (!m) return null;
  const [, year, genMonth, day, monthName] = m;
  const monthIndex = MONTHS.indexOf(monthName);
  if (monthIndex === -1) return null;

  // A report is written after its month ends, so a covered month later in the
  // calendar than the generation month belongs to the previous year.
  const coveredYear = monthIndex + 1 > Number(genMonth) ? Number(year) - 1 : Number(year);
  const label = monthName[0].toUpperCase() + monthName.slice(1);

  return {
    slug: `${coveredYear}-${String(monthIndex + 1).padStart(2, "0")}`,
    file,
    title: `${label} ${coveredYear}`,
    generated: `${year}-${genMonth}-${day}`,
  };
}

export function listReports(dir: string = REPORTS_DIR): Report[] {
  let files: string[];
  try {
    files = readdirSync(dir);
  } catch {
    return [];
  }
  return files
    .map(parseReportFilename)
    .filter((r): r is Report => r !== null)
    .sort((a, b) => b.slug.localeCompare(a.slug));
}

/** Maps a slug to a file on disk. Only files returned by listReports can be resolved. */
export function resolveReportFile(dir: string, slug: string): string | null {
  const report = listReports(dir).find((r) => r.slug === slug);
  return report ? join(dir, report.file) : null;
}

export const MIN_PASSWORD_LENGTH = 16;

/**
 * The reports password from the environment, or undefined if it is missing or
 * too short to resist guessing. Undefined keeps the page locked for everyone.
 */
export function configuredPassword(
  value: string | undefined = process.env.REPORTS_PASSWORD,
): string | undefined {
  return value && value.length >= MIN_PASSWORD_LENGTH ? value : undefined;
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

export function passwordMatches(input: unknown, expected: string | undefined): boolean {
  if (!expected || typeof input !== "string" || !input) return false;
  return timingSafeEqual(digest(input), digest(expected));
}

/** Cookie value for a signed-in visitor. Derived from the password, so it cannot be forged without it. */
export function sessionToken(password: string): string {
  return digest(`proxima-reports:${password}`).toString("hex");
}

export function isValidSession(cookie: string | undefined, expected: string | undefined): boolean {
  if (!cookie || !expected) return false;
  return timingSafeEqual(digest(cookie), digest(sessionToken(expected)));
}
