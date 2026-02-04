import { NextRequest, NextResponse } from "next/server";
import redis from "@/lib/redis";
import bcrypt from "bcrypt";

export async function POST(req: NextRequest) {
  const { email, otp } = await req.json();

  if (!email || !otp) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const key = `otp:${email}`;
  const data = await redis.get(key);

  if (!data) {
    return NextResponse.json({ error: "OTP expired" }, { status: 400 });
  }

  const parsed = JSON.parse(data);

  if (parsed.attempts >= 5) {
    await redis.del(key);
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  }

  if (Date.now() > parsed.expiresAt) {
    await redis.del(key);
    return NextResponse.json({ error: "OTP expired" }, { status: 400 });
  }

  const isValid = await bcrypt.compare(otp, parsed.otpHash);

  if (!isValid) {
    parsed.attempts += 1;
    await redis.set(key, JSON.stringify(parsed), "EX", 300);
    return NextResponse.json({ error: "Invalid OTP" }, { status: 400 });
  }

  // ✅ VERIFIED
  await redis.del(key);
  await redis.set(`email_verified:${email}`, "true", "EX", 900); // 15 min

  return NextResponse.json({ message: "Email verified" });
}
