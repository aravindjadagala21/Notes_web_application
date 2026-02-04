import { NextResponse } from 'next/server';
import { serialize } from 'cookie';

export async function POST() {
  try {
    const cookie = serialize('auth_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      expires: new Date(0),
      path: '/',
    });

    const response = NextResponse.json({ 
      message: "Logged out successfully" 
    });

    response.headers.set('Set-Cookie', cookie);
    
    return response;
  } catch (error) {
    return NextResponse.json(
      { message: "Logout failed" }, 
      { status: 500 }
    );
  }
}