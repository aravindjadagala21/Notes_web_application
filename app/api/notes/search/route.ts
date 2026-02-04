import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connectDB';
import Note from '@/lib/db/models/Note';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export async function GET(req: Request) {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };

    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q');

    if (!q || q.trim() === "") {
      return NextResponse.json({ error: "Search query cannot be empty" }, { status: 400 });
    }

    const normalizedQuery = q.trim();

    const searchRegex = new RegExp(normalizedQuery, 'i');

    const results = await Note.find({
      userId: decoded.userId,
      $or: [
        { title: { $regex: searchRegex } },
        { content: { $regex: searchRegex } }
      ]
    }).sort({ updatedAt: -1 });

    return NextResponse.json(results);

  } catch (error) {
    console.error("Search Error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}