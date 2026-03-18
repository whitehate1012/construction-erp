import { NextResponse } from "next/server";
import { getMockSessionUser, requireRole } from "@/lib/mock/auth";
import { changeMockUserPassword } from "@/lib/mock/data";

export async function PATCH(request: Request) {
  const user = await getMockSessionUser();
  if (!user || !requireRole(user, ["ADMIN", "SITE_INCHARGE"])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as { currentPassword?: string; newPassword?: string; confirmPassword?: string };

    if (!body.currentPassword || !body.newPassword || !body.confirmPassword) {
      return NextResponse.json({ error: "All password fields are required" }, { status: 400 });
    }

    if (body.newPassword !== body.confirmPassword) {
      return NextResponse.json({ error: "New password and confirm password must match" }, { status: 400 });
    }

    changeMockUserPassword({
      userId: user.id,
      currentPassword: body.currentPassword,
      newPassword: body.newPassword,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Password update failed" }, { status: 400 });
  }
}
