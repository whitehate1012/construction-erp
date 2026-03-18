import { NextResponse } from "next/server";
import { deleteMockWorker, listMockWorkers, updateMockWorker } from "@/lib/mock/data";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const actor = await getMockSessionUser();
  if (!actor || !requireRole(actor, ["ADMIN", "SITE_INCHARGE", "FOREMAN"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await context.params;
  const targetWorker = listMockWorkers().find((entry) => entry.id === id);
  if (!targetWorker) {
    return NextResponse.json({ error: "Worker not found" }, { status: 404 });
  }

  if (actor.role === "FOREMAN" && targetWorker.foreman_id !== actor.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const worker = updateMockWorker(id, {
    name: typeof body.name === "string" ? body.name.trim() : undefined,
    father_name: typeof body.father_name === "string" ? body.father_name.trim() : undefined,
    phone_number: typeof body.phone_number === "string" ? body.phone_number.trim() : undefined,
    aadhar_card: typeof body.aadhar_card === "string" ? body.aadhar_card.trim() : body.aadhar_card,
    worker_type: typeof body.worker_type === "string" ? body.worker_type.trim() : body.worker_type,
  });

  if (!worker) {
    return NextResponse.json({ error: "Worker not found" }, { status: 404 });
  }

  return NextResponse.json(worker);
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const actor = await getMockSessionUser();
  if (!actor || !requireRole(actor, ["ADMIN", "SITE_INCHARGE", "FOREMAN"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await context.params;
  const targetWorker = listMockWorkers().find((entry) => entry.id === id);
  if (!targetWorker) {
    return NextResponse.json({ error: "Worker not found" }, { status: 404 });
  }

  if (actor.role === "FOREMAN" && targetWorker.foreman_id !== actor.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  deleteMockWorker(id);
  return NextResponse.json({ success: true });
}
