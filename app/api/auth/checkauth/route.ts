import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/db/connectDB';
import { User } from '@/lib/db/models/Users';

export async function GET() {
  try {
    const cookieStore = await cookies();
    console.log(cookieStore)
    const token = cookieStore.get('auth_token')?.value;
    console.log("for check the user is authenticated or not...........")
    console.log("the token is ",token)
    if (!token) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    // Verify the token
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET as string);

    await connectDB();
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    return NextResponse.json({ authenticated: true, user });
  } catch (error) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}