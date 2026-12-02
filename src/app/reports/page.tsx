import type { Metadata } from "next";
import { cookies } from "next/headers";
import { REPORTS_COOKIE, configuredPassword, isValidSession, listReports } from "@/lib/reports";
import ReportsLoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Website Reports — Proxima",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default async function ReportsPage() {
  const cookie = (await cookies()).get(REPORTS_COOKIE)?.value;
  const signedIn = isValidSession(cookie, configuredPassword());
  const reports = signedIn ? listReports() : [];

  return (
    <section className="min-h-screen bg-proxima-black text-proxima-offwhite px-6 pt-40 pb-24">
      <div className="max-w-2xl mx-auto">
        <p className="font-mono text-xs uppercase tracking-widest text-proxima-offwhite/50 mb-4">
          proxima.health
        </p>
        <h1 className="font-serif text-4xl md:text-5xl mb-4">Website reports</h1>
        <p className="font-sans text-proxima-offwhite/60 mb-16">
          Monthly traffic and conversion reports. A new one is added in the first days of each month.
        </p>

        {!signedIn ? (
          <ReportsLoginForm />
        ) : reports.length === 0 ? (
          <p className="font-sans text-proxima-offwhite/60">No reports yet.</p>
        ) : (
          <ul className="divide-y divide-proxima-offwhite/10 border-y border-proxima-offwhite/10">
            {reports.map((report, i) => (
              <li key={report.slug}>
                <a
                  href={`/reports/${report.slug}`}
                  target="_blank"
                  rel="noopener"
                  className="flex items-baseline justify-between gap-6 py-5 group"
                >
                  <span className="font-serif text-xl group-hover:underline underline-offset-4">
                    {report.title}
                    {i === 0 && (
                      <span className="ml-3 align-middle font-mono text-[10px] uppercase tracking-widest text-proxima-black bg-proxima-offwhite px-2 py-1">
                        Latest
                      </span>
                    )}
                  </span>
                  <span className="font-mono text-xs text-proxima-offwhite/50 whitespace-nowrap">
                    PDF · {formatDate(report.generated)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
