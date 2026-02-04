import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import redis from "@/lib/redis";
import {
  verifyRefreshToken,
  signAccessToken,
} from "@/lib/jwt";

export async function POST(req:NextRequest) {
  const cookieStore = await cookies();
  console.log('refresh token..',req.cookies.get('refreshToken'))
  console.log("cookie store ....",cookieStore)
  const refreshToken = cookieStore.get("refreshToken")?.value;
  console.log("inside the refreshToken url...",refreshToken)
  if (!refreshToken) {
    return NextResponse.json(
      { error: "No refresh token" },
      { status: 401 }
    );
  }

  try {
    const payload = verifyRefreshToken(refreshToken);
    console.log(payload)
    const stored = await redis.get(`refresh:${payload.userId}`);
    if (stored !== refreshToken) {
      return NextResponse.json(
        { error: "Refresh token reuse detected" },
        { status: 401 }
      );
    }

    const newAccessToken = signAccessToken({
      userId: payload.userId,
      role: payload.role,
    });

    const res = NextResponse.json({ success: true });

    // ✅ Set access token as HTTP-only cookie
    res.cookies.set("accessToken", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 15, // 15 minutes
    });
    console.log("new acess token",newAccessToken)
    return res;
  } catch {
    return NextResponse.json(
      { error: "Invalid refresh token" },
      { status: 401 }
    );
  }
}
