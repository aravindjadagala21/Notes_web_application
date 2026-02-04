"use client";
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User as UserIcon, LogOut, ChevronDown, Plus } from 'lucide-react';
import SearchBar from './SearchBar';

interface NavbarProps {
  userEmail?: string;
}

export default function Navbar({ userEmail }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        router.push('/login');
        router.refresh();
      }
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 h-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex justify-between items-center h-full gap-4">
          
          <div className="shrink-0">
            <Link href="/" className="text-xl font-bold text-black tracking-tight">
              NOTES<span className="text-blue-600">APP</span>
            </Link>
          </div>

          <div className="flex-1 ">
            <SearchBar />
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Link 
              href="/notes/create" 
              className="flex items-center gap-1 bg-black text-white px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium hover:bg-gray-800 transition-all active:scale-95"
            >
              <Plus size={16} />
              <span className="hidden xs:block">New Note</span>
            </Link>

            <div className="relative">
              <button 
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-1 p-1 rounded-full hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-200"
              >
                <div className="bg-gray-100 p-2 rounded-full text-gray-600">
                  <UserIcon size={18} />
                </div>
                <ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              {isOpen && (
                <>
              
                  <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
                  
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-100 rounded-2xl shadow-2xl z-20 py-2 animate-in fade-in zoom-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 border-b border-gray-50">
                      <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Account</p>
                      <p className="text-sm font-medium text-black truncate mt-1">{userEmail || 'User Session'}</p>
                    </div>
                    
                    <div className="p-1">
                      <button 
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <LogOut size={16} />
                        <span className="font-medium">Sign out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}