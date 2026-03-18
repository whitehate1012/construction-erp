import { NextResponse } from "next/server";
import { clearMockSession } from "@/lib/mock/auth";

export async function POST() {
  const response = NextResponse.json({ success: true });
  clearMockSession(response);
  return response;
}
