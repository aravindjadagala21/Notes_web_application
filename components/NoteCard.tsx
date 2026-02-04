"use client";
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function NoteCard({ note }: { note: any }) {
  const router = useRouter();

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault(); 
    e.stopPropagation();

    if (!confirm("Are you sure you want to delete this note?")) return;

    try {
      const res = await fetch(`/api/notes/${note._id}`, { method: 'DELETE' });
      if (res.ok) {
        router.refresh(); 
      } else {
        const error = await res.json();
        alert(error.message || "Delete failed");
      }
    } catch (err) {
      alert("Network error occurred");
    }
  };

  return (
    <Link href={`/notes/${note._id}`} className="group relative">
      <div className="p-5 border rounded-xl hover:shadow-md bg-white transition-all h-full">
        <div className="flex justify-between items-start">
          <h2 className="font-semibold text-xl truncate pr-8 text-black">{note.title}</h2>
          <button
            onClick={handleDelete}
            className="text-gray-400 hover:text-red-600 transition-colors p-1"
          >
            <Trash2 size={18} />
          </button>
        </div>
        <p className="text-gray-500 line-clamp-2 mt-2">{note.content}</p>
        <div className="mt-4 text-[10px] text-gray-400 uppercase tracking-wider">
          {new Date(note.updatedAt).toLocaleDateString()}
        </div>
      </div>
    </Link>
  );
}