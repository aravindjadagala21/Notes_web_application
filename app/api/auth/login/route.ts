import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import User from "@/lib/db/models/User";
import { connectDB } from "@/lib/db/connectDB";
import redis from "@/lib/redis";
import { signAccessToken, signRefreshToken } from "@/lib/jwt";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    console.log("inside the login page...")
    const body = await req.json();
    const { emailOrUsername, password } = body;
    console.log(emailOrUsername,password)
    if (!emailOrUsername || !password) {
      return NextResponse.json(
        { error: "Email/Username and password are required" },
        { status: 400 }
      );
    }

    const user = await User.findOne({
      $or: [
        { email: emailOrUsername },
        { name: emailOrUsername },
      ],
      isDeleted: false,
      status: "active",
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }
console.log("password.....")
    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );
    console.log("password validated..",isPasswordValid)
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const payload = {
      userId: user._id.toString(),
      role: user.role,
    };

    const accessToken = signAccessToken(payload);     // 15 min
    const refreshToken = signRefreshToken({           // 7 days
      userId: payload.userId,
    });

    await redis.set(
      `refresh:${payload.userId}`,
      refreshToken,
      "EX",
      7 * 24 * 60 * 60
    );

    const response = NextResponse.json({
      success: true,
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
response.cookies.set("accessToken", accessToken, {
      httpOnly: true,
      secure:
     process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 15 * 60, // 15 min
    });

    response.cookies.set("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
