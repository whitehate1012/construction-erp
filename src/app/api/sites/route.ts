import { NextResponse } from "next/server";
import { createMockSite, listMockSites } from "@/lib/mock/data";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";

export async function GET() {
  const user = await getMockSessionUser();
  if (!user || !requireRole(user, ["ADMIN", "SITE_INCHARGE", "FOREMAN"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const sites = listMockSites();
  if (user.role === "SITE_INCHARGE" || user.role === "FOREMAN") {
    return NextResponse.json(sites.filter((site) => site.id === user.site_id));
  }

  return NextResponse.json(sites);
}

export async function POST(request: Request) {
  const user = await getMockSessionUser();
  if (!requireRole(user, ["ADMIN"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await request.json();
  const site = createMockSite(body);
  return NextResponse.json(site, { status: 201 });
}
