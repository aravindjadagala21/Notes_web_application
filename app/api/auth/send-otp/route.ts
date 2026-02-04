import { NextRequest, NextResponse } from "next/server";
import redis from "@/lib/redis";
import bcrypt from "bcrypt";

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: NextRequest) {
  const { email } = await req.json();

  if (!email) {
    return NextResponse.json({ error: "Email required" }, { status: 400 });
  }

  const key = `otp:${email}`;

  const existing = await redis.get(key);
  if (existing) {
    return NextResponse.json(
      { error: "OTP already sent. Try later." },
      { status: 429 }
    );
  }

  const otp = generateOTP();
  const otpHash = await bcrypt.hash(otp, 10);

  const payload = {
    otpHash,
    expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
    attempts: 0,
  };

  await redis.set(key, JSON.stringify(payload), "EX", 300);


  
  // TODO: send email



  console.log("OTP for", email, "=>", otp);

  return NextResponse.json({ message: "OTP sent" });
}
