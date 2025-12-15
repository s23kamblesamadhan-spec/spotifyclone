import { Play, Pause } from 'lucide-react';
import { Song, formatDuration } from '@/lib/youtube';
import { usePlayer } from '@/contexts/PlayerContext';
import { DownloadButton } from './DownloadButton';
import { AddToPlaylistButton } from './AddToPlaylistButton';
import { useOffline } from '@/contexts/OfflineContext';

interface SongCardProps {
  song: Song;
  playlist?: Song[]; // Optional playlist for queue/shuffle functionality
}

export const SongCard = ({ song, playlist }: SongCardProps) => {
  const { playSong, currentSong, isPlaying, pauseSong, resumeSong } = usePlayer();
  const { isOnline, isDownloaded } = useOffline();
  const isCurrentSong = currentSong?.videoId === song.videoId;
  const songIsDownloaded = isDownloaded(song.videoId);

  // Can play if online OR if song is downloaded
  const canPlay = isOnline || songIsDownloaded;

  const handleClick = () => {
    if (!canPlay) return;
    
    if (isCurrentSong) {
      if (isPlaying) {
        pauseSong();
      } else {
        resumeSong();
      }
    } else {
      // Pass playlist if available for queue functionality
      playSong(song, playlist);
    }
  };

  return (
    <div 
      className={`group cursor-pointer bg-secondary/50 hover:bg-secondary rounded-lg p-4 transition-all duration-300 ${
        !canPlay ? 'opacity-50 cursor-not-allowed' : ''
      }`}
      onClick={handleClick}
    >
      <div className="relative mb-4">
        <img
          src={song.thumbnailUrl}
          alt={song.title}
          className="aspect-video w-full object-cover rounded-md shadow-lg"
        />
        
        {/* Play button */}
        <div className={`absolute bottom-2 right-2 rounded-full p-3 bg-[#1DB954] shadow-xl transition-all duration-300 ${
          isCurrentSong ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'
        } ${!canPlay ? 'bg-muted' : ''}`}>
          {isCurrentSong && isPlaying ? (
            <Pause className="h-5 w-5 text-black" />
          ) : (
            <Play className="h-5 w-5 text-black ml-0.5" />
          )}
        </div>
        
        {/* Action buttons - top right */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-1">
          {/* Add to Playlist button */}
          <AddToPlaylistButton song={song} size="sm" showTooltip={false} />
          {/* Download button */}
          <DownloadButton 
            song={{
              id: song.videoId,
              title: song.title,
              artist: song.channelName,
              thumbnail: song.thumbnailUrl,
            }}
            size="sm"
          />
        </div>
        
        {/* Downloaded badge */}
        {songIsDownloaded && (
          <div className="absolute top-2 left-2 bg-[#1DB954] text-black text-xs font-bold px-2 py-0.5 rounded-full">
            ✓ Offline
          </div>
        )}
        
        {/* Duration */}
        <div className="absolute bottom-2 left-2 rounded bg-black/80 px-2 py-1 text-xs text-white font-medium">
          {formatDuration(song.duration)}
        </div>
        
        {/* Offline unavailable overlay */}
        {!canPlay && (
          <div className="absolute inset-0 bg-black/60 rounded-md flex items-center justify-center">
            <span className="text-xs text-muted-foreground font-medium">Offline unavailable</span>
          </div>
        )}
      </div>
      <h3 className={`font-semibold line-clamp-2 mb-1 ${isCurrentSong ? 'text-[#1DB954]' : 'text-foreground'}`}>
        {song.title}
      </h3>
      <p className="text-sm text-muted-foreground truncate">{song.channelName}</p>
    </div>
  );
};