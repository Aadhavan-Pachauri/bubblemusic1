import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';

export interface Song {
  id: string;
  title: string;
  artist: string;
  cover: string;
  url: string;
  duration: number;
}

export interface Playlist {
  id: string;
  name: string;
}

export interface PlaylistSong extends Song {
  added_at?: number;
  uniqueId?: string;
}

interface PlayerContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  volume: number;
  sessionId: string | null;
  participantCount: number;
  playSong: (song: Song) => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  skipForward: () => void;
  skipBack: () => void;
  updateCurrentTime: (time: number) => void;
  setVolume: (vol: number) => void;
  createSession: () => void;
  joinSession: (id: string) => void;
  leaveSession: () => void;
  isHost: boolean;
  searchSongs: (query: string) => Promise<Song[]>;
  reloadPlayer: () => void;
  playerKey: number;
  debugPlayerVisible: boolean;
  toggleDebugPlayer: () => void;
  isJamModalOpen: boolean;
  setJamModalOpen: (open: boolean) => void;
  isSettingsModalOpen: boolean;
  setSettingsModalOpen: (open: boolean) => void;
  calibrateLatency: () => Promise<number>;
  latencyMs: number;
  duration: number;
  setDuration: (dur: number) => void;
  isCalibrating: boolean;
  playlists: Playlist[];
  createPlaylist: (name: string) => Promise<void>;
  fetchPlaylists: () => Promise<void>;
  fetchPlaylistSongs: (playlistId: string) => Promise<PlaylistSong[]>;
  addSongToPlaylist: (playlistId: string, song: Song) => Promise<void>;
  removeSongFromPlaylist: (playlistId: string, songUniqueId: string) => Promise<void>;
  deletePlaylist: (playlistId: string) => Promise<void>;
  activePlaylistId: string | null;
  setActivePlaylistId: (id: string | null) => void;
  likedSongs: Song[];
  toggleLike: (song: Song) => Promise<void>;
  isLiked: (songId: string) => boolean;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  mobileView: 'home' | 'search' | 'library';
  setMobileView: (view: 'home' | 'search' | 'library') => void;
  logs: string[];
  addLog: (msg: string) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

