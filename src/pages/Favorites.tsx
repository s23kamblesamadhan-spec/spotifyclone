import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { SongCard } from '@/components/SongCard';
import { Song } from '@/lib/youtube';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { Heart } from 'lucide-react';

export default function Favorites() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadFavorites();
    }
  }, [user]);

  const loadFavorites = async () => {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedSongs: Song[] = data.map((fav) => ({
        videoId: fav.video_id,
        title: fav.title,
        channelName: fav.channel_name || '',
        thumbnailUrl: fav.thumbnail_url || '',
        duration: fav.duration || 'PT0S',
      }));

      setSongs(formattedSongs);
    } catch (error) {
      console.error('Error loading favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="p-8">
        <h1 className="mb-8 text-4xl font-bold text-foreground">Your Favorites</h1>
        
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-video w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            ))}
          </div>
        ) : songs.length === 0 ? (
          <div className="flex min-h-[400px] items-center justify-center text-center">
            <div>
              <Heart className="mx-auto h-16 w-16 text-muted-foreground" />
              <p className="mt-4 text-xl font-semibold text-foreground">No favorites yet</p>
              <p className="mt-2 text-muted-foreground">
                Start adding songs to your favorites to see them here
              </p>
            </div>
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