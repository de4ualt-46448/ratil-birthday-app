import { NextResponse } from "next/server";
import { makeToken } from "@/lib/auth";
import { timingSafeEqual } from "node:crypto";
export async function POST(req: Request) {
  try {
    const { secret } = await req.json();
    const expected = process.env.ADMIN_SECRET || "";
    const a = Buffer.from(String(secret || ""));
    const b = Buffer.from(expected);
    if (!expected || a.length !== b.length || !timingSafeEqual(a, b)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const token = makeToken("admin", process.env.ADMIN_SESSION_SECRET!);
    const res = NextResponse.json({ ok: true });
    res.cookies.set("ratil_admin_session", token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (e) {
    console.error("admin login error:", e);
    return NextResponse.json({ error: "Could not sign in." }, { status: 400 });
  }
}