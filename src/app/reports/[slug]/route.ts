import { readFile } from "node:fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { REPORTS_COOKIE, REPORTS_DIR, configuredPassword, isValidSession, resolveReportFile } from "@/lib/reports";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const cookie = req.cookies.get(REPORTS_COOKIE)?.value;
  if (!isValidSession(cookie, configuredPassword())) {
    return NextResponse.redirect(new URL("/reports", req.url));
  }

  const { slug } = await params;
  const path = resolveReportFile(REPORTS_DIR, slug);
  if (!path) {
    return new NextResponse("Not found", { status: 404 });
  }

  const pdf = await readFile(path);
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="proxima-analytics-${slug}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
