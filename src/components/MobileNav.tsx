import React from 'react';
import { Home, Search, Library, Users, Settings } from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';
import { cn } from '@/lib/utils';

export function MobileNav() {
  const { setMobileView, mobileView } = usePlayer();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-black/90 backdrop-blur-xl border-t border-white/5 px-6 py-2 pb-6 flex items-center justify-around text-[#b3b3b3] z-50 transition-all duration-300">
      <div 
        onClick={() => setMobileView('home')}
        className="flex flex-col items-center gap-1 cursor-pointer group w-16"
      >
        <div className={cn("transition-all duration-200 p-1 rounded-full", mobileView === 'home' ? "text-white scale-110" : "group-hover:text-white")}>
          <Home size={24} fill={mobileView === 'home' ? "currentColor" : "none"} strokeWidth={mobileView === 'home' ? 0 : 2} />
        </div>
        <span className={cn("text-[10px] font-medium transition-colors", mobileView === 'home' ? "text-white" : "group-hover:text-white")}>Home</span>
      </div>
      
      <div 
        onClick={() => setMobileView('search')}
        className="flex flex-col items-center gap-1 cursor-pointer group w-16"
      >
        <div className={cn("transition-all duration-200 p-1 rounded-full", mobileView === 'search' ? "text-white scale-110" : "group-hover:text-white")}>
          <Search size={24} strokeWidth={mobileView === 'search' ? 3 : 2} />
        </div>
        <span className={cn("text-[10px] font-medium transition-colors", mobileView === 'search' ? "text-white" : "group-hover:text-white")}>Search</span>
      </div>

      <div 
        onClick={() => setMobileView('library')}
        className="flex flex-col items-center gap-1 cursor-pointer group w-16"
      >
        <div className={cn("transition-all duration-200 p-1 rounded-full", mobileView === 'library' ? "text-white scale-110" : "group-hover:text-white")}>
          <Library size={24} fill={mobileView === 'library' ? "currentColor" : "none"} strokeWidth={mobileView === 'library' ? 0 : 2} />
        </div>
        <span className={cn("text-[10px] font-medium transition-colors", mobileView === 'library' ? "text-white" : "group-hover:text-white")}>Library</span>
      </div>
    </div>
  );
}
