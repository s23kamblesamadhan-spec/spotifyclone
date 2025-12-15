import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { SongCard } from '@/components/SongCard';
import { Song } from '@/lib/youtube';
import { searchYouTube, hasYouTubeApiKey } from '@/lib/youtubeApi';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Sample songs for demo/fallback - using NCS videos that allow embedding
  const getSampleSearchResults = (searchQuery: string): Song[] => {
    const allSongs: Song[] = [
      { videoId: 'K4DyBUG242c', title: 'Cartoon - On & On (feat. Daniel Levi)', channelName: 'NoCopyrightSounds', thumbnailUrl: 'https://i.ytimg.com/vi/K4DyBUG242c/hqdefault.jpg', duration: 'PT3M28S' },
      { videoId: 'J2X5mJ3HDYE', title: 'DEAF KEV - Invincible', channelName: 'NoCopyrightSounds', thumbnailUrl: 'https://i.ytimg.com/vi/J2X5mJ3HDYE/hqdefault.jpg', duration: 'PT4M33S' },
      { videoId: 'bM7SZ5SBzyY', title: 'Elektronomia - Sky High', channelName: 'NoCopyrightSounds', thumbnailUrl: 'https://i.ytimg.com/vi/bM7SZ5SBzyY/hqdefault.jpg', duration: 'PT4M18S' },
      { videoId: '__CRWE-L45k', title: 'Elektronomia - Summersong 2018', channelName: 'NoCopyrightSounds', thumbnailUrl: 'https://i.ytimg.com/vi/__CRWE-L45k/hqdefault.jpg', duration: 'PT4M34S' },
      { videoId: 'TW9d8vYrVFQ', title: 'Itro & Tobu - Cloud 9', channelName: 'NoCopyrightSounds', thumbnailUrl: 'https://i.ytimg.com/vi/TW9d8vYrVFQ/hqdefault.jpg', duration: 'PT4M34S' },
      { videoId: 'n1WpP7iowLc', title: 'Tobu - Candyland', channelName: 'NoCopyrightSounds', thumbnailUrl: 'https://i.ytimg.com/vi/n1WpP7iowLc/hqdefault.jpg', duration: 'PT3M19S' },
      { videoId: 'AOeY-nDp7hI', title: 'Alan Walker - Lost Control', channelName: 'Alan Walker', thumbnailUrl: 'https://i.ytimg.com/vi/AOeY-nDp7hI/hqdefault.jpg', duration: 'PT3M38S' },
      { videoId: 'x5bM3p3VHBo', title: 'Tobu - Hope', channelName: 'NoCopyrightSounds', thumbnailUrl: 'https://i.ytimg.com/vi/x5bM3p3VHBo/hqdefault.jpg', duration: 'PT4M46S' },
      { videoId: 'lP26UCnoH9s', title: 'Tobu - Infectious', channelName: 'NoCopyrightSounds', thumbnailUrl: 'https://i.ytimg.com/vi/lP26UCnoH9s/hqdefault.jpg', duration: 'PT4M25S' },
      { videoId: 'yJg-Y5byMMw', title: 'Wiz Khalifa - See You Again (Piano)', channelName: 'Rousseau', thumbnailUrl: 'https://i.ytimg.com/vi/yJg-Y5byMMw/hqdefault.jpg', duration: 'PT4M10S' },
    ];
    
    const lowerQuery = searchQuery.toLowerCase();
    const filtered = allSongs.filter(song => 
      song.title.toLowerCase().includes(lowerQuery) || 
      song.channelName.toLowerCase().includes(lowerQuery)
    );
    
    // If no matches, return all songs as suggestions
    return filtered.length > 0 ? filtered : allSongs;
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setSearched(true);
    setError(null);

    try {
      let results: Song[] = [];

      // Try client-side YouTube API first (if key is configured)
      if (hasYouTubeApiKey()) {
        try {
          results = await searchYouTube(query, 20);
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
        const { data, error } = await supabase.functions.invoke('youtube-search', {
          body: { query, maxResults: 20 },
        });

        if (!error && data?.results && data.results.length > 0) {
          setSongs(data.results);
          return;
        }
      } catch (supabaseErr) {
        console.log('Supabase function failed, using sample data...');
      }

      // Fall back to sample results
      const sampleResults = getSampleSearchResults(query);
      setSongs(sampleResults);
      if (sampleResults.length > 0) {
        setError('Showing sample results. Add VITE_YOUTUBE_API_KEY to .env for real search.');
      }
    } catch (err: any) {
      console.error('Error searching:', err);
      const sampleResults = getSampleSearchResults(query);
      setSongs(sampleResults);
      setError('Showing sample results. YouTube API not configured.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="p-8">
        <h1 className="mb-8 text-4xl font-bold text-white">Search Music</h1>
        
        <form onSubmit={handleSearch} className="mb-8 flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
            <Input
              placeholder="Search for songs, artists, or albums..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500"
            />
          </div>
          <Button 
            type="submit" 
            disabled={loading}
            className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-semibold"
          >
            {loading ? 'Searching...' : 'Search'}
          </Button>
        </form>

        {error && songs.length > 0 && (
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <p className="text-yellow-500 text-sm">{error}</p>
          </div>
        )}

        {error && songs.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
            <p className="text-xl font-semibold text-white mb-2">Search failed</p>
            <p className="text-zinc-400 mb-4">{error}</p>
            <Button 
              onClick={() => setError(null)} 
              className="bg-[#1DB954] hover:bg-[#1ed760] text-black"
            >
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
        ) : searched && songs.length === 0 ? (
          <div className="flex min-h-[400px] items-center justify-center text-center">
            <div>
              <p className="text-xl font-semibold text-white">No results found</p>
              <p className="mt-2 text-zinc-400">Try searching for something else</p>
            </div>
          </div>
        ) : songs.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {songs.map((song) => (
              <SongCard key={song.videoId} song={song} playlist={songs} />
            ))}
          </div>
        ) : (
          <div className="flex min-h-[400px] items-center justify-center text-center">
            <div>
              <Search className="mx-auto h-16 w-16 text-zinc-600" />
              <p className="mt-4 text-xl font-semibold text-white">Search for music</p>
              <p className="mt-2 text-zinc-400">
                Find your favorite songs and artists
              </p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}