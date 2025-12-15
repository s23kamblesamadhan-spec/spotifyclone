import { useEffect, useRef, useState } from 'react';
import { usePlayer } from '@/contexts/PlayerContext';
import { Button } from './ui/button';
import {
  Play,
  Pause,
  Heart,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  Loader2,
  Shuffle,
  Repeat,
  Repeat1,
  Maximize2,
  Minimize2,
  X,
  Music,
  MicVocal,
} from 'lucide-react';
import { AddToPlaylistButton } from './AddToPlaylistButton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Slider } from './ui/slider';
import { fetchLyrics, formatLyrics } from '@/lib/lyrics';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
    youtubeApiReady: boolean;
  }
}

export const Player = () => {
  const { 
    currentSong, 
    isPlaying, 
    pauseSong, 
    resumeSong,
    playNext,
    playPrevious,
    shuffle,
    repeat,
    toggleShuffle,
    toggleRepeat,
    hasNext,
    hasPrevious,
  } = usePlayer();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isFavorite, setIsFavorite] = useState(false);
  const [isApiReady, setIsApiReady] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lyrics, setLyrics] = useState<string[] | null>(null);
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [lyricsError, setLyricsError] = useState<string | null>(null);
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const timeUpdateRef = useRef<NodeJS.Timeout | null>(null);
  const currentVideoIdRef = useRef<string | null>(null);

  // Load YouTube IFrame API
  useEffect(() => {
    const loadYouTubeApi = () => {
      if (window.YT && window.YT.Player) {
        setIsApiReady(true);
        return;
      }

      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
      }

      const previousCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        window.youtubeApiReady = true;
        setIsApiReady(true);
        if (previousCallback) previousCallback();
      };

      const checkInterval = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(checkInterval);
          setIsApiReady(true);
        }
      }, 100);

      return () => clearInterval(checkInterval);
    };

    loadYouTubeApi();
  }, []);

  // Create player when API is ready and song changes
  useEffect(() => {
    if (!isApiReady || !currentSong || !containerRef.current) return;

    if (currentVideoIdRef.current === currentSong.videoId && playerRef.current) {
      return;
    }

    setIsLoading(true);
    setIsPlayerReady(false);
    currentVideoIdRef.current = currentSong.videoId;

    const createPlayer = () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (e) {
          console.log('Error destroying player:', e);
        }
        playerRef.current = null;
      }

      if (containerRef.current) {
        containerRef.current.innerHTML = '';
        const playerDiv = document.createElement('div');
        playerDiv.id = `yt-player-${Date.now()}`;
        containerRef.current.appendChild(playerDiv);

        try {
          playerRef.current = new window.YT.Player(playerDiv.id, {
            width: '280',
            height: '158',
            videoId: currentSong.videoId,
            playerVars: {
              autoplay: 1,
              controls: 0,
              disablekb: 1,
              enablejsapi: 1,
              fs: 0,
              iv_load_policy: 3,
              modestbranding: 1,
              playsinline: 1,
              rel: 0,
              showinfo: 0,
              origin: window.location.origin,
            },
            events: {
              onReady: handlePlayerReady,
              onStateChange: handleStateChange,
              onError: handlePlayerError,
            },
          });
        } catch (error) {
          console.error('Error creating YouTube player:', error);
          setIsLoading(false);
          toast({
            title: 'Player Error',
            description: 'Failed to initialize the player.',
            variant: 'destructive',
          });
        }
      }
    };

    setTimeout(createPlayer, 100);
    checkIfFavorite();
    addToRecentlyPlayed();
  }, [currentSong?.videoId, isApiReady]);

  const handlePlayerReady = (event: any) => {
    setIsLoading(false);
    setIsPlayerReady(true);
    
    try {
      event.target.setVolume(volume);
      event.target.playVideo();
      
      setTimeout(() => {
        if (playerRef.current && playerRef.current.getDuration) {
          const dur = playerRef.current.getDuration();
          if (dur > 0) setDuration(dur);
        }
      }, 500);
    } catch (e) {
      console.error('Error in onReady:', e);
    }
  };

  const handleStateChange = (event: any) => {
    const state = event.data;
    
    if (state === window.YT.PlayerState.PLAYING) {
      setIsLoading(false);
      const dur = event.target.getDuration();
      if (dur > 0) setDuration(dur);
    } else if (state === window.YT.PlayerState.BUFFERING) {
      setIsLoading(true);
    } else if (state === window.YT.PlayerState.ENDED) {
      // Song ended - handle based on repeat mode
      if (repeat === 'one') {
        // Replay current song
        if (playerRef.current?.seekTo) {
          playerRef.current.seekTo(0, true);
          playerRef.current.playVideo();
        }
      } else {
        // Play next song
        playNext();
      }
      setCurrentTime(0);
    } else {
      setIsLoading(false);
    }
  };

  const handlePlayerError = (event: any) => {
    console.error('YouTube Player Error:', event.data);
    setIsLoading(false);
    
    const errorMessages: Record<number, string> = {
      2: 'Invalid video ID',
      5: 'HTML5 player error',
      100: 'Video not found or removed',
      101: 'Video cannot be played in embedded players',
      150: 'Video cannot be played in embedded players',
    };

    toast({
      title: 'Playback Error',
      description: errorMessages[event.data] || 'Unable to play this video.',
      variant: 'destructive',
    });

    // Auto-skip to next song on error
    if (hasNext) {
      setTimeout(() => {
        playNext();
        toast({
          title: 'Skipping to next song',
          description: 'The previous song was unavailable.',
        });
      }, 1500);
    }
  };

  // Update time progress
  useEffect(() => {
    if (timeUpdateRef.current) {
      clearInterval(timeUpdateRef.current);
      timeUpdateRef.current = null;
    }

    if (isPlaying && isPlayerReady && playerRef.current) {
      timeUpdateRef.current = setInterval(() => {
        try {
          if (playerRef.current?.getCurrentTime) {
            const time = playerRef.current.getCurrentTime();
            if (typeof time === 'number') setCurrentTime(time);
          }
        } catch (e) {}
      }, 500);
    }

    return () => {
      if (timeUpdateRef.current) {
        clearInterval(timeUpdateRef.current);
      }
    };
  }, [isPlaying, isPlayerReady]);

  // Handle play/pause
  useEffect(() => {
    if (!playerRef.current || !isPlayerReady) return;

    try {
      if (isPlaying) {
        playerRef.current.playVideo?.();
      } else {
        playerRef.current.pauseVideo?.();
      }
    } catch (e) {}
  }, [isPlaying, isPlayerReady]);

  // Handle volume changes
  useEffect(() => {
    if (!playerRef.current || !isPlayerReady) return;

    try {
      playerRef.current.setVolume?.(isMuted ? 0 : volume);
    } catch (e) {}
  }, [volume, isMuted, isPlayerReady]);

  const checkIfFavorite = async () => {
    if (!user || !currentSong) return;

    const { data } = await supabase
      .from('favorites')
      .select('id')
      .eq('user_id', user.id)
      .eq('video_id', currentSong.videoId)
      .single();

    setIsFavorite(!!data);
  };

  const addToRecentlyPlayed = async () => {
    if (!user || !currentSong) return;

    try {
      await supabase.from('recently_played').insert({
        user_id: user.id,
        video_id: currentSong.videoId,
        title: currentSong.title,
        thumbnail_url: currentSong.thumbnailUrl,
        channel_name: currentSong.channelName,
        duration: currentSong.duration,
      });
    } catch (e) {}
  };

  const toggleFavorite = async () => {
    if (!user || !currentSong) return;

    if (isFavorite) {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('video_id', currentSong.videoId);

      if (!error) {
        setIsFavorite(false);
        toast({ title: 'Removed from favorites' });
      }
    } else {
      const { error } = await supabase.from('favorites').insert({
        user_id: user.id,
        video_id: currentSong.videoId,
        title: currentSong.title,
        thumbnail_url: currentSong.thumbnailUrl,
        channel_name: currentSong.channelName,
        duration: currentSong.duration,
      });

      if (!error) {
        setIsFavorite(true);
        toast({ title: 'Added to favorites' });
      }
    }
  };

  const handleShuffleClick = () => {
    toggleShuffle();
    toast({
      title: shuffle ? 'Shuffle off' : 'Shuffle on',
      description: shuffle ? 'Playing in order' : 'Playing in random order',
    });
  };

  const handleRepeatClick = () => {
    toggleRepeat();
    const messages = {
      'off': { title: 'Repeat off', desc: 'Queue will stop after last song' },
      'all': { title: 'Repeat all', desc: 'Queue will repeat' },
      'one': { title: 'Repeat one', desc: 'Current song will repeat' },
    };
    // Next state after toggle
    const nextState = repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off';
    toast({
      title: messages[nextState].title,
      description: messages[nextState].desc,
    });
  };

  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeek = (value: number[]) => {
    const newTime = value[0];
    setCurrentTime(newTime);
    if (playerRef.current?.seekTo) {
      playerRef.current.seekTo(newTime, true);
    }
  };

  /**
   * Toggle fullscreen mode with validation
   * Validates:
   * - Song must be loaded
   * - Player must be ready
   */
  const toggleFullscreen = () => {
    // Validation: Check if song is loaded
    if (!currentSong) {
      toast({
        title: 'No song playing',
        description: 'Please play a song first to use fullscreen mode.',
        variant: 'destructive',
      });
      return;
    }

    // Validation: Check if player is ready
    if (!isPlayerReady && !isFullscreen) {
      toast({
        title: 'Player loading',
        description: 'Please wait for the player to load.',
        variant: 'destructive',
      });
      return;
    }

    setIsFullscreen(!isFullscreen);
  };

  // Handle escape key to exit fullscreen
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    if (isFullscreen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when fullscreen
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  // Fetch lyrics when fullscreen opens or song changes
  useEffect(() => {
    const loadLyrics = async () => {
      if (!currentSong || !isFullscreen) return;

      setLyricsLoading(true);
      setLyricsError(null);

      try {
        const result = await fetchLyrics(currentSong.title, currentSong.channelName);
        
        if (result.lyrics) {
          const formattedLyrics = formatLyrics(result.lyrics);
          setLyrics(formattedLyrics);
          setLyricsError(null);
        } else {
          setLyrics(null);
          setLyricsError(result.error || 'Lyrics not available');
        }
      } catch (error) {
        console.error('Error fetching lyrics:', error);
        setLyrics(null);
        setLyricsError('Failed to load lyrics');
      } finally {
        setLyricsLoading(false);
      }
    };

    loadLyrics();
  }, [currentSong?.videoId, isFullscreen]);

  if (!currentSong) return null;

  return (
    <div className="border-t border-border bg-card/95 backdrop-blur px-4 py-3 transition-colors duration-300">
      <div
        ref={containerRef}
        className="fixed -left-[9999px] -top-[9999px] w-[280px] h-[158px] pointer-events-none"
        style={{ opacity: 0.01 }}
      />

      <div className="flex items-center justify-between gap-4">
        {/* Song Info */}
        <div className="flex items-center gap-3 min-w-0 w-1/4">
          {/* Clickable thumbnail to open fullscreen */}
          <div 
            className="relative cursor-pointer group"
            onClick={toggleFullscreen}
            title="Click to expand"
          >
            <img
              src={currentSong.thumbnailUrl}
              alt={currentSong.title}
              className="h-14 w-14 rounded object-cover flex-shrink-0 group-hover:brightness-75 transition"
            />
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded">
                <Loader2 className="h-6 w-6 text-white animate-spin" />
              </div>
            )}
            {/* Expand icon on hover */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
              <Maximize2 className="h-5 w-5 text-white" />
            </div>
          </div>
          <div className="min-w-0">
            <p className="font-medium text-foreground text-sm truncate">{currentSong.title}</p>
            <p className="text-xs text-muted-foreground truncate">{currentSong.channelName}</p>
          </div>
          {/* Favorite button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleFavorite}
            className={`flex-shrink-0 ${isFavorite ? 'text-[#1DB954]' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </Button>
          {/* Add to Playlist button */}
          <AddToPlaylistButton song={currentSong} size="sm" />
        </div>

        {/* Player Controls */}
        <div className="flex flex-col items-center gap-1 flex-1 max-w-2xl">
          <div className="flex items-center gap-2">
            {/* Shuffle Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleShuffleClick}
              className={`h-8 w-8 ${shuffle ? 'text-[#1DB954]' : 'text-muted-foreground hover:text-foreground'}`}
              title={shuffle ? 'Shuffle on' : 'Shuffle off'}
            >
              <Shuffle className="h-4 w-4" />
            </Button>

            {/* Previous Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={playPrevious}
              disabled={!hasPrevious && repeat === 'off'}
              className="text-muted-foreground hover:text-foreground h-8 w-8 disabled:opacity-30"
              title="Previous"
            >
              <SkipBack className="h-4 w-4" />
            </Button>

            {/* Play/Pause Button */}
            <Button
              onClick={isPlaying ? pauseSong : resumeSong}
              disabled={isLoading && !isPlayerReady}
              className="h-9 w-9 rounded-full bg-white hover:bg-zinc-200 text-black disabled:opacity-50"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isLoading && !isPlayerReady ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4 ml-0.5" />
              )}
            </Button>

            {/* Next Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={playNext}
              disabled={!hasNext}
              className="text-muted-foreground hover:text-foreground h-8 w-8 disabled:opacity-30"
              title="Next"
            >
              <SkipForward className="h-4 w-4" />
            </Button>

            {/* Repeat Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRepeatClick}
              className={`h-8 w-8 relative ${repeat !== 'off' ? 'text-[#1DB954]' : 'text-muted-foreground hover:text-foreground'}`}
              title={repeat === 'off' ? 'Repeat off' : repeat === 'all' ? 'Repeat all' : 'Repeat one'}
            >
              {repeat === 'one' ? (
                <Repeat1 className="h-4 w-4" />
              ) : (
                <Repeat className="h-4 w-4" />
              )}
              {repeat !== 'off' && (
                <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#1DB954] rounded-full" />
              )}
            </Button>
          </div>

          {/* Progress Bar */}
          <div className="flex items-center gap-2 w-full">
            <span className="text-xs text-muted-foreground w-10 text-right">
              {formatTime(currentTime)}
            </span>
            <Slider
              value={[currentTime]}
              max={duration || 100}
              step={1}
              onValueChange={handleSeek}
              className="flex-1"
              disabled={!isPlayerReady}
            />
            <span className="text-xs text-muted-foreground w-10">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume Control & Fullscreen */}
        <div className="flex items-center gap-2 w-1/4 justify-end">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMuted(!isMuted)}
            className="text-muted-foreground hover:text-foreground h-8 w-8"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </Button>
          <Slider
            value={[isMuted ? 0 : volume]}
            max={100}
            step={1}
            onValueChange={(value) => {
              setVolume(value[0]);
              setIsMuted(false);
            }}
            className="w-24"
          />
          {/* Fullscreen/Expand Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleFullscreen}
            className="text-muted-foreground hover:text-foreground h-8 w-8"
            title="Expand player"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Fullscreen Overlay - Slides up from bottom like Spotify */}
      {isFullscreen && (
        <>
          {/* Backdrop - Click to close */}
          <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300"
            style={{ zIndex: 9998 }}
            onClick={() => setIsFullscreen(false)}
          />
          
          {/* Fullscreen Panel - Slides up from bottom */}
          <div 
            className="fixed inset-x-0 bottom-0 bg-gradient-to-b from-zinc-800 via-zinc-900 to-black rounded-t-[2rem] overflow-hidden shadow-2xl transition-transform duration-300 ease-out"
            style={{ 
              zIndex: 9999, 
              height: 'calc(100vh - 10px)',
              animation: 'slideUp 0.3s ease-out'
            }}
          >
            {/* Top Bar with drag handle and close */}
            <div className="sticky top-0 bg-gradient-to-b from-zinc-800 to-transparent pt-2 pb-4 px-4 flex items-center justify-between" style={{ zIndex: 10000 }}>
              {/* Drag handle indicator - center */}
              <div className="flex-1" />
              <div 
                className="w-10 h-1 bg-zinc-500 rounded-full cursor-pointer hover:bg-zinc-400 transition"
                onClick={() => setIsFullscreen(false)}
                title="Click to minimize"
              />
              {/* Close Button - Right */}
              <div className="flex-1 flex justify-end">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsFullscreen(false)}
                  className="text-white/70 hover:text-white h-8 w-8 hover:bg-white/10 rounded-full"
                  title="Close (Esc)"
                >
                  <Minimize2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="h-[calc(100%-60px)] overflow-auto">
              {/* Main Content - Two Column Layout */}
              <div className="min-h-full flex flex-col lg:flex-row">
            {/* Left Side - Album Art & Controls */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12">
              {/* Album Art - Large */}
              <div className="relative mb-6">
                <div className={`w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 rounded-2xl shadow-2xl overflow-hidden ${isPlaying ? '' : ''}`}>
                  <img
                    src={currentSong.thumbnailUrl}
                    alt={currentSong.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-2xl">
                    <Loader2 className="h-12 w-12 text-white animate-spin" />
                  </div>
                )}
                {/* Playing animation */}
                {isPlaying && !isLoading && (
                  <div className="absolute bottom-4 right-4 flex items-center gap-1.5 bg-[#1DB954] px-3 py-2 rounded-full">
                    <div className="flex items-center gap-0.5">
                      <span className="w-1 h-3 bg-black rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1 h-4 bg-black rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1 h-2 bg-black rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-black text-sm font-semibold ml-1">Playing</span>
                  </div>
                )}
              </div>

              {/* Song Info */}
              <div className="text-center mb-6 max-w-md">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-2 line-clamp-2">
                  {currentSong.title}
                </h1>
                <p className="text-base sm:text-lg text-zinc-400">{currentSong.channelName}</p>
              </div>

              {/* Progress Bar */}
              <div className="w-full max-w-md mb-6">
                <Slider
                  value={[currentTime]}
                  max={duration || 100}
                  step={1}
                  onValueChange={handleSeek}
                  className="w-full"
                  disabled={!isPlayerReady}
                />
                <div className="flex justify-between mt-2">
                  <span className="text-sm text-zinc-400">{formatTime(currentTime)}</span>
                  <span className="text-sm text-zinc-400">{formatTime(duration)}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-3 sm:gap-5">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleShuffleClick}
                  className={`h-10 w-10 sm:h-12 sm:w-12 ${shuffle ? 'text-[#1DB954]' : 'text-zinc-400 hover:text-white'}`}
                >
                  <Shuffle className="h-5 w-5 sm:h-6 sm:w-6" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={playPrevious}
                  disabled={!hasPrevious && repeat === 'off'}
                  className="text-zinc-400 hover:text-white h-10 w-10 sm:h-12 sm:w-12 disabled:opacity-30"
                >
                  <SkipBack className="h-5 w-5 sm:h-6 sm:w-6" />
                </Button>

                <Button
                  onClick={isPlaying ? pauseSong : resumeSong}
                  disabled={isLoading && !isPlayerReady}
                  className="h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-white hover:bg-zinc-200 text-black"
                >
                  {isLoading && !isPlayerReady ? (
                    <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="h-6 w-6 sm:h-8 sm:w-8" />
                  ) : (
                    <Play className="h-6 w-6 sm:h-8 sm:w-8 ml-1" />
                  )}
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={playNext}
                  disabled={!hasNext}
                  className="text-zinc-400 hover:text-white h-10 w-10 sm:h-12 sm:w-12 disabled:opacity-30"
                >
                  <SkipForward className="h-5 w-5 sm:h-6 sm:w-6" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleRepeatClick}
                  className={`h-10 w-10 sm:h-12 sm:w-12 ${repeat !== 'off' ? 'text-[#1DB954]' : 'text-zinc-400 hover:text-white'}`}
                >
                  {repeat === 'one' ? <Repeat1 className="h-5 w-5 sm:h-6 sm:w-6" /> : <Repeat className="h-5 w-5 sm:h-6 sm:w-6" />}
                </Button>
              </div>

              {/* Volume & Actions */}
              <div className="flex items-center gap-6 mt-6">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsMuted(!isMuted)}
                    className="text-zinc-400 hover:text-white h-9 w-9"
                  >
                    {isMuted || volume === 0 ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  </Button>
                  <Slider
                    value={[isMuted ? 0 : volume]}
                    max={100}
                    step={1}
                    onValueChange={(value) => {
                      setVolume(value[0]);
                      setIsMuted(false);
                    }}
                    className="w-24"
                  />
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleFavorite}
                  className={`h-9 w-9 ${isFavorite ? 'text-[#1DB954]' : 'text-zinc-400 hover:text-white'}`}
                >
                  <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
                </Button>

                <AddToPlaylistButton song={currentSong} size="sm" />
              </div>
            </div>

            {/* Right Side - Lyrics */}
            <div className="flex-1 flex flex-col bg-black/30 p-6 lg:p-12 lg:border-l lg:border-zinc-800 min-h-[400px]">
              <div className="flex items-center gap-2 mb-6">
                <MicVocal className="h-5 w-5 text-[#1DB954]" />
                <h2 className="text-xl font-bold text-white">Lyrics</h2>
              </div>

              {/* Lyrics Content */}
              <div className="flex-1 overflow-auto pr-2">
                {/* Loading State */}
                {lyricsLoading && (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 text-[#1DB954] animate-spin mb-4" />
                    <p className="text-zinc-400">Loading lyrics...</p>
                  </div>
                )}

                {/* Error State / No Lyrics */}
                {!lyricsLoading && !lyrics && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                      <MicVocal className="h-8 w-8 text-zinc-500" />
                    </div>
                    <p className="text-zinc-400 text-lg mb-2">
                      {lyricsError || 'Lyrics not available'}
                    </p>
                    <p className="text-zinc-500 text-sm max-w-xs mx-auto">
                      We couldn't find lyrics for this song. Try another song or enjoy the music!
                    </p>
                  </div>
                )}

                {/* Lyrics Display */}
                {!lyricsLoading && lyrics && lyrics.length > 0 && (
                  <div className="space-y-6 pb-8">
                    {lyrics.map((verse, index) => (
                      <p 
                        key={index} 
                        className="text-lg md:text-xl text-white/90 leading-relaxed whitespace-pre-line"
                      >
                        {verse}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              {/* Lyrics source info */}
              <div className="mt-4 pt-4 border-t border-zinc-800">
                <p className="text-zinc-600 text-xs text-center">
                  {lyrics ? 'Lyrics provided by lyrics.ovh' : 'Lyrics powered by lyrics.ovh API'}
                </p>
              </div>
            </div>
          </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
