import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Song } from '@/lib/youtube';

type RepeatMode = 'off' | 'all' | 'one';

interface PlayerContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  originalQueue: Song[];
  currentIndex: number;
  shuffle: boolean;
  repeat: RepeatMode;
  playSong: (song: Song, playlist?: Song[]) => void;
  pauseSong: () => void;
  resumeSong: () => void;
  playNext: () => void;
  playPrevious: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  addToQueue: (song: Song) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  hasNext: boolean;
  hasPrevious: boolean;
}

const PlayerContext = createContext<PlayerContextType>({
  currentSong: null,
  isPlaying: false,
  queue: [],
  originalQueue: [],
  currentIndex: -1,
  shuffle: false,
  repeat: 'off',
  playSong: () => {},
  pauseSong: () => {},
  resumeSong: () => {},
  playNext: () => {},
  playPrevious: () => {},
  toggleShuffle: () => {},
  toggleRepeat: () => {},
  addToQueue: () => {},
  removeFromQueue: () => {},
  clearQueue: () => {},
  hasNext: false,
  hasPrevious: false,
});

export const usePlayer = () => useContext(PlayerContext);

// Fisher-Yates shuffle algorithm
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState<Song[]>([]);
  const [originalQueue, setOriginalQueue] = useState<Song[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('off');

  const playSong = useCallback((song: Song, playlist?: Song[]) => {
    if (playlist && playlist.length > 0) {
      // Playing from a playlist/list
      const songIndex = playlist.findIndex(s => s.videoId === song.videoId);
      setOriginalQueue(playlist);
      
      if (shuffle) {
        // Shuffle but keep current song first
        const otherSongs = playlist.filter(s => s.videoId !== song.videoId);
        const shuffledOthers = shuffleArray(otherSongs);
        setQueue([song, ...shuffledOthers]);
        setCurrentIndex(0);
      } else {
        setQueue(playlist);
        setCurrentIndex(songIndex >= 0 ? songIndex : 0);
      }
    } else {
      // Playing single song - add to queue
      const existingIndex = queue.findIndex(s => s.videoId === song.videoId);
      if (existingIndex >= 0) {
        setCurrentIndex(existingIndex);
      } else {
        setQueue(prev => [...prev, song]);
        setOriginalQueue(prev => [...prev, song]);
        setCurrentIndex(queue.length);
      }
    }
    
    setCurrentSong(song);
    setIsPlaying(true);
  }, [queue, shuffle]);

  const pauseSong = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const resumeSong = useCallback(() => {
    setIsPlaying(true);
  }, []);

  const playNext = useCallback(() => {
    if (queue.length === 0) return;

    let nextIndex: number;

    if (repeat === 'one') {
      // Repeat current song - just restart
      nextIndex = currentIndex;
    } else if (currentIndex < queue.length - 1) {
      // Play next song
      nextIndex = currentIndex + 1;
    } else if (repeat === 'all') {
      // Loop back to start
      nextIndex = 0;
    } else {
      // End of queue, stop playing
      setIsPlaying(false);
      return;
    }

    setCurrentIndex(nextIndex);
    setCurrentSong(queue[nextIndex]);
    setIsPlaying(true);
  }, [queue, currentIndex, repeat]);

  const playPrevious = useCallback(() => {
    if (queue.length === 0) return;

    let prevIndex: number;

    if (currentIndex > 0) {
      prevIndex = currentIndex - 1;
    } else if (repeat === 'all') {
      // Loop to end
      prevIndex = queue.length - 1;
    } else {
      // At start, restart current song
      prevIndex = 0;
    }

    setCurrentIndex(prevIndex);
    setCurrentSong(queue[prevIndex]);
    setIsPlaying(true);
  }, [queue, currentIndex, repeat]);

  const toggleShuffle = useCallback(() => {
    setShuffle(prev => {
      const newShuffle = !prev;
      
      if (newShuffle && originalQueue.length > 0) {
        // Enable shuffle - shuffle queue but keep current song in place
        const currentSongInQueue = queue[currentIndex];
        const otherSongs = originalQueue.filter(s => s.videoId !== currentSongInQueue?.videoId);
        const shuffledOthers = shuffleArray(otherSongs);
        
        if (currentSongInQueue) {
          setQueue([currentSongInQueue, ...shuffledOthers]);
          setCurrentIndex(0);
        } else {
          setQueue(shuffleArray(originalQueue));
          setCurrentIndex(0);
        }
      } else if (!newShuffle && originalQueue.length > 0) {
        // Disable shuffle - restore original order
        const currentSongInQueue = queue[currentIndex];
        setQueue(originalQueue);
        
        if (currentSongInQueue) {
          const newIndex = originalQueue.findIndex(s => s.videoId === currentSongInQueue.videoId);
          setCurrentIndex(newIndex >= 0 ? newIndex : 0);
        }
      }
      
      return newShuffle;
    });
  }, [queue, originalQueue, currentIndex]);

  const toggleRepeat = useCallback(() => {
    setRepeat(prev => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, []);

  const addToQueue = useCallback((song: Song) => {
    // Check if song already in queue
    if (queue.some(s => s.videoId === song.videoId)) {
      return;
    }
    setQueue(prev => [...prev, song]);
    setOriginalQueue(prev => [...prev, song]);
  }, [queue]);

  const removeFromQueue = useCallback((index: number) => {
    if (index < 0 || index >= queue.length) return;
    
    setQueue(prev => prev.filter((_, i) => i !== index));
    setOriginalQueue(prev => {
      const songToRemove = queue[index];
      return prev.filter(s => s.videoId !== songToRemove.videoId);
    });
    
    // Adjust current index if needed
    if (index < currentIndex) {
      setCurrentIndex(prev => prev - 1);
    } else if (index === currentIndex) {
      // Current song removed, play next or stop
      if (queue.length > 1) {
        const nextIndex = index < queue.length - 1 ? index : index - 1;
        setCurrentSong(queue[nextIndex === index ? index + 1 : nextIndex]);
      } else {
        setCurrentSong(null);
        setIsPlaying(false);
      }
    }
  }, [queue, currentIndex]);

  const clearQueue = useCallback(() => {
    setQueue([]);
    setOriginalQueue([]);
    setCurrentIndex(-1);
    setCurrentSong(null);
    setIsPlaying(false);
  }, []);

  const hasNext = currentIndex < queue.length - 1 || repeat === 'all' || repeat === 'one';
  const hasPrevious = currentIndex > 0 || repeat === 'all';

  return (
    <PlayerContext.Provider value={{
      currentSong,
      isPlaying,
      queue,
      originalQueue,
      currentIndex,
      shuffle,
      repeat,
      playSong,
      pauseSong,
      resumeSong,
      playNext,
      playPrevious,
      toggleShuffle,
      toggleRepeat,
      addToQueue,
      removeFromQueue,
      clearQueue,
      hasNext,
      hasPrevious,
    }}>
      {children}
    </PlayerContext.Provider>
  );
};
