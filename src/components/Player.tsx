import React, { useEffect, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Mic2, ListMusic, MonitorSpeaker, Volume2, Maximize2, Heart } from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';
import { cn } from '@/lib/utils';

export function Player() {
  const { currentSong, isPlaying, togglePlay, volume, setVolume, currentTime, seek, sessionId, duration, skipForward, skipBack } = usePlayer();
  const [localTime, setLocalTime] = useState(currentTime);
  const [isDragging, setIsDragging] = useState(false);

  // Sync local slider with context time unless dragging
  useEffect(() => {
    if (!isDragging) {
      setLocalTime(currentTime);
    }
  }, [currentTime, isDragging]);

  // Reset local time when song changes
  useEffect(() => {
    setLocalTime(0);
  }, [currentSong?.id]);

  // REMOVED: Simulated progress interval
  // The global player now updates currentTime frequently enough via context
  // This prevents the UI from "running ahead" of the actual player state

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalTime(parseFloat(e.target.value));
  };

  const handleSeekCommit = () => {
    setIsDragging(false);
    seek(localTime);
  };

  const safeDuration = duration && !isNaN(duration) ? duration : 0;

  if (!currentSong) return null;

  return (
    <>
      {/* Mobile Mini Player */}
      <div 
        className="md:hidden fixed bottom-[84px] left-2 right-2 h-14 bg-[#3E3E3E] rounded-md flex items-center px-2 z-50 shadow-xl border-b border-white/5"
        onClick={(e) => {
           // Optional: Expand to full screen player logic could go here
        }}
      >
        {/* Progress Bar (Top of Mini Player) */}
        <div className="absolute top-0 left-2 right-2 h-[2px] bg-white/10 rounded-full overflow-hidden">
           <div 
              className="h-full bg-white rounded-full"
              style={{ width: `${safeDuration ? (localTime / safeDuration) * 100 : 0}%` }}
            />
        </div>

        {/* Song Info */}
        <div className="flex items-center gap-3 flex-1 overflow-hidden ml-1">
          <img src={currentSong.cover} alt="Cover" className="h-10 w-10 rounded-md shadow-sm shrink-0 object-cover" />
          <div className="flex flex-col justify-center overflow-hidden">
            <span className="text-white text-xs font-medium truncate leading-tight">{currentSong.title}</span>
            <span className="text-[10px] text-gray-300 truncate leading-tight">{currentSong.artist}</span>
          </div>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-3 mr-2">
           <HeartButton />
           <button 
             onClick={(e) => {
               e.stopPropagation();
               togglePlay();
             }}
             className="text-white focus:outline-none"
           >
             {isPlaying ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" />}
           </button>
        </div>
      </div>

      {/* Desktop Player */}
      <div className="hidden md:flex fixed bottom-0 left-0 right-0 h-24 bg-[#181818] border-t border-[#282828] px-4 items-center justify-between z-50 text-[#b3b3b3]">
        
        {/* Left: Song Info */}
        <div className="flex items-center gap-4 w-[30%] overflow-hidden">
          <img src={currentSong.cover} alt="Cover" className="h-14 w-14 rounded-md shadow-lg shrink-0" />
          <div className="flex flex-col justify-center overflow-hidden">
            <span className="text-white text-sm font-medium hover:underline cursor-pointer truncate">{currentSong.title}</span>
            <span className="text-xs hover:underline cursor-pointer hover:text-white transition truncate">{currentSong.artist}</span>
          </div>
          <HeartButton />
        </div>

        {/* Center: Controls */}
        <div className="flex flex-col items-center gap-2 w-[40%] max-w-2xl">
          <div className="flex items-center gap-6">
            <Shuffle size={16} className="hover:text-white cursor-pointer transition" />
            <SkipBack size={20} onClick={skipBack} className="hover:text-white cursor-pointer transition fill-current" />
            
            <button 
              onClick={togglePlay}
              className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:scale-105 transition text-black"
            >
              {isPlaying ? <Pause size={20} fill="black" /> : <Play size={20} fill="black" className="ml-1" />}
            </button>
            
            <SkipForward size={20} onClick={skipForward} className="hover:text-white cursor-pointer transition fill-current" />
            <Repeat size={16} className="hover:text-white cursor-pointer transition" />
          </div>

          <div className="w-full flex items-center gap-2 text-xs font-mono">
            <span>{formatTime(localTime)}</span>
            <div className="flex-1 group relative h-1 bg-[#4d4d4d] rounded-full cursor-pointer">
              <input 
                type="range" 
                min={0} 
                max={safeDuration || 100} 
                value={localTime}
                onChange={handleSeekChange}
                onMouseDown={() => setIsDragging(true)}
                onMouseUp={handleSeekCommit}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div 
                className="h-full bg-white rounded-full group-hover:bg-green-500 transition-colors"
                style={{ width: `${safeDuration ? (localTime / safeDuration) * 100 : 0}%` }}
              />
              <div 
                className="absolute h-3 w-3 bg-white rounded-full top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                style={{ left: `${safeDuration ? (localTime / safeDuration) * 100 : 0}%` }}
              />
            </div>
            <span>{formatTime(safeDuration)}</span>
          </div>
        </div>

        {/* Right: Volume & Extras */}
        <div className="flex items-center justify-end gap-3 w-[30%]">
          <Mic2 size={16} className="hover:text-white cursor-pointer" />
          <ListMusic size={16} className="hover:text-white cursor-pointer" />
          <MonitorSpeaker size={16} className={cn("hover:text-white cursor-pointer transition", sessionId && "text-green-500")} />
          <div className="flex items-center gap-2 w-24 group">
            <Volume2 size={16} className="hover:text-white cursor-pointer" />
            <div className="h-1 flex-1 bg-[#4d4d4d] rounded-full relative">
              <div 
                className="h-full bg-white group-hover:bg-green-500 rounded-full"
                style={{ width: `${volume * 100}%` }}
              />
            </div>
          </div>
          <Maximize2 size={16} className="hover:text-white cursor-pointer" />
        </div>
      </div>
    </>
  );
}

function HeartButton() {
  const [liked, setLiked] = useState(false);
  return (
    <button onClick={() => setLiked(!liked)} className={cn("transition", liked ? "text-green-500" : "hover:text-white")}>
      <Heart size={16} fill={liked ? "currentColor" : "none"} />
    </button>
  );
}
