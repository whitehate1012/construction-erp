import { NextResponse } from "next/server";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";
import { submitMockAttendance } from "@/lib/mock/data";
import { X_MAX, Y_MAX } from "@/lib/constants";

export async function POST(request: Request) {
  const user = await getMockSessionUser();
  if (!user || !requireRole(user, ["FOREMAN"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const records = Array.isArray(body.records) ? body.records : [];

    for (const record of records) {
      if (record.x_value < 0 || record.x_value > X_MAX || record.y_value < 0 || record.y_value > Y_MAX) {
        return NextResponse.json({ error: "X or Y value out of range." }, { status: 400 });
      }

      if (record.present && record.x_value === 0 && record.y_value === 0) {
        return NextResponse.json({ error: "You cannot submit this attendance. A present worker has X=0 and Y=0. Please enter X or Y above 0." }, { status: 400 });
      }
    }

    const result = submitMockAttendance({
      foremanId: user.id,
      siteId: user.site_id ?? "",
      date: body.date,
      in_time: body.in_time ?? null,
      out_time: body.out_time ?? null,
      records,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Submit failed" }, { status: 400 });
  }
}
