"use client";
import NoteForm from '@/components/NoteForm';
import { useEffect, useState, use } from 'react';
import { Note, ApiResponse } from '@/lib/types';
import { useRouter } from 'next/navigation';

interface EditNoteProps {
  params: Promise<{ id: string }>;
}

export default function EditNote({ params }: EditNoteProps) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchNote = async () => {
  try {
    const res = await fetch(`/api/notes/${id}`);
    
    if (!res.ok) {
      // Logic for better error messaging
      const errorBody = await res.json().catch(() => ({})); 
      console.error(`Status: ${res.status}`, errorBody);

      if (res.status === 401) {
        alert("Session expired. Redirecting to login...");
        router.push('/login');
        return;
      }
      
      throw new Error(errorBody.message || "Failed to fetch note");
    }

    const data: Note = await res.json();
    setNote(data);
  } catch (err: any) {
    console.error("Fetch Error:", err.message);
  } finally {
    setLoading(false);
  }
};
    if (id) fetchNote();
  }, [id, router]);

  const handleUpdate = async (payload: { title: string; content: string }) => {
    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const result: ApiResponse = await res.json();
      alert(result.message);
      
      if (res.ok) {
        router.refresh(); 
      }
    } catch (error) {
      alert("An error occurred while saving.");
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-screen bg-white">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
      <p className="ml-3 text-gray-500">Retrieving note...</p>
    </div>
  );

  if (!note) return (
    <div className="p-8 text-center">
      <p className="text-red-500">Note not found or access denied.</p>
    </div>
  );

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <header className="mb-6">
        <button 
          onClick={() => router.push('/')}
          className="text-sm text-gray-500 hover:text-black transition-colors"
        >
          ← Back to Dashboard
        </button>
        <h1 className="text-2xl font-bold mt-2">Edit Note</h1>
      </header>
      
      <NoteForm initialData={note} onSave={handleUpdate} />
    </div>
  );
}