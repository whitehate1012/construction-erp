import { NextResponse } from "next/server";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";
import { reviewMockAttendance } from "@/lib/mock/data";

export async function PATCH(request: Request) {
  const user = await getMockSessionUser();
  if (!requireRole(user, ["SITE_INCHARGE"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const sheet = reviewMockAttendance({ ...body, reviewedBy: user });
    return NextResponse.json(sheet);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Review failed" }, { status: 400 });
  }
}
