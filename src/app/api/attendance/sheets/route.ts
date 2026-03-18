import { NextResponse } from "next/server";
import { getMockSessionUser } from "@/lib/mock/auth";
import { getMockSheetsForUser, listMockSheets } from "@/lib/mock/data";
import type { AttendanceStatus } from "@/lib/types";

export async function GET(request: Request) {
  const user = await getMockSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const params = new URL(request.url).searchParams;
  const sheets = listMockSheets({
    status: params.get("status") as AttendanceStatus | null,
    site_id: params.get("site_id"),
    foreman_id: params.get("foreman_id"),
    date: params.get("date"),
    from: params.get("from"),
    to: params.get("to"),
  });

  const allowedIds = new Set(getMockSheetsForUser(user).map((sheet) => sheet.id));
  return NextResponse.json(sheets.filter((sheet) => allowedIds.has(sheet.id)));
}
