import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual, randomBytes, scryptSync } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/supabase";

const RECIPIENT_COOKIE = "ratil_recipient_session";
const ADMIN_COOKIE = "ratil_admin_session";
const DAY = 60 * 60 * 24;

function sign(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}
export function makeToken(kind: "recipient" | "admin", secret: string) {
  const payload = Buffer.from(JSON.stringify({ kind, exp: Math.floor(Date.now() / 1000) + 60 * DAY })).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}
function validToken(token: string | undefined, kind: "recipient" | "admin", secret: string | undefined) {
  if (!token || !secret) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload, secret);
  const a = Buffer.from(signature), b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try { const data = JSON.parse(Buffer.from(payload, "base64url").toString()); return data.kind === kind && data.exp > Math.floor(Date.now() / 1000); } catch { return false; }
}
export function setRecipientSession(res: NextResponse) {
  res.cookies.set(RECIPIENT_COOKIE, makeToken("recipient", process.env.RECIPIENT_SESSION_SECRET!), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DAY * 60 });
}
export function setAdminSession(res: NextResponse) {
  res.cookies.set(ADMIN_COOKIE, makeToken("admin", process.env.ADMIN_SESSION_SECRET!), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: DAY * 7 });
}
export async function isRecipient() {
  const jar = await cookies();
  return validToken(jar.get(RECIPIENT_COOKIE)?.value, "recipient", process.env.RECIPIENT_SESSION_SECRET);
}
export async function isAdmin() {
  const jar = await cookies();
  return validToken(jar.get(ADMIN_COOKIE)?.value, "admin", process.env.ADMIN_SESSION_SECRET);
}

export function hashAccessCode(code: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(code, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}
export async function verifyRecipientCode(code: string) {
  const { data, error } = await db().from("birthday_settings").select("value").eq("key", "recipient_code_hash").maybeSingle();
  if (error) throw error;
  if (data?.value) {
    const [salt, stored] = String(data.value).split(":");
    if (!salt || !stored) return false;
    const actual = scryptSync(code, salt, 64); const expected = Buffer.from(stored, "hex");
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }
  const expected = process.env.RECIPIENT_ACCESS_CODE || "";
  console.log("verifyRecipientCode - expected:", expected, "code:", code, "match:", !!expected && Buffer.from(code).length === Buffer.from(expected).length);
  const a = Buffer.from(code); const b = Buffer.from(expected);
  return !!expected && a.length === b.length && timingSafeEqual(a, b);
}