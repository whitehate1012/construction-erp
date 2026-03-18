import { NextResponse } from "next/server";
import { approveMockAttendance } from "@/lib/mock/data";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";

export async function PATCH(request: Request) {
  const user = await getMockSessionUser();
  if (!requireRole(user, ["ADMIN"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const sheet = approveMockAttendance(body.sheet_id);
    return NextResponse.json(sheet);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Approval failed" }, { status: 400 });
  }
}
