import { NextResponse } from "next/server";
import { verifyRecipientCode, makeToken } from "@/lib/auth";
export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log("verify endpoint - raw body:", body);
    const { code } = body;
    const value = String(code || "");
    console.log("verify endpoint - code:", value);
    const isValid = await verifyRecipientCode(value);
    console.log("verify endpoint - isValid:", isValid);
    if (!value || value.length > 128 || !isValid) {
      return NextResponse.json({ error: "Incorrect access code." }, { status: 401 });
    }
    const token = makeToken("recipient", process.env.RECIPIENT_SESSION_SECRET!);
    console.log("verify endpoint - token created");
    const res = NextResponse.json({ ok: true });
    res.cookies.set("ratil_recipient_session", token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 60,
    });
    console.log("verify endpoint - cookie set via res.cookies.set");
    return res;
  } catch (e) {
    console.error("verify endpoint error:", e);
    return NextResponse.json({ error: "Could not verify access." }, { status: 400 });
  }
}