import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connectDB';
import { User } from '@/lib/db/models/Users';
import bcrypt from 'bcryptjs';
import jwt from  'jsonwebtoken'
import { serialize } from 'cookie';

export async function POST(req: Request) {
  try {
    await connectDB();
    const { emailOrUsername, password } = await req.json();

    console.log("the data we get is ",emailOrUsername,password)
  const user = await User.findOne({ email: emailOrUsername });

if (!user) {
  return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
}
console.log('user',user)
// Check if the typed password matches the stored hash
const isMatch = await bcrypt.compare(password, user.password);
console.log(password,user.password)
console.log("the password matching is ",isMatch)
if (!isMatch) {
  return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
}
    // 3. Create JWT Token
    const token = jwt.sign(
  { userId: user._id, email: user.email },
  process.env.JWT_SECRET!,
  { expiresIn: '7d' }
);

    // 4. Set Secure Cookie
const cookie = serialize('auth_token', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 604800,
  path: '/',
});


  const response = NextResponse.json({ message: "Login successful" });
response.headers.set('Set-Cookie', cookie);
return response;
  } catch (error: any) {
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}