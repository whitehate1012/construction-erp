import { NextResponse } from "next/server";
import { createMockUser } from "@/lib/mock/data";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";

export async function POST(request: Request) {
  const actor = await getMockSessionUser();
  if (!requireRole(actor, ["ADMIN", "SITE_INCHARGE"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const user = createMockUser(body);
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Create failed" }, { status: 400 });
  }
}
