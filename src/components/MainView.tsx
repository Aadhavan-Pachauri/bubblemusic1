import React, { useState, useEffect } from 'react';
import { usePlayer } from '@/context/PlayerContext';
import { Song, PlaylistSong } from '@/context/PlayerContext'; // Import PlaylistSong type
import { Play, Clock3, Search, Loader2, Plus, Trash2, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

export function MainView() {
  const { 
    playSong, currentSong, isPlaying, searchSongs, playlists, addSongToPlaylist, 
    activePlaylistId, fetchPlaylistSongs, removeSongFromPlaylist, likedSongs, 
    toggleLike, isLiked, searchTerm, setSearchTerm, mobileView, setSettingsModalOpen 
  } = usePlayer();
  
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [debouncedTerm, setDebouncedTerm] = useState(searchTerm);
  const [selectedSongForPlaylist, setSelectedSongForPlaylist] = useState<Song | null>(null);
  const [playlistSongs, setPlaylistSongs] = useState<PlaylistSong[]>([]);

  // Clear search results when activePlaylistId changes
  useEffect(() => {
    if (activePlaylistId) {
      setSongs([]);
    }
  }, [activePlaylistId]);

  // Fetch playlist songs when activePlaylistId changes
  useEffect(() => {
    if (activePlaylistId) {
      if (activePlaylistId === 'liked') {
        setPlaylistSongs(likedSongs);
        setLoading(false);
        return;
      }
      setLoading(true);
      fetchPlaylistSongs(activePlaylistId)
        .then(setPlaylistSongs)
        .finally(() => setLoading(false));
    } else {
      setPlaylistSongs([]);
    }
  }, [activePlaylistId, fetchPlaylistSongs, likedSongs]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedTerm(searchTerm), 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Perform search
  useEffect(() => {
    if (debouncedTerm.trim()) {
      setLoading(true);
      searchSongs(debouncedTerm)
        .then(setSongs)
        .finally(() => setLoading(false));
    } else {
      setSongs([]);
    }
  }, [debouncedTerm]);

  // Greeting based on time
  const hour = new Date().getHours();
  let greeting = 'Good evening';
  if (hour < 12) greeting = 'Good morning';
  else if (hour < 18) greeting = 'Good afternoon';

  // Determine if we should show the search bar (only on Search view or Desktop)
  const isSearchView = mobileView === 'search';
  const isHomeView = mobileView === 'home';

  return (
    <div className="flex-1 bg-[#121212] rounded-lg overflow-y-auto relative no-scrollbar border border-white/5">
      {/* Header Gradient */}
      <div className={cn(
        "absolute top-0 left-0 right-0 h-80 pointer-events-none transition-colors duration-700 opacity-60",
        isSearchView ? "bg-gradient-to-b from-blue-900 via-[#121212]/50 to-[#121212]" : "bg-gradient-to-b from-emerald-900 via-[#121212]/50 to-[#121212]"
      )} />

      <div className="relative z-10 p-6 pb-44 md:pb-32">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-8 sticky top-0 z-50 pt-2">
          <div className="flex items-center gap-4">
             {/* Profile Icon (Mobile Home) */}
             {isHomeView && (
               <div 
                 className="md:hidden w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-black font-bold text-xs cursor-pointer"
                 onClick={() => setSettingsModalOpen(true)}
               >
                 J
               </div>
             )}
             
             {/* Desktop Search or Mobile Search View Input */}
             {(isSearchView || window.innerWidth >= 768) && (
               <div className={cn("relative w-full max-w-md transition-all", isSearchView ? "w-full" : "hidden md:block")}>
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                 <input 
                   type="text" 
                   placeholder="What do you want to play?" 
                   className="w-full bg-white/10 backdrop-blur-md rounded-full py-3 pl-10 pr-4 text-sm text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-white/20 transition shadow-lg border border-white/5"
                   value={searchTerm}
                   onChange={(e) => setSearchTerm(e.target.value)}
                   autoFocus={isSearchView}
                 />
               </div>
             )}

             {/* Mobile Home Filters */}
             {isHomeView && (
               <div className="flex gap-2 md:hidden overflow-x-auto no-scrollbar ml-2">
                 <span className="bg-white/10 px-3 py-1 rounded-full text-xs whitespace-nowrap">All</span>
                 <span className="bg-white/10 px-3 py-1 rounded-full text-xs whitespace-nowrap">Music</span>
                 <span className="bg-white/10 px-3 py-1 rounded-full text-xs whitespace-nowrap">Podcasts</span>
               </div>
             )}
          </div>
        </div>

        {/* Home View Content */}
        {isHomeView && !activePlaylistId && !debouncedTerm && (
          <>
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-6">{greeting}</h1>
            
            {/* Recently Played Grid (Mock) */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
              {likedSongs.slice(0, 6).map(song => (
                <div key={song.id} onClick={() => playSong(song)} className="bg-white/5 hover:bg-white/10 transition rounded-md flex items-center overflow-hidden cursor-pointer group">
                  <img src={song.cover} className="w-12 h-12 object-cover" alt={song.title} />
                  <span className="px-3 text-xs font-bold truncate flex-1">{song.title}</span>
                  <div className="mr-3 opacity-0 group-hover:opacity-100 transition shadow-xl bg-green-500 rounded-full p-2">
                    <Play size={12} fill="black" className="text-black" />
                  </div>
                </div>
              ))}
              {/* Fallback if no liked songs */}
              {likedSongs.length === 0 && (
                 <div className="col-span-2 text-gray-500 text-sm italic">
                    Start liking songs to see them here.
                 </div>
              )}
            </div>

            <h2 className="text-xl font-bold text-white mb-4">Made for You</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               {[1, 2, 3, 4].map(i => (
                 <div key={i} className="bg-[#181818] p-4 rounded-md hover:bg-[#282828] transition cursor-pointer group">
                    <div className="w-full aspect-square bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-md mb-3 shadow-lg relative">
                        <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition translate-y-2 group-hover:translate-y-0 shadow-xl bg-green-500 rounded-full p-3">
                            <Play size={20} fill="black" className="text-black" />
                        </div>
                    </div>
                    <h3 className="font-bold text-white mb-1">Daily Mix {i}</h3>
                    <p className="text-xs text-gray-400 line-clamp-2">Based on your recent listening history.</p>
                 </div>
               ))}
            </div>
          </>
        )}

        {/* Search View Content */}
        {isSearchView && !debouncedTerm && !activePlaylistId && (
          <div className="mt-4">
            <h2 className="text-white font-bold mb-4">Browse all</h2>
            <div className="grid grid-cols-2 gap-4">
              {['Pop', 'Hip-Hop', 'Rock', 'Indie', 'Chill', 'Electronic', 'Jazz', 'Classical'].map((genre, i) => (
                <div 
                  key={genre} 
                  className="h-24 rounded-lg p-4 relative overflow-hidden cursor-pointer hover:scale-[1.02] transition"
                  style={{ backgroundColor: ['#E13300', '#7358FF', '#1E3264', '#E8115B', '#148A08', '#D84000', '#8D67AB', '#509BF5'][i % 8] }}
                  onClick={() => setSearchTerm(genre)}
                >
                  <span className="font-bold text-lg">{genre}</span>
                  <div className="absolute -bottom-2 -right-4 w-16 h-16 bg-black/20 rotate-[25deg] rounded-lg" />
                </div>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="flex justify-center mt-20">
            <Loader2 className="animate-spin text-green-500" size={40} />
          </div>
        )}

        {/* Playlist & Search Results (Shared Logic) */}
        {(activePlaylistId || (debouncedTerm && songs.length > 0)) && !loading && (
          <div className="flex flex-col">
            {activePlaylistId ? (
              <h1 className="text-4xl font-bold text-white mb-8">
                {activePlaylistId === 'liked' ? 'Liked Songs' : (playlists.find(p => p.id === activePlaylistId)?.name || 'Playlist')}
              </h1>
            ) : (
              <h2 className="text-2xl font-bold text-white mb-4">Top Results</h2>
            )}
            
            {activePlaylistId && playlistSongs.length === 0 ? (
              <div className="text-gray-400 text-center mt-20">
                <p>{activePlaylistId === 'liked' ? "You haven't liked any songs yet." : "This playlist is empty."}</p>
                <p className="text-sm mt-2">Search for songs and add them here!</p>
              </div>
            ) : (
              <>
                {/* Header Row */}
                <div className="grid grid-cols-[16px_1fr_auto] md:grid-cols-[16px_4fr_minmax(120px,1fr)] gap-4 px-4 py-2 text-sm text-[#b3b3b3] border-b border-white/5 mb-2 sticky top-16 bg-black/60 backdrop-blur-md z-40 rounded-t-md">
                  <span>#</span>
                  <span>Title</span>
                  <span className="flex justify-end"><Clock3 size={16} /></span>
                </div>

                {/* Rows */}
                {(activePlaylistId ? playlistSongs : songs).map((song, index) => {
                  const isCurrent = currentSong?.id === song.id;
                  const liked = isLiked(song.id);
                  return (
                    <div 
                      key={song.id + index}
                      onClick={() => playSong(song)}
                      className="grid grid-cols-[16px_1fr_auto] md:grid-cols-[16px_4fr_minmax(120px,1fr)] gap-4 px-4 py-3 text-sm text-[#b3b3b3] hover:bg-white/5 rounded-md cursor-pointer group items-center transition-colors"
                    >
                      <div className="flex items-center justify-center w-4">
                        {isCurrent && isPlaying ? (
                          <img src="https://open.spotifycdn.com/cdn/images/equaliser-animated-green.f93a2ef4.gif" className="h-3 w-3" alt="playing" />
                        ) : (
                          <>
                            <span className="group-hover:hidden">{index + 1}</span>
                            <Play size={12} fill="white" className="text-white hidden group-hover:block" />
                          </>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <img src={song.cover} alt={song.title} className="h-10 w-10 rounded object-cover" />
                        <div className="flex flex-col">
                          <span className={`font-medium text-base truncate ${isCurrent ? 'text-green-500' : 'text-white'}`}>{song.title}</span>
                          <span className="group-hover:text-white transition truncate text-xs">{song.artist}</span>
                        </div>
                      </div>

                      <div className="flex justify-end font-mono items-center gap-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleLike(song);
                          }}
                          className={cn("transition-colors", liked ? "text-green-500" : "opacity-0 group-hover:opacity-100 hover:text-white")}
                        >
                          <Heart size={16} fill={liked ? "currentColor" : "none"} />
                        </button>
                        <span className="text-sm text-gray-400 group-hover:hidden">
                          {Math.floor((song.duration || 0) / 60)}:{((song.duration || 0) % 60).toString().padStart(2, '0')}
                        </span>
                        {activePlaylistId && activePlaylistId !== 'liked' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const plSong = song as PlaylistSong;
                              if (plSong.uniqueId && activePlaylistId) {
                                  removeSongFromPlaylist(activePlaylistId, plSong.uniqueId).then(() => {
                                      setPlaylistSongs(prev => prev.filter(s => s.uniqueId !== plSong.uniqueId));
                                  });
                              }
                            }}
                            className="hidden group-hover:block text-gray-400 hover:text-red-500 transition-colors p-1"
                            title="Remove from playlist"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                        {!activePlaylistId && (
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedSongForPlaylist(song);
                              }}
                              className="opacity-0 group-hover:opacity-100 hover:text-white transition"
                            >
                              <Plus size={16} />
                            </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}
      </div>

      {/* Playlist Selection Modal */}
      {selectedSongForPlaylist && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] backdrop-blur-sm" onClick={() => setSelectedSongForPlaylist(null)}>
          <div className="bg-[#1e1e1e] p-6 rounded-xl w-96 shadow-2xl border border-white/10" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-4">Add to Playlist</h2>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {playlists.length === 0 ? (
                <p className="text-gray-400 text-sm">No playlists yet. Create one in the sidebar.</p>
              ) : (
                playlists.map(pl => (
                  <button
                    key={pl.id}
                    onClick={() => {
                      addSongToPlaylist(pl.id, selectedSongForPlaylist);
                      setSelectedSongForPlaylist(null);
                    }}
                    className="w-full text-left px-4 py-3 rounded-md hover:bg-[#2a2a2a] text-white transition"
                  >
                    {pl.name}
                  </button>
                ))
              )}
            </div>
            <button 
              onClick={() => setSelectedSongForPlaylist(null)}
              className="mt-6 w-full py-2 rounded-full font-bold bg-white/10 text-white hover:bg-white/20 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
