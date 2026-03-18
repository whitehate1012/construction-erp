import { NextResponse } from "next/server";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";
import { getSiteInchargeDashboardStats } from "@/lib/mock/data";

export async function GET() {
  const user = await getMockSessionUser();
  if (!user || !requireRole(user, ["SITE_INCHARGE"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  return NextResponse.json(getSiteInchargeDashboardStats(user));
}
