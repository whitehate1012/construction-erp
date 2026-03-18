import { NextResponse } from "next/server";
import { createMockWorker, listMockWorkers } from "@/lib/mock/data";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";

export async function GET(request: Request) {
  const actor = await getMockSessionUser();
  if (!requireRole(actor, ["ADMIN", "SITE_INCHARGE", "FOREMAN"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const params = new URL(request.url).searchParams;
  return NextResponse.json(
    listMockWorkers({
      foreman_id: params.get("foreman_id"),
      site_id: params.get("site_id"),
    }),
  );
}

export async function POST(request: Request) {
  const actor = await getMockSessionUser();
  if (!actor || !requireRole(actor, ["ADMIN", "SITE_INCHARGE", "FOREMAN"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await request.json();

  const name = String(body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Worker name is required" }, { status: 400 });
  }

  const worker = createMockWorker({
    name,
    father_name: body.father_name,
    phone_number: body.phone_number,
    aadhar_card: body.aadhar_card,
    worker_type: body.worker_type,
    foreman_id: actor.role === "FOREMAN" ? actor.id : String(body.foreman_id ?? "").trim(),
    site_id: actor.role === "FOREMAN" ? actor.site_id ?? "" : String(body.site_id ?? "").trim(),
  });

  if (!worker.foreman_id || !worker.site_id) {
    return NextResponse.json({ error: "foreman_id and site_id are required" }, { status: 400 });
  }

  return NextResponse.json(worker, { status: 201 });
}
