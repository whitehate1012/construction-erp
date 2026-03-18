import { NextResponse } from "next/server";
import { attachMockSession, validateMockCredentials } from "@/lib/mock/auth";
import { getRoleRedirectPath } from "@/lib/utils";

export async function POST(request: Request) {
  const body = await request.json();
  const username = String(body.username ?? "").trim();
  const password = String(body.password ?? "").trim();

  const user = validateMockCredentials(username, password);

  if (!user) {
    return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
  }

  const redirectUrl = getRoleRedirectPath(user.role);
  const response = NextResponse.json({ user, redirectTo: redirectUrl });
  attachMockSession(response, user);
  return response;
}
