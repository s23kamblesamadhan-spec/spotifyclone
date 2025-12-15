import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { SongCard } from '@/components/SongCard';
import { Song } from '@/lib/youtube';
import { getTrendingMusic, hasYouTubeApiKey } from '@/lib/youtubeApi';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { RefreshCw, AlertCircle } from 'lucide-react';

export default function Home() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTrending();
  }, []);

  const loadTrending = async () => {
    setLoading(true);
    setError(null);
    
    try {
      let results: Song[] = [];

      // Try client-side YouTube API first (if key is configured)
      if (hasYouTubeApiKey()) {
        try {
          results = await getTrendingMusic(20);
          if (results.length > 0) {
            setSongs(results);
            return;
          }
        } catch (clientErr) {
          console.log('Client-side YouTube API failed, trying Supabase...');
        }
      }

      // Try Supabase Edge Function as fallback
      try {
        const { data, error } = await supabase.functions.invoke('youtube-trending', {
          body: { maxResults: 20 },
        });

        if (!error && data?.results && data.results.length > 0) {
          setSongs(data.results);
          return;
        }
      } catch (supabaseErr) {
        console.log('Supabase function failed, using sample data...');
      }

      // Fall back to sample songs
      setSongs(getSampleSongs());
      setError('Using sample data. Add VITE_YOUTUBE_API_KEY to .env for real trending.');
    } catch (err: any) {
      console.error('Error loading trending:', err);
      setSongs(getSampleSongs());
      setError('Using sample data. YouTube API not configured.');
    } finally {
      setLoading(false);
    }
  };

  // Sample songs for demo/fallback - using NCS and embed-friendly videos
  const getSampleSongs = (): Song[] => [
    {
      videoId: 'K4DyBUG242c',
      title: 'Cartoon - On & On (feat. Daniel Levi)',
      channelName: 'NoCopyrightSounds',
      thumbnailUrl: 'https://i.ytimg.com/vi/K4DyBUG242c/hqdefault.jpg',
      duration: 'PT3M28S',
    },
    {
      videoId: 'J2X5mJ3HDYE',
      title: 'DEAF KEV - Invincible',
      channelName: 'NoCopyrightSounds',
      thumbnailUrl: 'https://i.ytimg.com/vi/J2X5mJ3HDYE/hqdefault.jpg',
      duration: 'PT4M33S',
    },
    {
      videoId: 'bM7SZ5SBzyY',
      title: 'Elektronomia - Sky High',
      channelName: 'NoCopyrightSounds',
      thumbnailUrl: 'https://i.ytimg.com/vi/bM7SZ5SBzyY/hqdefault.jpg',
      duration: 'PT4M18S',
    },
    {
      videoId: '__CRWE-L45k',
      title: 'Elektronomia - Summersong 2018',
      channelName: 'NoCopyrightSounds',
      thumbnailUrl: 'https://i.ytimg.com/vi/__CRWE-L45k/hqdefault.jpg',
      duration: 'PT4M34S',
    },
    {
      videoId: 'TW9d8vYrVFQ',
      title: 'Itro & Tobu - Cloud 9',
      channelName: 'NoCopyrightSounds',
      thumbnailUrl: 'https://i.ytimg.com/vi/TW9d8vYrVFQ/hqdefault.jpg',
      duration: 'PT4M34S',
    },
    {
      videoId: 'n1WpP7iowLc',
      title: 'Tobu - Candyland',
      channelName: 'NoCopyrightSounds',
      thumbnailUrl: 'https://i.ytimg.com/vi/n1WpP7iowLc/hqdefault.jpg',
      duration: 'PT3M19S',
    },
    {
      videoId: 'AOeY-nDp7hI',
      title: 'Alan Walker - Lost Control',
      channelName: 'Alan Walker',
      thumbnailUrl: 'https://i.ytimg.com/vi/AOeY-nDp7hI/hqdefault.jpg',
      duration: 'PT3M38S',
    },
    {
      videoId: 'x5bM3p3VHBo',
      title: 'Tobu - Hope',
      channelName: 'NoCopyrightSounds',
      thumbnailUrl: 'https://i.ytimg.com/vi/x5bM3p3VHBo/hqdefault.jpg',
      duration: 'PT4M46S',
    },
  ];

  return (
    <Layout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-white">Trending Music</h1>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={loadTrending}
            disabled={loading}
            className="text-zinc-400 hover:text-white"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
        
        {error && songs.length > 0 && (
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <p className="text-yellow-500 text-sm">{error}</p>
          </div>
        )}
        
        {error && songs.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
            <p className="text-xl font-semibold text-white mb-2">Something went wrong</p>
            <p className="text-zinc-400 mb-4">{error}</p>
            <Button onClick={loadTrending} className="bg-[#1DB954] hover:bg-[#1ed760] text-black">
              Try Again
            </Button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-video w-full bg-zinc-800" />
                <Skeleton className="h-4 w-full bg-zinc-800" />
                <Skeleton className="h-3 w-2/3 bg-zinc-800" />
              </div>
            ))}
          </div>
        ) : songs.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
            <p className="text-xl font-semibold text-white mb-2">No trending music found</p>
            <p className="text-zinc-400 mb-4">Try refreshing the page</p>
            <Button onClick={loadTrending} className="bg-[#1DB954] hover:bg-[#1ed760] text-black">
              Refresh
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {songs.map((song) => (
              <SongCard key={song.videoId} song={song} playlist={songs} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}