import { NextResponse } from "next/server";
import redis from "@/lib/redis";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
export async function POST(){
    try{
        const cookieStore =await cookies()
        const refreshToken = cookieStore.get("refreshToken")?.value
        if(refreshToken){
            const payload = jwt.verify(refreshToken,process.env.REFRESH_TOKEN_SECRET!)as { userId: string };
            await redis.del(`refresh:${payload.userId}`);
        }
        const response = NextResponse.json({ success: true });

    response.cookies.set("accessToken", "", {
      httpOnly: true,
      maxAge: 0,
      path: "/",
    });

    response.cookies.set("refreshToken", "", {
      httpOnly: true,
      maxAge: 0,
      path: "/",
    });

    return response;
    }catch (error) {
      console.log(error)
    return NextResponse.json(
      { message: "Logout failed" },
      { status: 500 }
    );
  }

}