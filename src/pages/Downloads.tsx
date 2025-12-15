import { Layout } from '@/components/Layout';
import { useOffline } from '@/contexts/OfflineContext';
import { StorageIndicator } from '@/components/OfflineIndicator';
import { Button } from '@/components/ui/button';
import { 
  Download, 
  Trash2, 
  Play, 
  Music, 
  WifiOff,
  CheckCircle,
  Clock,
  HardDrive
} from 'lucide-react';
import { usePlayer } from '@/contexts/PlayerContext';

export default function Downloads() {
  const { 
    downloadedSongs, 
    removeSong, 
    clearAllDownloads, 
    isOnline,
    storageUsed,
    storageLimit 
  } = useOffline();
  const { playSong } = usePlayer();

  const handlePlaySong = (song: typeof downloadedSongs[0]) => {
    playSong({
      videoId: song.id,
      title: song.title,
      channelName: song.artist,
      thumbnailUrl: song.thumbnail,
      duration: 'PT0S',
    });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Layout>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-[#1DB954] to-emerald-600 rounded-lg flex items-center justify-center">
                <Download className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Downloads</h1>
                <p className="text-zinc-400">
                  {downloadedSongs.length} songs • {storageUsed} used
                </p>
              </div>
            </div>
          </div>
          
          {downloadedSongs.length > 0 && (
            <Button
              onClick={clearAllDownloads}
              variant="outline"
              className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          )}
        </div>

        {/* Status Banner */}
        {!isOnline && (
          <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-center gap-3">
            <WifiOff className="h-5 w-5 text-amber-400" />
            <div>
              <p className="text-amber-400 font-medium">You're offline</p>
              <p className="text-amber-400/70 text-sm">Only downloaded songs can be played</p>
            </div>
          </div>
        )}

        {/* Storage Info */}
        <div className="mb-6">
          <StorageIndicator />
        </div>

        {/* Downloaded Songs List */}
        {downloadedSongs.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Music className="h-10 w-10 text-zinc-600" />
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">No downloads yet</h2>
            <p className="text-zinc-400 mb-6 max-w-md mx-auto">
              Download songs to listen offline. Look for the download button on any song card.
            </p>
            <div className="flex items-center justify-center gap-2 text-zinc-500 text-sm">
              <HardDrive className="h-4 w-4" />
              <span>{storageLimit} available for downloads</span>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {downloadedSongs.map((song, index) => (
              <div
                key={song.id}
                className="group flex items-center gap-4 p-3 rounded-lg hover:bg-zinc-800/50 transition"
              >
                {/* Index / Play */}
                <div className="w-8 text-center">
                  <span className="text-zinc-500 group-hover:hidden">{index + 1}</span>
                  <button
                    onClick={() => handlePlaySong(song)}
                    className="hidden group-hover:block text-white"
                  >
                    <Play className="h-4 w-4" />
                  </button>
                </div>

                {/* Thumbnail */}
                <img
                  src={song.thumbnail}
                  alt={song.title}
                  className="w-12 h-12 rounded object-cover"
                />

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-medium truncate">{song.title}</h3>
                  <p className="text-zinc-400 text-sm truncate">{song.artist}</p>
                </div>

                {/* Downloaded badge */}
                <div className="hidden md:flex items-center gap-1.5 text-[#1DB954] text-sm">
                  <CheckCircle className="h-4 w-4" />
                  <span>Downloaded</span>
                </div>

                {/* Date */}
                <div className="hidden md:flex items-center gap-1.5 text-zinc-500 text-sm w-28">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{formatDate(song.downloadedAt)}</span>
                </div>

                {/* Size */}
                <div className="text-zinc-500 text-sm w-16 text-right">
                  {song.size}
                </div>

                {/* Remove button */}
                <button
                  onClick={() => removeSong(song.id)}
                  className="p-2 text-zinc-500 hover:text-red-400 transition opacity-0 group-hover:opacity-100"
                  title="Remove download"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Tips Section */}
        {downloadedSongs.length > 0 && (
          <div className="mt-8 p-4 bg-zinc-800/30 rounded-lg">
            <h3 className="text-white font-medium mb-2">💡 Tips</h3>
            <ul className="text-zinc-400 text-sm space-y-1">
              <li>• Downloaded songs are available even when you're offline</li>
              <li>• Songs are stored locally and don't use mobile data</li>
              <li>• Remove songs you don't listen to anymore to free up space</li>
            </ul>
          </div>
        )}
      </div>
    </Layout>
  );
}
