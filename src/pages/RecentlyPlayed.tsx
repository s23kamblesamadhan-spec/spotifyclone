import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { usePlayer } from '@/contexts/PlayerContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import {
  Clock,
  Play,
  Pause,
  Trash2,
  Music,
  Calendar,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import { Song } from '@/lib/youtube';
import { DownloadButton } from '@/components/DownloadButton';
import { AddToPlaylistButton } from '@/components/AddToPlaylistButton';

interface RecentlyPlayedItem {
  id: string;
  video_id: string;
  title: string;
  thumbnail_url: string;
  channel_name: string;
  duration: string;
  played_at: string;
}

export default function RecentlyPlayed() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { playSong, currentSong, isPlaying, pauseSong, resumeSong } = usePlayer();
  const [recentSongs, setRecentSongs] = useState<RecentlyPlayedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    if (user) {
      loadRecentlyPlayed();
    }
  }, [user]);

  const loadRecentlyPlayed = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('recently_played')
        .select('*')
        .eq('user_id', user.id)
        .order('played_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      
      // Remove duplicates, keeping only the most recent play of each song
      const uniqueSongs = data?.reduce((acc: RecentlyPlayedItem[], current) => {
        const exists = acc.find(item => item.video_id === current.video_id);
        if (!exists) {
          acc.push(current);
        }
        return acc;
      }, []) || [];

      setRecentSongs(uniqueSongs);
    } catch (error) {
      console.error('Error loading recently played:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlay = (item: RecentlyPlayedItem) => {
    const song: Song = {
      videoId: item.video_id,
      title: item.title,
      channelName: item.channel_name,
      thumbnailUrl: item.thumbnail_url,
      duration: item.duration,
    };

    const isCurrentSong = currentSong?.videoId === item.video_id;
    
    if (isCurrentSong) {
      if (isPlaying) {
        pauseSong();
      } else {
        resumeSong();
      }
    } else {
      playSong(song);
    }
  };

  const handleRemove = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    
    // Optimistically remove from UI first
    const songToRemove = recentSongs.find(s => s.id === id);
    setRecentSongs(prev => prev.filter(s => s.id !== id));
    
    try {
      const { error } = await supabase
        .from('recently_played')
        .delete()
        .eq('id', id);

      if (error) {
        // Restore if failed
        if (songToRemove) {
          setRecentSongs(prev => [...prev, songToRemove].sort(
            (a, b) => new Date(b.played_at).getTime() - new Date(a.played_at).getTime()
          ));
        }
        toast({
          title: 'Error',
          description: 'Failed to remove song from history',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Removed',
          description: 'Song removed from history',
        });
      }
    } catch (error) {
      console.error('Error removing song:', error);
    }
  };

  const handleClearAll = async () => {
    if (!user) return;
    
    setClearing(true);
    setShowClearConfirm(false);
    
    // Store current songs for potential restore
    const previousSongs = [...recentSongs];
    
    // Optimistically clear UI
    setRecentSongs([]);
    
    try {
      // Delete all records for this user
      const { error, count } = await supabase
        .from('recently_played')
        .delete()
        .eq('user_id', user.id)
        .select();

      if (error) {
        // Restore if failed
        setRecentSongs(previousSongs);
        toast({
          title: 'Error',
          description: `Failed to clear history: ${error.message}`,
          variant: 'destructive',
        });
        console.error('Clear history error:', error);
      } else {
        toast({
          title: 'History cleared',
          description: 'Your listening history has been cleared',
        });
      }
    } catch (error: any) {
      // Restore if failed
      setRecentSongs(previousSongs);
      toast({
        title: 'Error',
        description: 'Failed to clear history',
        variant: 'destructive',
      });
      console.error('Error clearing history:', error);
    } finally {
      setClearing(false);
    }
  };

  const formatPlayedAt = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const groupByDate = (songs: RecentlyPlayedItem[]) => {
    const groups: { [key: string]: RecentlyPlayedItem[] } = {};
    
    songs.forEach(song => {
      const date = new Date(song.played_at);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      let key: string;
      if (date.toDateString() === today.toDateString()) {
        key = 'Today';
      } else if (date.toDateString() === yesterday.toDateString()) {
        key = 'Yesterday';
      } else {
        key = date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
      }

      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(song);
    });

    return groups;
  };

  const groupedSongs = groupByDate(recentSongs);

  return (
    <Layout>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg">
              <Clock className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Recently Played</h1>
              <p className="text-muted-foreground">
                {recentSongs.length} {recentSongs.length === 1 ? 'song' : 'songs'} in history
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={loadRecentlyPlayed}
              disabled={loading}
              className="text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            {recentSongs.length > 0 && !showClearConfirm && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowClearConfirm(true)}
                disabled={clearing}
                className="border-red-500/50 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear History
              </Button>
            )}
            {showClearConfirm && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
                <AlertTriangle className="h-4 w-4 text-red-400" />
                <span className="text-sm text-red-400">Clear all?</span>
                <Button
                  size="sm"
                  onClick={handleClearAll}
                  disabled={clearing}
                  className="bg-red-500 hover:bg-red-600 text-white h-7 px-3"
                >
                  {clearing ? 'Clearing...' : 'Yes'}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowClearConfirm(false)}
                  className="text-muted-foreground h-7 px-3"
                >
                  No
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-3">
                <Skeleton className="w-12 h-12 rounded" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-3/4 mb-2" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : recentSongs.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
              <Music className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">No listening history</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Songs you play will appear here. Start listening to build your history!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedSongs).map(([date, songs]) => (
              <div key={date}>
                {/* Date Header */}
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                    {date}
                  </h2>
                </div>

                {/* Songs List */}
                <div className="space-y-1">
                  {songs.map((song, index) => {
                    const isCurrentSong = currentSong?.videoId === song.video_id;
                    const isCurrentPlaying = isCurrentSong && isPlaying;

                    return (
                      <div
                        key={song.id}
                        className={`group flex items-center gap-4 p-3 rounded-lg transition-colors cursor-pointer
                          ${isCurrentSong ? 'bg-primary/10' : 'hover:bg-secondary/50'}`}
                        onClick={() => handlePlay(song)}
                      >
                        {/* Index / Play Button */}
                        <div className="w-8 text-center">
                          <span className={`text-sm group-hover:hidden ${isCurrentSong ? 'text-primary' : 'text-muted-foreground'}`}>
                            {isCurrentPlaying ? (
                              <div className="flex items-center justify-center gap-0.5">
                                <span className="w-1 h-3 bg-primary rounded-full animate-pulse" />
                                <span className="w-1 h-4 bg-primary rounded-full animate-pulse delay-75" />
                                <span className="w-1 h-2 bg-primary rounded-full animate-pulse delay-150" />
                              </div>
                            ) : (
                              index + 1
                            )}
                          </span>
                          <button className="hidden group-hover:block text-foreground">
                            {isCurrentPlaying ? (
                              <Pause className="h-4 w-4" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                          </button>
                        </div>

                        {/* Thumbnail */}
                        <img
                          src={song.thumbnail_url}
                          alt={song.title}
                          className="w-12 h-12 rounded object-cover"
                        />

                        {/* Song Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className={`font-medium truncate ${isCurrentSong ? 'text-primary' : 'text-foreground'}`}>
                            {song.title}
                          </h3>
                          <p className="text-sm text-muted-foreground truncate">
                            {song.channel_name}
                          </p>
                        </div>

                        {/* Time Played */}
                        <div className="hidden md:flex items-center gap-1.5 text-muted-foreground text-sm">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{formatPlayedAt(song.played_at)}</span>
                        </div>

                        {/* Add to Playlist Button */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                          <AddToPlaylistButton
                            song={{
                              videoId: song.video_id,
                              title: song.title,
                              channelName: song.channel_name,
                              thumbnailUrl: song.thumbnail_url,
                              duration: song.duration,
                            }}
                            size="sm"
                          />
                        </div>

                        {/* Download Button */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                          <DownloadButton
                            song={{
                              id: song.video_id,
                              title: song.title,
                              artist: song.channel_name,
                              thumbnail: song.thumbnail_url,
                            }}
                            size="sm"
                          />
                        </div>

                        {/* Remove Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemove(song.id);
                          }}
                          className="p-2 text-muted-foreground hover:text-red-400 transition opacity-0 group-hover:opacity-100"
                          title="Remove from history"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
