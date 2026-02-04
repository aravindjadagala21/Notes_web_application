import { NextResponse } from 'next/server';
import { serialize } from 'cookie';

export async function POST() {
  const cookie = serialize('auth_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    expires: new Date(0), // Sets expiration to the past to delete it
    path: '/',
  });

  const response = NextResponse.json({ message: "Logged out" });
  response.headers.set('Set-Cookie', cookie);
  return response;
}