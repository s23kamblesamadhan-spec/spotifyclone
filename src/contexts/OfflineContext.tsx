import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useToast } from '@/hooks/use-toast';

interface DownloadedSong {
  id: string;
  title: string;
  artist: string;
  thumbnail: string;
  downloadedAt: Date;
  size: string; // e.g., "3.2 MB"
}

interface OfflineContextType {
  isOnline: boolean;
  downloadedSongs: DownloadedSong[];
  isDownloading: boolean;
  downloadProgress: number;
  currentlyPlayingDownloaded: boolean;
  storageUsed: string;
  storageLimit: string;
  downloadSong: (song: Omit<DownloadedSong, 'downloadedAt' | 'size'>) => Promise<boolean>;
  removeSong: (id: string) => void;
  isDownloaded: (id: string) => boolean;
  setCurrentlyPlayingDownloaded: (value: boolean) => void;
  clearAllDownloads: () => void;
}

const OfflineContext = createContext<OfflineContextType | undefined>(undefined);

const STORAGE_KEY = 'spotify-downloaded-songs';
const MAX_STORAGE_MB = 500; // Simulated storage limit

export const OfflineProvider = ({ children }: { children: ReactNode }) => {
  const isOnline = useOnlineStatus();
  const { toast } = useToast();
  const [downloadedSongs, setDownloadedSongs] = useState<DownloadedSong[]>([]);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [currentlyPlayingDownloaded, setCurrentlyPlayingDownloaded] = useState(false);

  // Load downloaded songs from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setDownloadedSongs(parsed.map((s: DownloadedSong) => ({
          ...s,
          downloadedAt: new Date(s.downloadedAt)
        })));
      } catch (e) {
        console.error('Failed to parse downloaded songs:', e);
      }
    }
  }, []);

  // Save to localStorage when songs change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(downloadedSongs));
  }, [downloadedSongs]);

  // Show toast when going offline/online
  useEffect(() => {
    if (!isOnline) {
      toast({
        title: "You're offline",
        description: downloadedSongs.length > 0 
          ? `${downloadedSongs.length} downloaded songs available`
          : "No downloaded songs available",
        variant: downloadedSongs.length > 0 ? "default" : "destructive",
      });
    } else {
      // Only show "back online" if we were previously offline
      const wasOffline = sessionStorage.getItem('was-offline');
      if (wasOffline === 'true') {
        toast({
          title: "You're back online! 🎉",
          description: "All features are now available",
        });
      }
    }
    sessionStorage.setItem('was-offline', (!isOnline).toString());
  }, [isOnline]);

  const calculateStorageUsed = (): number => {
    return downloadedSongs.reduce((total, song) => {
      const size = parseFloat(song.size.replace(' MB', ''));
      return total + size;
    }, 0);
  };

  const storageUsed = `${calculateStorageUsed().toFixed(1)} MB`;
  const storageLimit = `${MAX_STORAGE_MB} MB`;

  const downloadSong = async (song: Omit<DownloadedSong, 'downloadedAt' | 'size'>): Promise<boolean> => {
    // Check if already downloaded
    if (downloadedSongs.some(s => s.id === song.id)) {
      toast({
        title: "Already downloaded",
        description: `"${song.title}" is already in your downloads`,
      });
      return false;
    }

    // Check if offline
    if (!isOnline) {
      toast({
        title: "Can't download while offline",
        description: "Connect to the internet to download songs",
        variant: "destructive",
      });
      return false;
    }

    // Simulate random file size between 2-5 MB
    const fileSize = (Math.random() * 3 + 2).toFixed(1);
    
    // Check storage limit
    if (calculateStorageUsed() + parseFloat(fileSize) > MAX_STORAGE_MB) {
      toast({
        title: "Storage full",
        description: "Remove some downloads to free up space",
        variant: "destructive",
      });
      return false;
    }

    setIsDownloading(true);
    setDownloadProgress(0);

    // Simulate download progress
    return new Promise((resolve) => {
      const duration = 2000 + Math.random() * 1500; // 2-3.5 seconds
      const interval = 50;
      const steps = duration / interval;
      let currentStep = 0;

      const progressInterval = setInterval(() => {
        currentStep++;
        const progress = Math.min((currentStep / steps) * 100, 100);
        setDownloadProgress(progress);

        if (currentStep >= steps) {
          clearInterval(progressInterval);
          
          const newSong: DownloadedSong = {
            ...song,
            downloadedAt: new Date(),
            size: `${fileSize} MB`,
          };

          setDownloadedSongs(prev => [...prev, newSong]);
          setIsDownloading(false);
          setDownloadProgress(0);

          toast({
            title: "Download complete! ✓",
            description: `"${song.title}" is now available offline`,
          });

          resolve(true);
        }
      }, interval);
    });
  };

  const removeSong = (id: string) => {
    const song = downloadedSongs.find(s => s.id === id);
    if (song) {
      setDownloadedSongs(prev => prev.filter(s => s.id !== id));
      toast({
        title: "Download removed",
        description: `"${song.title}" removed from downloads`,
      });
    }
  };

  const isDownloaded = (id: string): boolean => {
    return downloadedSongs.some(s => s.id === id);
  };

  const clearAllDownloads = () => {
    const count = downloadedSongs.length;
    setDownloadedSongs([]);
    toast({
      title: "Downloads cleared",
      description: `${count} songs removed from downloads`,
    });
  };

  return (
    <OfflineContext.Provider value={{
      isOnline,
      downloadedSongs,
      isDownloading,
      downloadProgress,
      currentlyPlayingDownloaded,
      storageUsed,
      storageLimit,
      downloadSong,
      removeSong,
      isDownloaded,
      setCurrentlyPlayingDownloaded,
      clearAllDownloads,
    }}>
      {children}
    </OfflineContext.Provider>
  );
};

export const useOffline = () => {
  const context = useContext(OfflineContext);
  if (!context) {
    throw new Error('useOffline must be used within an OfflineProvider');
  }
  return context;
};
