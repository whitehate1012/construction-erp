import { NextResponse } from "next/server";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";
import { getAdminDashboardStats } from "@/lib/mock/data";

export async function GET() {
  const user = await getMockSessionUser();
  if (!requireRole(user, ["ADMIN"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  return NextResponse.json(getAdminDashboardStats());
}
