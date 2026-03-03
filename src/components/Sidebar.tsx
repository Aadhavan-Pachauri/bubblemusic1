import React, { useState } from 'react';
import { Home, Search, Library, Plus, Heart, ArrowRight, Music2, Users, Settings, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePlayer } from '@/context/PlayerContext';
import { JamModal } from './JamModal';
import { SettingsModal } from './SettingsModal';

export function Sidebar() {
  const { sessionId, participantCount, setJamModalOpen, setSettingsModalOpen, isJamModalOpen, isSettingsModalOpen, playlists, createPlaylist, setActivePlaylistId, activePlaylistId, deletePlaylist, setSearchTerm, mobileView, setMobileView } = usePlayer();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [filter, setFilter] = useState<'all' | 'playlists' | 'artists'>('all');
  const [showPlusMenu, setShowPlusMenu] = useState(false);

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlaylistName.trim()) {
      createPlaylist(newPlaylistName.trim());
      setNewPlaylistName('');
      setIsCreateModalOpen(false);
    }
  };

  return (
    <div className={cn(
      "flex-col gap-2 p-2 text-[#b3b3b3] rounded-lg border border-white/5 transition-all",
      "md:flex md:w-64 md:relative md:bg-black/40 md:backdrop-blur-xl md:h-full",
      mobileView === 'library' ? "flex absolute inset-0 z-20 bg-black w-full h-full" : "hidden"
    )}>
      {/* Home / Search Nav - Desktop Only */}
      <div className="hidden md:flex bg-white/5 rounded-lg p-4 flex-col gap-4">
        <div 
          onClick={() => {
            setActivePlaylistId(null);
            setSearchTerm('');
          }}
          className={cn("flex items-center gap-4 cursor-pointer transition", activePlaylistId === null && !isJamModalOpen && !isSettingsModalOpen ? "text-white" : "text-gray-400 hover:text-white")}
        >
          <Home size={24} />
          <span className="font-bold">Home</span>
        </div>
        <div 
          onClick={() => {
            setActivePlaylistId(null);
            setSearchTerm('');
          }}
          className={cn("flex items-center gap-4 cursor-pointer transition", activePlaylistId === null && !isJamModalOpen && !isSettingsModalOpen ? "text-white" : "text-gray-400 hover:text-white")}
        >
          <Search size={24} />
          <span className="font-bold">Search</span>
        </div>
      </div>

      {/* Library */}
      <div className={cn("bg-white/5 flex-1 rounded-lg flex flex-col", mobileView === 'library' && "bg-black border-none")}>
        <div className="p-4 flex items-center justify-between shadow-md sticky top-0 bg-[#121212] z-10 md:bg-transparent">
          <div 
            className="flex items-center gap-2 hover:text-white cursor-pointer transition"
            onClick={() => {
                if (mobileView === 'library') {
                    // Maybe toggle sort?
                }
            }}
          >
            {mobileView === 'library' && (
                <div className="md:hidden mr-2" onClick={(e) => { e.stopPropagation(); setMobileView('home'); }}>
                    {/* Back button for mobile if needed, or just rely on bottom nav */}
                </div>
            )}
            <Library size={24} />
            <span className="font-bold">Your Library</span>
          </div>
          <div className="flex items-center gap-4 relative">
            <Plus 
                size={24} 
                className="hover:text-white cursor-pointer text-gray-400" 
                onClick={() => setShowPlusMenu(!showPlusMenu)} 
            />
            {showPlusMenu && (
                <div className="absolute top-8 right-0 bg-[#282828] rounded-md shadow-xl border border-white/10 p-1 w-48 z-50">
                    <button 
                        className="w-full text-left px-4 py-3 hover:bg-[#3e3e3e] rounded-sm text-sm text-white flex items-center gap-3"
                        onClick={() => {
                            setIsCreateModalOpen(true);
                            setShowPlusMenu(false);
                        }}
                    >
                        <Music2 size={16} /> Create Playlist
                    </button>
                    <button 
                        className="w-full text-left px-4 py-3 hover:bg-[#3e3e3e] rounded-sm text-sm text-white flex items-center gap-3"
                        onClick={() => {
                            setJamModalOpen(true);
                            setShowPlusMenu(false);
                        }}
                    >
                        <Users size={16} /> Start a Jam
                    </button>
                </div>
            )}
            <ArrowRight size={20} className="hover:text-white cursor-pointer hidden md:block" />
          </div>
        </div>

        {/* Playlists / Chips */}
        <div className="px-4 pb-2 flex gap-2 overflow-x-auto no-scrollbar">
          <span 
            onClick={() => setFilter(filter === 'playlists' ? 'all' : 'playlists')}
            className={cn(
                "px-3 py-1 rounded-full text-sm cursor-pointer transition",
                filter === 'playlists' ? "bg-white text-black" : "bg-[#232323] text-white hover:bg-[#2a2a2a]"
            )}
          >
            Playlists
          </span>
          <span 
            onClick={() => setFilter(filter === 'artists' ? 'all' : 'artists')}
            className={cn(
                "px-3 py-1 rounded-full text-sm cursor-pointer transition",
                filter === 'artists' ? "bg-white text-black" : "bg-[#232323] text-white hover:bg-[#2a2a2a]"
            )}
          >
            Artists
          </span>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-2 pb-44 md:pb-28">
          {(filter === 'all' || filter === 'playlists') && (
            <div 
              onClick={() => {
                setActivePlaylistId('liked');
                setSearchTerm('');
                setMobileView('home');
              }}
              className={cn(
                  "p-2 rounded-md flex items-center gap-3 cursor-pointer group transition-colors",
                  activePlaylistId === 'liked' ? "bg-[#2a2a2a]" : "hover:bg-[#1a1a1a]"
              )}
            >
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-md flex items-center justify-center text-white shadow-lg">
                <Heart size={20} fill="white" />
              </div>
              <div className="flex flex-col">
                <span className={cn("font-medium transition", activePlaylistId === 'liked' ? "text-green-500" : "text-white group-hover:text-green-500")}>Liked Songs</span>
                <span className="text-sm">Playlist</span>
              </div>
            </div>
          )}

          {(filter === 'all' || filter === 'playlists') && playlists.map(pl => (
            <div 
              key={pl.id} 
              onClick={() => {
                setActivePlaylistId(pl.id);
                setSearchTerm('');
                setMobileView('home');
              }}
              className={cn(
                "p-2 rounded-md flex items-center gap-3 cursor-pointer group transition-colors relative",
                activePlaylistId === pl.id ? "bg-[#2a2a2a]" : "hover:bg-[#1a1a1a]"
              )}
            >
              <div className="w-12 h-12 bg-[#282828] rounded-md flex items-center justify-center text-gray-400 group-hover:text-white transition-colors">
                <Music2 size={20} />
              </div>
              <div className="flex flex-col flex-1 min-w-0">
                <span className={cn("font-medium transition truncate", activePlaylistId === pl.id ? "text-green-500" : "text-white group-hover:text-green-500")}>{pl.name}</span>
                <span className="text-sm text-gray-400">Playlist</span>
              </div>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`Delete playlist "${pl.name}"?`)) {
                    deletePlaylist(pl.id);
                  }
                }}
                className="opacity-0 group-hover:opacity-100 p-2 hover:text-red-500 text-gray-400 transition-all absolute right-2"
                title="Delete Playlist"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}

          {filter === 'artists' && (
            <div className="p-8 text-center text-gray-500 text-sm">
              No artists followed yet.
            </div>
          )}
          
          {/* Jam Session Button */}
          <div 
            onClick={() => setJamModalOpen(true)}
            className={cn(
              "mt-4 p-2 rounded-md flex items-center gap-3 cursor-pointer group border transition-all",
              sessionId 
                ? "bg-green-500/10 border-green-500/50 hover:bg-green-500/20" 
                : "hover:bg-[#1a1a1a] border-transparent"
            )}
          >
            <div className={cn(
              "w-12 h-12 rounded-md flex items-center justify-center transition-colors",
              sessionId ? "text-green-500" : "bg-[#282828] text-gray-400 group-hover:text-white"
            )}>
              <Users size={20} />
            </div>
            <div className="flex flex-col">
              <span className={cn("font-medium transition", sessionId ? "text-green-500" : "text-white")}>
                {sessionId ? 'Jam Active' : 'Start a Jam'}
              </span>
              <span className={cn("text-xs", sessionId ? "text-green-400" : "text-gray-400")}>
                {sessionId ? `${participantCount} listening` : 'Listen together'}
              </span>
            </div>
          </div>

          {/* Settings Button */}
          <div 
            onClick={() => setSettingsModalOpen(true)}
            className="mt-2 p-2 hover:bg-[#1a1a1a] rounded-md flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-12 h-12 bg-[#282828] rounded-md flex items-center justify-center text-gray-400 group-hover:text-white transition-colors">
              <Settings size={20} />
            </div>
            <div className="flex flex-col">
              <span className="text-white font-medium">Settings & Debug</span>
              <span className="text-xs text-gray-400">Fix audio issues</span>
            </div>
          </div>
        </div>
      </div>
      
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] backdrop-blur-sm" onClick={() => setIsCreateModalOpen(false)}>
          <div className="bg-[#1e1e1e] p-6 rounded-xl w-96 shadow-2xl border border-white/10" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-4">Create Playlist</h2>
            <form onSubmit={handleCreatePlaylist}>
              <input 
                type="text" 
                placeholder="Playlist Name" 
                className="w-full bg-[#121212] border border-gray-700 focus:border-green-500 rounded-md px-4 py-3 text-white outline-none transition mb-6"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                autoFocus
              />
              <div className="flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1 py-2 rounded-full font-bold bg-white/10 text-white hover:bg-white/20 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-2 rounded-full font-bold bg-green-500 text-black hover:bg-green-400 transition"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
