"use client";
import { useState, useEffect } from 'react';
import { NoteFormProps, NoteFormData } from '@/lib/types';

export default function NoteForm({ initialData, onSave }: NoteFormProps) {
  const [data, setData] = useState<NoteFormData>({
    title: initialData?.title || "",
    content: initialData?.content || ""
  });

  useEffect(() => {
    if (initialData) {
      setData({
        title: initialData.title || "",
        content: initialData.content || ""
      });
    }
  }, [initialData]);
  const isChanged = 
    data.title.trim() !== (initialData?.title?.trim() ?? "") || 
    data.content.trim() !== (initialData?.content?.trim() ?? "");

  const handleSubmit = async () => {
    const trimmedTitle = data.title.trim();
    if (!trimmedTitle) return alert("Title is required");
    
    if (!isChanged) {
      alert("No changes happened");
      return;
    }

    await onSave({
      title: trimmedTitle,
      content: data.content
    });
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white shadow-sm border rounded-2xl space-y-6 text-black">
      <input
        className="w-full text-4xl font-bold border-b pb-2 outline-none focus:border-blue-500 transition-colors"
        placeholder="Note Title"
        value={data.title}
        onChange={(e) => setData({ ...data, title: e.target.value })}
      />
      <textarea
        className="w-full h-96 text-lg leading-relaxed outline-none resize-none"
        placeholder="Start typing your thoughts..."
        value={data.content}
        onChange={(e) => setData({ ...data, content: e.target.value })}
      />
      <div className="flex justify-end">
        <button 
          onClick={handleSubmit}
          className="bg-black text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 transition-colors"
        >
          Save Note
        </button>
      </div>
    </div>
  );
}