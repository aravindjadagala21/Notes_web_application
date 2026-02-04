"use client";
import NoteForm from '@/components/NoteForm';
import { useRouter } from 'next/navigation';
import { NoteFormData, ApiResponse } from '@/lib/types'

export default function CreateNote() {
  const router = useRouter();

  const handleCreate = async (payload: NoteFormData) => {
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      const result: ApiResponse = await res.json();
      
      alert(result.message);

      if (res.ok) {
        router.push('/');
        router.refresh(); 
      }
    } catch (error) {
      alert("Failed to connect to the server");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold max-w-3xl mx-auto mb-6">Create New Note</h1>
      <NoteForm onSave={handleCreate} />
    </div>
  );
}