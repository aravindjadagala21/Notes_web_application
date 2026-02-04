import { NextResponse, NextRequest } from 'next/server';
import { connectDB } from '@/lib/db/connectDB';
import Note from '@/lib/db/models/Note';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

interface RouteParams {
  params: Promise<{ id: string }>;
}

async function getUserIdFromToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    return decoded.userId;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    await connectDB();
    const userId = await getUserIdFromToken();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { id } = await params;

    const note = await Note.findOne({ _id: id, userId });

    if (!note) {
      return NextResponse.json({ message: "Note not found" }, { status: 404 });
    }

    return NextResponse.json(note);
  } catch (error) {
    console.error("GET Note Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    await connectDB();
    const userId = await getUserIdFromToken();
    if (!userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const { title, content } = await req.json();

    const note = await Note.findOne({ _id: id, userId });
    if (!note) return NextResponse.json({ message: "Note not found" }, { status: 404 });

    const trimmedTitle = title?.trim();
    const hasTitleChanged = trimmedTitle !== undefined && trimmedTitle !== note.title;
    const hasContentChanged = content !== undefined && content !== note.content;

    if (!hasTitleChanged && !hasContentChanged) {
      return NextResponse.json({ message: "No changes detected" }, { status: 200 });
    }

    if (trimmedTitle === "") {
      return NextResponse.json({ message: "Title cannot be empty" }, { status: 400 });
    }

    if (hasTitleChanged) note.title = trimmedTitle;
    if (hasContentChanged) note.content = content;

    await note.save();

    return NextResponse.json({ message: "Note updated successfully" });
  } catch (error) {
    return NextResponse.json({ message: "Update failed" }, { status: 500 });
  }
}
export async function DELETE(req: Request, { params }: RouteParams) {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };

    const { id } = await params;

    const deletedNote = await Note.findOneAndDelete({ 
      _id: id, 
      userId: decoded.userId 
    });

    if (!deletedNote) {
      return NextResponse.json(
        { message: "Note not found or you do not have permission" }, 
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Note deleted successfully" }, { status: 200 });

  } catch (error) {
    console.error("DELETE_ROUTE_ERROR:", error);
    return NextResponse.json(
      { message: "Internal Server Error" }, 
      { status: 500 }
    );
  }
}