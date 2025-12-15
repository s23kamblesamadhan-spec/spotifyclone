import { WifiOff, Download, Music, Loader2, HardDrive } from 'lucide-react';
import { useOffline } from '@/contexts/OfflineContext';

export const OfflineIndicator = () => {
  const { isOnline, currentlyPlayingDownloaded, isDownloading, downloadProgress, downloadedSongs } = useOffline();

  if (isOnline && !currentlyPlayingDownloaded && !isDownloading) return null;

  return (
    <div className="flex items-center gap-2">
      {/* Downloading indicator */}
      {isDownloading && (
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-medium">
          <Loader2 className="h-3 w-3 animate-spin" />
          <span>{Math.round(downloadProgress)}%</span>
        </div>
      )}
      
      {/* Offline indicator */}
      {!isOnline && (
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/20 text-amber-400 rounded-full text-xs font-medium animate-pulse">
          <WifiOff className="h-3 w-3" />
          <span>Offline</span>
          {downloadedSongs.length > 0 && (
            <span className="ml-1 bg-amber-500/30 px-1.5 rounded-full">{downloadedSongs.length}</span>
          )}
        </div>
      )}
      
      {/* Playing downloaded song indicator */}
      {currentlyPlayingDownloaded && (
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#1DB954]/20 text-[#1DB954] rounded-full text-xs font-medium">
          <Download className="h-3 w-3" />
          <span>Downloaded</span>
        </div>
      )}
    </div>
  );
};

export const OfflineBanner = () => {
  const { isOnline, downloadedSongs, storageUsed } = useOffline();

  if (isOnline) return null;

  return (
    <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-black px-4 py-2.5 text-center text-sm font-medium">
      <div className="flex items-center justify-center gap-3">
        <WifiOff className="h-4 w-4" />
        <span>You're offline</span>
        <span className="text-black/60">•</span>
        {downloadedSongs.length > 0 ? (
          <>
            <Music className="h-4 w-4" />
            <span>{downloadedSongs.length} songs available ({storageUsed})</span>
          </>
        ) : (
          <span className="text-black/80">No downloaded songs available</span>
        )}
      </div>
    </div>
  );
};

export const StorageIndicator = () => {
  const { storageUsed, storageLimit, downloadedSongs } = useOffline();
  
  const usedMB = parseFloat(storageUsed.replace(' MB', ''));
  const limitMB = parseFloat(storageLimit.replace(' MB', ''));
  const percentage = (usedMB / limitMB) * 100;

  return (
    <div className="p-3 bg-zinc-800/50 rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-sm text-zinc-400">
          <HardDrive className="h-4 w-4" />
          <span>Offline Storage</span>
        </div>
        <span className="text-xs text-zinc-500">{downloadedSongs.length} songs</span>
      </div>
      <div className="h-2 bg-zinc-700 rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-300 ${
            percentage > 90 ? 'bg-red-500' : percentage > 70 ? 'bg-amber-500' : 'bg-[#1DB954]'
          }`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <p className="text-xs text-zinc-500 mt-1">{storageUsed} of {storageLimit} used</p>
    </div>
  );
};
