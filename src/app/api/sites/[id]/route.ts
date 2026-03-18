import { NextResponse } from "next/server";
import { deleteMockSite, updateMockSite } from "@/lib/mock/data";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getMockSessionUser();
  if (!requireRole(user, ["ADMIN"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const site = updateMockSite(id, body);

  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  return NextResponse.json(site);
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getMockSessionUser();
  if (!requireRole(user, ["ADMIN"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await context.params;

  try {
    deleteMockSite(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Delete failed" }, { status: 400 });
  }
}