// --- CONFIGURATION ---
const API_BASE = ''; // Relative path for same-origin requests

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1.0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [participantCount, setParticipantCount] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [playerKey, setPlayerKey] = useState(0);
  const [debugPlayerVisible, setDebugPlayerVisible] = useState(false);
  const [isJamModalOpen, setJamModalOpen] = useState(false);
  const [isSettingsModalOpen, setSettingsModalOpen] = useState(false);
  const [latencyMs, setLatencyMs] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);
  const [likedSongs, setLikedSongs] = useState<Song[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileView, setMobileView] = useState<'home' | 'search' | 'library'>('home');
  
  // WebSocket Ref
  const ws = useRef<WebSocket | null>(null);
  const lastUpdateFromServer = useRef<number>(0);

  const addLog = useCallback((msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 49)]);
  }, []);

  const fetchLikedSongs = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/liked`);
      if (res.ok) {
        setLikedSongs(await res.json());
      }
    } catch (e) {
      console.error("Failed to fetch liked songs", e);
    }
  };

  const toggleLike = async (song: Song) => {
    const isCurrentlyLiked = likedSongs.some(s => s.id === song.id);
    try {
      if (isCurrentlyLiked) {
        await fetch(`${API_BASE}/api/liked/${song.id}`, { method: 'DELETE' });
        setLikedSongs(prev => prev.filter(s => s.id !== song.id));
      } else {
        await fetch(`${API_BASE}/api/liked`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(song)
        });
        setLikedSongs(prev => [song, ...prev]);
      }
    } catch (e) {
      console.error("Failed to toggle like", e);
    }
  };

  const isLiked = (songId: string) => likedSongs.some(s => s.id === songId);

  // --- WEBSOCKET CONNECTION ---
  useEffect(() => {
    // Determine protocol (ws or wss)
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    
    addLog(`Connecting to WebSocket: ${wsUrl}`);
    const socket = new WebSocket(wsUrl);
    ws.current = socket;

    socket.onopen = () => {
      addLog('WebSocket Connected');
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'SESSION_CREATED':
            setSessionId(data.sessionId);
            setParticipantCount(data.participantCount);
            setIsHost(true);
            addLog(`Session Created: ${data.sessionId}`);
            break;

          case 'SESSION_JOINED':
            setSessionId(data.sessionId);
            setParticipantCount(data.participantCount);
            setIsHost(false);
            if (data.currentSong) setCurrentSong(data.currentSong);
            setIsPlaying(data.isPlaying);
            if (data.currentTime) setCurrentTime(data.currentTime);
            addLog(`Joined Session: ${data.sessionId}`);
            break;

          case 'PARTICIPANT_UPDATE':
            setParticipantCount(data.count);
            break;

          case 'STATE_UPDATE':
            // Only apply update if it's from the server (source of truth)
            // We might want to debounce or smooth this, but for now direct application
            const payload = data.payload;
            lastUpdateFromServer.current = Date.now();

            if (payload.currentSong !== undefined) {
                // Only update if different to avoid re-renders/flicker
                setCurrentSong(prev => prev?.id === payload.currentSong?.id ? prev : payload.currentSong);
            }
            if (payload.isPlaying !== undefined) setIsPlaying(payload.isPlaying);
            if (payload.currentTime !== undefined) {
                // Calculate drift?
                // For now, just sync hard if difference is large (>1s)
                // or if we are paused.
                setCurrentTime(prev => {
                    const diff = Math.abs(prev - payload.currentTime);
                    if (diff > 1.0 || !payload.isPlaying) {
                        return payload.currentTime;
                    }
                    return prev; 
                });
            }
            break;

          case 'ERROR':
            addLog(`Error: ${data.message}`);
            break;
        }
      } catch (e) {
        console.error('WS Parse Error', e);
      }
    };

    socket.onclose = () => {
      addLog('WebSocket Disconnected');
    };

    return () => {
      socket.close();
    };
  }, [addLog]);

  // --- SYNC TICK ---
  // Removed conflicting interval. Time is now driven by GlobalPlayer (local) or WebSocket (remote).
  /*
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => prev + 0.1); // 100ms tick
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);
  */


  const updateCurrentTime = useCallback((time: number) => {
    // If not in session, just update local
    if (!sessionId) {
      setCurrentTime(time);
    }
  }, [sessionId]);

  const reloadPlayer = useCallback(() => {
    addLog("Reloading player...");
    setPlayerKey(prev => prev + 1);
  }, [addLog]);

  const toggleDebugPlayer = useCallback(() => {
    setDebugPlayerVisible(prev => !prev);
  }, []);

  // --- ACTIONS ---

  const createSession = () => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type: 'CREATE_SESSION' }));
    } else {
      addLog("WebSocket not connected");
    }
  };

  const joinSession = (id: string) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type: 'JOIN_SESSION', sessionId: id }));
    } else {
      addLog("WebSocket not connected");
    }
  };

  const leaveSession = useCallback(() => {
    // Just reload page or clear state? 
    // For now, just clear state. The socket close will handle server side cleanup eventually.
    setSessionId(null);
    setIsHost(false);
    setParticipantCount(0);
    addLog("Left session (Local)");
    // Ideally send a LEAVE message if we supported it explicitly
  }, [addLog]);

  const sendUpdate = (payload: any) => {
    if (sessionId && ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({
        type: 'UPDATE_STATE',
        payload
      }));
    }
  };

  const playSong = useCallback((song: Song) => {
    setCurrentSong(song);
    setIsPlaying(true);
    setCurrentTime(0);
    setDuration(0);
    
    if (sessionId) {
      sendUpdate({ currentSong: song, isPlaying: true, currentTime: 0 });
    }
  }, [sessionId]);

  const togglePlay = useCallback(() => {
    setIsPlaying(prev => {
      const newState = !prev;
      if (sessionId) {
        sendUpdate({ isPlaying: newState });
      }
      return newState;
    });
  }, [sessionId]);

  const seek = useCallback((time: number) => {
    setCurrentTime(time);
    if (sessionId) {
      sendUpdate({ currentTime: time });
    }
  }, [sessionId]);

  const searchSongs = async (query: string): Promise<Song[]> => {
    try {
      addLog(`Searching server for: ${query}`);
      const res = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error('Search failed');
      return await res.json();
    } catch (e) {
      console.error("Search error:", e);
      addLog(`Search failed.`);
      return [];
    }
  };

  const fetchPlaylists = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/playlists`);
      if (res.ok) {
        setPlaylists(await res.json());
      }
    } catch (e) {
      console.error("Failed to fetch playlists", e);
    }
  };

  const createPlaylist = async (name: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/playlists`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      if (res.ok) {
        await fetchPlaylists();
      }
    } catch (e) {
      console.error("Failed to create playlist", e);
    }
  };

  const fetchPlaylistSongs = async (playlistId: string): Promise<PlaylistSong[]> => {
    try {
      const res = await fetch(`${API_BASE}/api/playlists/${playlistId}/songs`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.error("Failed to fetch playlist songs", e);
    }
    return [];
  };

  const addSongToPlaylist = async (playlistId: string, song: Song) => {
    try {
      await fetch(`${API_BASE}/api/playlists/${playlistId}/songs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(song)
      });
    } catch (e) {
      console.error("Failed to add song to playlist", e);
    }
  };

  const removeSongFromPlaylist = async (playlistId: string, songUniqueId: string) => {
    try {
      await fetch(`${API_BASE}/api/playlists/${playlistId}/songs/${songUniqueId}`, {
        method: 'DELETE'
      });
    } catch (e) {
      console.error("Failed to remove song from playlist", e);
    }
  };

  const deletePlaylist = async (playlistId: string) => {
    try {
      await fetch(`${API_BASE}/api/playlists/${playlistId}`, {
        method: 'DELETE'
      });
      if (activePlaylistId === playlistId) {
        setActivePlaylistId(null);
      }
      await fetchPlaylists();
    } catch (e) {
      console.error("Failed to delete playlist", e);
    }
  };

  useEffect(() => {
    fetchPlaylists();
    fetchLikedSongs();
  }, []);

  const calibrateLatency = async (): Promise<number> => {
      // Placeholder for now as we switched to WS
      return 0;
  };

  const skipForward = useCallback(() => {
    if (currentSong && activePlaylistId) {
      // Find current index in playlist
      fetchPlaylistSongs(activePlaylistId).then(songs => {
        const idx = songs.findIndex(s => s.id === currentSong.id);
        if (idx !== -1 && idx < songs.length - 1) {
          playSong(songs[idx + 1]);
        }
      });
    } else {
      // Just seek forward 10s
      seek(Math.min(currentTime + 10, duration));
    }
  }, [currentSong, activePlaylistId, currentTime, duration, playSong, seek]);

  const skipBack = useCallback(() => {
    if (currentTime > 3) {
      seek(0);
    } else if (currentSong && activePlaylistId) {
       fetchPlaylistSongs(activePlaylistId).then(songs => {
        const idx = songs.findIndex(s => s.id === currentSong.id);
        if (idx > 0) {
          playSong(songs[idx - 1]);
        } else {
          seek(0);
        }
      });
    } else {
      seek(0);
    }
  }, [currentSong, activePlaylistId, currentTime, playSong, seek]);

  return (
    <PlayerContext.Provider value={{
      currentSong,
      isPlaying,
      currentTime,
      volume,
      sessionId,
      participantCount,
      playSong,
      togglePlay,
      seek,
      skipForward,
      skipBack,
      updateCurrentTime,
      setVolume,
      createSession,
      joinSession,
      leaveSession,
      isHost,
      searchSongs,
      reloadPlayer,
      playerKey,
      debugPlayerVisible,
      toggleDebugPlayer,
      isJamModalOpen,
      setJamModalOpen,
      isSettingsModalOpen,
      setSettingsModalOpen,
      calibrateLatency,
      latencyMs,
      duration,
      setDuration,
      isCalibrating,
      playlists,
      createPlaylist,
      fetchPlaylists,
      fetchPlaylistSongs,
      addSongToPlaylist,
      removeSongFromPlaylist,
      deletePlaylist,
      activePlaylistId,
      setActivePlaylistId,
      likedSongs,
      toggleLike,
      isLiked,
      searchTerm,
      setSearchTerm,
      mobileView,
      setMobileView,
      logs,
      addLog
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (context === undefined) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
}
