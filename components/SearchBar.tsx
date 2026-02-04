"use client";
import { useState, useEffect } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Note } from '@/lib/types';

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.trim().length > 1) {
        setLoading(true);
        try {
          const res = await fetch(`/api/notes/search?q=${encodeURIComponent(query)}`);
          if (res.ok) {
            const data = await res.json();
            setResults(data);
            setShowResults(true);
          }
        } catch (error) {
          console.error("Search failed", error);
        } finally {
          setLoading(false);
        }
      } else {
        setResults([]);
        setShowResults(false);
      }
    }, 300); 

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  return (
    <div className="relative w-full  max-w-md ">
      <div className="relative flex items-center">
        <Search className="absolute left-3 text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Search your notes..."
          className="w-full bg-gray-100 border-none rounded-full py-2 pl-10 pr-10 text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none text-black"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length > 0 && setShowResults(true)}
        />
        {query && (
          <button 
            onClick={() => setQuery("")}
            className="absolute right-3 text-gray-400 hover:text-black"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
          </button>
        )}
      </div>

      {showResults && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setShowResults(false)}></div>
          <div className="absolute top-full mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-2xl z-20 overflow-hidden max-h-96 overflow-y-auto">
            {results.length > 0 ? (
              results.map((note) => (
                <Link 
                  key={note._id} 
                  href={`/notes/${note._id}`}
                  onClick={() => setShowResults(false)}
                  className="block px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-none"
                >
                  <p className="font-semibold text-sm text-black truncate">{note.title}</p>
                  <p className="text-xs text-gray-500 line-clamp-1">{note.content}</p>
                </Link>
              ))
            ) : (
              <div className="px-4 py-8 text-center text-gray-400 text-sm">
                No notes match your search.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}