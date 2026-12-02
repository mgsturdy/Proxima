// Run with: node --test src/lib/reports.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  parseReportFilename,
  listReports,
  resolveReportFile,
  passwordMatches,
  sessionToken,
  isValidSession,
} from "./reports.ts";

test("parses a monthly report filename", () => {
  assert.deepEqual(parseReportFilename("2026-12-01-november-monthly-analytics.pdf"), {
    slug: "2026-11",
    file: "2026-12-01-november-monthly-analytics.pdf",
    title: "November 2026",
    generated: "2026-12-01",
  });
});

test("a December report generated in January belongs to the previous year", () => {
  const r = parseReportFilename("2027-01-04-december-monthly-analytics.pdf");
  assert.equal(r.title, "December 2026");
  assert.equal(r.slug, "2026-12");
});

test("ignores non-monthly documents and non-PDF files", () => {
  assert.equal(parseReportFilename("2026-05-26-scope-pricing-items-6-9.pdf"), null);
  assert.equal(parseReportFilename("2026-04-10-week1-analytics.pdf"), null);
  assert.equal(parseReportFilename("2026-12-01-november-monthly-analytics.md"), null);
  assert.equal(parseReportFilename("2026-12-01-smarch-monthly-analytics.pdf"), null);
});

function fixtureDir() {
  const dir = mkdtempSync(join(tmpdir(), "reports-"));
  for (const f of [
    "2026-11-04-september-monthly-analytics.pdf",
    "2026-11-04-october-monthly-analytics.pdf",
    "2026-12-01-november-monthly-analytics.pdf",
    "2026-12-01-november-monthly-analytics.md",
    "2026-05-26-scope-pricing-items-6-9.pdf",
  ]) {
    writeFileSync(join(dir, f), "x");
  }
  return dir;
}

test("lists only monthly reports, newest period first", () => {
  const titles = listReports(fixtureDir()).map((r) => r.title);
  assert.deepEqual(titles, ["November 2026", "October 2026", "September 2026"]);
});

test("lists nothing when the directory is missing", () => {
  assert.deepEqual(listReports("/nonexistent/dir"), []);
});

test("resolves a slug to a file path, and rejects unknown or unsafe slugs", () => {
  const dir = fixtureDir();
  assert.equal(
    resolveReportFile(dir, "2026-11"),
    join(dir, "2026-12-01-november-monthly-analytics.pdf"),
  );
  assert.equal(resolveReportFile(dir, "2025-01"), null);
  assert.equal(resolveReportFile(dir, "../../etc/passwd"), null);
  assert.equal(resolveReportFile(dir, "2026-05-26-scope-pricing-items-6-9"), null);
});

test("password check is exact and fails closed when unset", () => {
  assert.equal(passwordMatches("hunter2", "hunter2"), true);
  assert.equal(passwordMatches("hunter", "hunter2"), false);
  assert.equal(passwordMatches("", ""), false);
  assert.equal(passwordMatches("anything", undefined), false);
  assert.equal(passwordMatches(undefined, "hunter2"), false);
});

test("session token is derived from the password and not guessable as a constant", () => {
  const token = sessionToken("hunter2");
  assert.match(token, /^[0-9a-f]{64}$/);
  assert.notEqual(token, sessionToken("hunter3"));
  assert.equal(isValidSession(token, "hunter2"), true);
  assert.equal(isValidSession("authenticated", "hunter2"), false);
  assert.equal(isValidSession(undefined, "hunter2"), false);
  assert.equal(isValidSession(token, undefined), false);
  // Changing the password invalidates existing sessions.
  assert.equal(isValidSession(token, "new-password"), false);
});

test("a missing or short configured password disables the page entirely", async () => {
  const { configuredPassword } = await import("./reports.ts");
  assert.equal(configuredPassword(undefined), undefined);
  assert.equal(configuredPassword(""), undefined);
  assert.equal(configuredPassword("short-pass"), undefined);
  assert.equal(configuredPassword("a-long-random-passphrase"), "a-long-random-passphrase");
});
