import { NextResponse } from "next/server";
import { getMockSessionUser } from "@/lib/mock/auth";
import { deleteMockAttendanceRecord, getMockRecordsBySheet, getMockSheetsForUser, updateMockAttendanceRecord } from "@/lib/mock/data";

export async function GET(request: Request) {
  const user = await getMockSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const sheetId = new URL(request.url).searchParams.get("sheet_id");
  if (!sheetId) {
    return NextResponse.json({ error: "sheet_id is required" }, { status: 400 });
  }

  const allowed = getMockSheetsForUser(user).some((sheet) => sheet.id === sheetId);
  if (!allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(getMockRecordsBySheet(sheetId));
}

export async function PATCH(request: Request) {
  const user = await getMockSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      record_id?: string;
      x_value?: number;
      y_value?: number;
      present?: boolean;
    };

    if (!body.record_id) {
      return NextResponse.json({ error: "record_id is required" }, { status: 400 });
    }

    if ((body.x_value !== undefined && typeof body.x_value !== "number") || (body.y_value !== undefined && typeof body.y_value !== "number")) {
      return NextResponse.json({ error: "x_value and y_value must be numbers" }, { status: 400 });
    }

    const updated = updateMockAttendanceRecord({
      record_id: body.record_id,
      x_value: body.x_value,
      y_value: body.y_value,
      present: body.present,
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update attendance record" },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request) {
  const user = await getMockSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as { record_id?: string };
    if (!body.record_id) {
      return NextResponse.json({ error: "record_id is required" }, { status: 400 });
    }

    const deleted = deleteMockAttendanceRecord(body.record_id);
    return NextResponse.json(deleted);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete attendance record" },
      { status: 400 },
    );
  }
}
