import { NextResponse } from "next/server";
import { listMockUsers } from "@/lib/mock/data";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";
import type { UserRole } from "@/lib/types";

export async function GET(request: Request) {
  const user = await getMockSessionUser();
  if (!requireRole(user, ["ADMIN", "SITE_INCHARGE"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const role = new URL(request.url).searchParams.get("role") as UserRole | null;
  return NextResponse.json(listMockUsers(role ?? undefined));
}
