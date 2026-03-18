import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import type { User } from "@/lib/types";
import { getMockUserById, getMockUserByUsername, sanitizeUser } from "@/lib/mock/data";

export const MOCK_SESSION_COOKIE = "construction-erp-mock-session";
export const MOCK_ROLE_COOKIE = "construction-erp-mock-role";

export function validateMockCredentials(username: string, password: string) {
  const user = getMockUserByUsername(username);
  if (!user || user.password !== password) {
    return null;
  }

  return sanitizeUser(user);
}

export function attachMockSession(response: NextResponse, user: User) {
  response.cookies.set(MOCK_SESSION_COOKIE, user.id, { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" });
  response.cookies.set(MOCK_ROLE_COOKIE, user.role, { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" });
}

export function clearMockSession(response: NextResponse) {
  response.cookies.set(MOCK_SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: 0 });
  response.cookies.set(MOCK_ROLE_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: 0 });
}

export function getMockSessionFromRequest(request: NextRequest) {
  const userId = request.cookies.get(MOCK_SESSION_COOKIE)?.value;
  if (!userId) return null;
  return getMockUserById(userId);
}

export async function getMockSessionUser() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(MOCK_SESSION_COOKIE)?.value;
  if (!userId) return null;
  return getMockUserById(userId);
}

export function requireRole(user: User | null, allowedRoles: User["role"][]) {
  return !!user && allowedRoles.includes(user.role);
}
