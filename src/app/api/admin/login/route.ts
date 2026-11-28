import { NextResponse } from "next/server";

import {
  createSessionToken,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  verifyPassword,
} from "@/lib/admin-auth";
import { readStore } from "@/lib/admin-product-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: string };
    const password = (body.password ?? "").trim();

    const store = await readStore();
    const isValid = await verifyPassword(password, store.adminPassword);
    if (!isValid) {
      return NextResponse.json(
        { ok: false, error: "الرقم السري غير صحيح" },
        { status: 401 },
      );
    }

    const token = await createSessionToken();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: "تعذر تسجيل الدخول" },
      { status: 400 },
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
