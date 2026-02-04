import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connectDB';
import Note from '@/lib/db/models/Note';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export async function POST(req: Request) {
  try {
    await connectDB();
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    const { title, content } = await req.json();

    if (!title?.trim()) {
      return NextResponse.json({ message: "Title is required" }, { status: 400 });
    }

    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
    
    const recentNoteCount = await Note.countDocuments({
      userId: decoded.userId,
      createdAt: { $gte: oneMinuteAgo }
    });

    if (recentNoteCount >= 5) {
      return NextResponse.json({ 
        message: "Rate limit exceeded. Max 5 notes per minute." 
      }, { status: 429 }); 
    }

    const newNote = await Note.create({
      title: title.trim(),
      content: content || "",
      userId: decoded.userId
    });

    return NextResponse.json({ 
      message: "Note created successfully", 
      id: newNote._id 
    }, { status: 201 });

  } catch (error) {
    return NextResponse.json({ message: "Server error or invalid token" }, { status: 500 });
  }
}