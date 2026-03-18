import { NextResponse } from "next/server";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";
import { getMockSIAttendanceByDate, listMockSIAttendanceEntries } from "@/lib/mock/data";

export async function GET(request: Request) {
  const user = await getMockSessionUser();
  if (!requireRole(user, ["ADMIN"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const params = new URL(request.url).searchParams;
  const date = params.get("date");
  const siteId = params.get("site_id");
  const from = params.get("from");
  const to = params.get("to");
  const siUserId = params.get("si_user_id");

  if (date) {
    return NextResponse.json(getMockSIAttendanceByDate(date, siteId));
  }

  return NextResponse.json(
    listMockSIAttendanceEntries({
      site_id: siteId,
      si_user_id: siUserId,
      from,
      to,
    }),
  );
}
