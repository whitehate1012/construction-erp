import { NextResponse } from "next/server";
import { deleteMockUser, updateMockUser } from "@/lib/mock/data";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const actor = await getMockSessionUser();
  if (!actor || !requireRole(actor, ["ADMIN", "SITE_INCHARGE", "FOREMAN"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await context.params;

  if (actor.role !== "ADMIN" && actor.id !== id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const user = updateMockUser(id, {
    name: body.name,
    father_name: body.father_name,
    phone: body.phone,
    photo_url: body.photo_url,
    password: actor.role === "ADMIN" ? body.password : undefined,
    site_id: actor.role === "FOREMAN" ? undefined : body.site_id,
    parent_id: actor.role === "FOREMAN" ? undefined : body.parent_id,
    username: actor.role === "FOREMAN" ? undefined : body.username,
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json(user);
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const actor = await getMockSessionUser();
  if (!requireRole(actor, ["ADMIN", "SITE_INCHARGE"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await context.params;

  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  if (actor.role === "ADMIN" && actor.id === id) {
    return NextResponse.json({ error: "Admin cannot delete own account" }, { status: 400 });
  }

  deleteMockUser(id);
  return NextResponse.json({ success: true });
}
