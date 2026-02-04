import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { connectDB } from '@/lib/db/connectDB';
import Note from '@/lib/db/models/Note';
import jwt from 'jsonwebtoken';
import NoteCard from '@/components/NoteCard'; 
import Navbar from '@/components/navbar';
export default async function HomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;

  if (!token) redirect('/login');

  let notes = [];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    
    await connectDB();
    notes = await Note.find({ userId: decoded.userId })
      .sort({ updatedAt: -1 })
      .lean();
  } catch (error) {
    redirect('/login');
  }

  return (
    <>
     <Navbar/>
    <div className="p-8 max-w-5xl mx-auto">
     
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {notes.map((note: any) => (
          <NoteCard key={note._id.toString()} note={JSON.parse(JSON.stringify(note))} />
        ))}
        
        {notes.length === 0 && (
          <div className="col-span-full py-20 text-center border-2 border-dashed rounded-2xl">
            <p className="text-gray-400">Your notebook is empty.</p>
          </div>
        )}
      </div>
    </div>
    </>
  );
}