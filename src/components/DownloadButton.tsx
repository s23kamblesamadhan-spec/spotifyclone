import { Download, Check, Loader2, Trash2 } from 'lucide-react';
import { useOffline } from '@/contexts/OfflineContext';
import { useState } from 'react';

interface DownloadButtonProps {
  song: {
    id: string;
    title: string;
    artist: string;
    thumbnail: string;
  };
  size?: 'sm' | 'md';
  showRemove?: boolean;
}

export const DownloadButton = ({ song, size = 'md', showRemove = true }: DownloadButtonProps) => {
  const { downloadSong, removeSong, isDownloaded, isDownloading, downloadProgress } = useOffline();
  const [isHovering, setIsHovering] = useState(false);
  
  const downloaded = isDownloaded(song.id);
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const buttonSize = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (downloaded && showRemove) {
      removeSong(song.id);
    } else if (!downloaded) {
      await downloadSong(song);
    }
  };

  if (isDownloading && !downloaded) {
    return (
      <div className={`${buttonSize} rounded-full bg-zinc-700 flex items-center justify-center relative`}>
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 36 36">
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-zinc-600"
          />
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray={`${downloadProgress} 100`}
            className="text-[#1DB954] transition-all duration-100"
          />
        </svg>
        <Loader2 className={`${iconSize} text-[#1DB954] animate-spin`} />
      </div>
    );
  }

  return (
    <button
      onClick={handleClick}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className={`
        ${buttonSize} rounded-full flex items-center justify-center transition-all duration-200
        ${downloaded 
          ? isHovering && showRemove
            ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' 
            : 'bg-[#1DB954]/20 text-[#1DB954]'
          : 'bg-zinc-700 hover:bg-zinc-600 text-zinc-300 hover:text-white'
        }
      `}
      title={downloaded ? (showRemove ? 'Remove download' : 'Downloaded') : 'Download for offline'}
    >
      {downloaded ? (
        isHovering && showRemove ? (
          <Trash2 className={iconSize} />
        ) : (
          <Check className={iconSize} />
        )
      ) : (
        <Download className={iconSize} />
      )}
    </button>
  );
};
