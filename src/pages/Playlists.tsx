import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { usePlayer } from '@/contexts/PlayerContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Song } from '@/lib/youtube';
import {
  Music,
  Plus,
  Play,
  Pause,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  Clock,
  Loader2,
  ListMusic,
  AlertTriangle,
  ChevronLeft,
  Shuffle,
  ListPlus,
} from 'lucide-react';
import { AddToPlaylistButton } from '@/components/AddToPlaylistButton';

interface Playlist {
  id: string;
  name: string;
  description: string | null;
  thumbnail_url: string | null;
  created_at: string;
  updated_at: string;
  song_count?: number;
}

interface PlaylistItem {
  id: string;
  video_id: string;
  title: string;
  thumbnail_url: string | null;
  channel_name: string | null;
  duration: string | null;
  position: number;
}

interface FormErrors {
  name?: string;
  description?: string;
}

type ViewMode = 'list' | 'detail' | 'create' | 'edit';

export default function Playlists() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { playSong, currentSong, isPlaying, pauseSong, resumeSong } = usePlayer();
  
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [playlistItems, setPlaylistItems] = useState<PlaylistItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  
  // Form state
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  
  // Delete confirmation
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Dropdown menu
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadPlaylists();
    }
  }, [user]);

  const loadPlaylists = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Get playlists with song count
      const { data: playlistsData, error } = await supabase
        .from('playlists')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;

      // Get song counts for each playlist
      const playlistsWithCounts = await Promise.all(
        (playlistsData || []).map(async (playlist) => {
          const { count } = await supabase
            .from('playlist_items')
            .select('*', { count: 'exact', head: true })
            .eq('playlist_id', playlist.id);
          
          return { ...playlist, song_count: count || 0 };
        })
      );

      setPlaylists(playlistsWithCounts);
    } catch (error) {
      console.error('Error loading playlists:', error);
      toast({
        title: 'Error',
        description: 'Failed to load playlists',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadPlaylistItems = async (playlistId: string) => {
    setLoadingItems(true);
    try {
      const { data, error } = await supabase
        .from('playlist_items')
        .select('*')
        .eq('playlist_id', playlistId)
        .order('position', { ascending: true });

      if (error) throw error;
      setPlaylistItems(data || []);
    } catch (error) {
      console.error('Error loading playlist items:', error);
      toast({
        title: 'Error',
        description: 'Failed to load playlist songs',
        variant: 'destructive',
      });
    } finally {
      setLoadingItems(false);
    }
  };

  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!formName.trim()) {
      errors.name = 'Playlist name is required';
    } else if (formName.trim().length < 1) {
      errors.name = 'Name must be at least 1 character';
    } else if (formName.trim().length > 100) {
      errors.name = 'Name must be less than 100 characters';
    }

    if (formDescription.length > 300) {
      errors.description = 'Description must be less than 300 characters';
    }

    // Check for duplicate names
    const isDuplicate = playlists.some(
      p => p.name.toLowerCase() === formName.trim().toLowerCase() && 
           p.id !== selectedPlaylist?.id
    );
    if (isDuplicate) {
      errors.name = 'A playlist with this name already exists';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreatePlaylist = async () => {
    if (!validateForm() || !user) return;

    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('playlists')
        .insert({
          user_id: user.id,
          name: formName.trim(),
          description: formDescription.trim() || null,
        })
        .select()
        .single();

      if (error) throw error;

      setPlaylists(prev => [{ ...data, song_count: 0 }, ...prev]);
      setViewMode('list');
      resetForm();
      
      toast({
        title: 'Playlist created! 🎉',
        description: `"${formName}" is ready. Add some songs!`,
      });
    } catch (error: any) {
      console.error('Error creating playlist:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to create playlist',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePlaylist = async () => {
    if (!validateForm() || !selectedPlaylist) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('playlists')
        .update({
          name: formName.trim(),
          description: formDescription.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedPlaylist.id);

      if (error) throw error;

      setPlaylists(prev => prev.map(p => 
        p.id === selectedPlaylist.id 
          ? { ...p, name: formName.trim(), description: formDescription.trim() || null }
          : p
      ));
      
      setSelectedPlaylist(prev => prev ? { ...prev, name: formName.trim(), description: formDescription.trim() || null } : null);
      setViewMode('detail');
      
      toast({
        title: 'Playlist updated',
        description: 'Your changes have been saved',
      });
    } catch (error: any) {
      console.error('Error updating playlist:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to update playlist',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePlaylist = async () => {
    if (!deletingId) return;

    setDeleting(true);
    try {
      const { error } = await supabase
        .from('playlists')
        .delete()
        .eq('id', deletingId);

      if (error) throw error;

      setPlaylists(prev => prev.filter(p => p.id !== deletingId));
      setShowDeleteConfirm(false);
      setDeletingId(null);
      
      if (selectedPlaylist?.id === deletingId) {
        setViewMode('list');
        setSelectedPlaylist(null);
      }
      
      toast({
        title: 'Playlist deleted',
        description: 'The playlist has been removed',
      });
    } catch (error: any) {
      console.error('Error deleting playlist:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete playlist',
        variant: 'destructive',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleRemoveSong = async (itemId: string) => {
    if (!selectedPlaylist) return;

    try {
      const { error } = await supabase
        .from('playlist_items')
        .delete()
        .eq('id', itemId);

      if (error) throw error;

      setPlaylistItems(prev => prev.filter(item => item.id !== itemId));
      setPlaylists(prev => prev.map(p => 
        p.id === selectedPlaylist.id 
          ? { ...p, song_count: (p.song_count || 1) - 1 }
          : p
      ));
      
      toast({ title: 'Song removed from playlist' });
    } catch (error) {
      console.error('Error removing song:', error);
      toast({
        title: 'Error',
        description: 'Failed to remove song',
        variant: 'destructive',
      });
    }
  };

  const handlePlaySong = (item: PlaylistItem) => {
    const song: Song = {
      videoId: item.video_id,
      title: item.title,
      channelName: item.channel_name || 'Unknown',
      thumbnailUrl: item.thumbnail_url || '',
      duration: item.duration || 'PT0S',
    };

    const allSongs: Song[] = playlistItems.map(i => ({
      videoId: i.video_id,
      title: i.title,
      channelName: i.channel_name || 'Unknown',
      thumbnailUrl: i.thumbnail_url || '',
      duration: i.duration || 'PT0S',
    }));

    const isCurrentSong = currentSong?.videoId === item.video_id;
    
    if (isCurrentSong) {
      if (isPlaying) {
        pauseSong();
      } else {
        resumeSong();
      }
    } else {
      playSong(song, allSongs);
    }
  };

  const handlePlayAll = () => {
    if (playlistItems.length === 0) return;
    handlePlaySong(playlistItems[0]);
  };

  const handleShufflePlay = () => {
    if (playlistItems.length === 0) return;
    const randomIndex = Math.floor(Math.random() * playlistItems.length);
    handlePlaySong(playlistItems[randomIndex]);
  };

  const openPlaylistDetail = (playlist: Playlist) => {
    setSelectedPlaylist(playlist);
    setViewMode('detail');
    loadPlaylistItems(playlist.id);
  };

  const openEditMode = (playlist: Playlist) => {
    setSelectedPlaylist(playlist);
    setFormName(playlist.name);
    setFormDescription(playlist.description || '');
    setFormErrors({});
    setViewMode('edit');
    setOpenMenuId(null);
  };

  const openCreateMode = () => {
    resetForm();
    setViewMode('create');
  };

  const resetForm = () => {
    setFormName('');
    setFormDescription('');
    setFormErrors({});
  };

  const confirmDelete = (playlistId: string) => {
    setDeletingId(playlistId);
    setShowDeleteConfirm(true);
    setOpenMenuId(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };


  // Delete Confirmation Modal
  const DeleteConfirmModal = () => (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-900 rounded-lg p-6 max-w-sm w-full">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center">
            <AlertTriangle className="h-5 w-5 text-red-500" />
          </div>
          <h3 className="text-lg font-bold text-white">Delete Playlist?</h3>
        </div>
        <p className="text-zinc-400 mb-6">
          This will permanently delete this playlist and all its songs. This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <Button
            variant="ghost"
            onClick={() => {
              setShowDeleteConfirm(false);
              setDeletingId(null);
            }}
            className="flex-1"
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeletePlaylist}
            disabled={deleting}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white"
          >
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete'}
          </Button>
        </div>
      </div>
    </div>
  );

  // Create/Edit Form View
  if (viewMode === 'create' || viewMode === 'edit') {
    return (
      <Layout>
        <div className="p-6 max-w-xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => {
                setViewMode(viewMode === 'edit' ? 'detail' : 'list');
                resetForm();
              }}
              className="w-10 h-10 bg-secondary hover:bg-secondary/80 rounded-full flex items-center justify-center transition"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h1 className="text-2xl font-bold text-foreground">
              {viewMode === 'create' ? 'Create Playlist' : 'Edit Playlist'}
            </h1>
          </div>

          <div className="space-y-6">
            {/* Playlist Cover */}
            <div className="flex justify-center">
              <div className="w-40 h-40 bg-secondary rounded-lg flex flex-col items-center justify-center gap-2">
                <Music className="h-12 w-12 text-muted-foreground" />
                <span className="text-muted-foreground text-sm">Playlist cover</span>
              </div>
            </div>

            {/* Name */}
            <div>
              <Label className="text-foreground font-semibold">Name *</Label>
              <Input
                placeholder="My Playlist"
                value={formName}
                onChange={(e) => {
                  setFormName(e.target.value);
                  if (formErrors.name) setFormErrors({ ...formErrors, name: undefined });
                }}
                className={`mt-2 bg-secondary border-border text-foreground ${formErrors.name ? 'border-red-500' : ''}`}
                maxLength={100}
              />
              <div className="flex justify-between mt-1">
                {formErrors.name && <p className="text-red-500 text-xs">{formErrors.name}</p>}
                <p className="text-muted-foreground text-xs ml-auto">{formName.length}/100</p>
              </div>
            </div>

            {/* Description */}
            <div>
              <Label className="text-foreground font-semibold">Description (optional)</Label>
              <Textarea
                placeholder="Add an optional description"
                value={formDescription}
                onChange={(e) => {
                  setFormDescription(e.target.value);
                  if (formErrors.description) setFormErrors({ ...formErrors, description: undefined });
                }}
                className={`mt-2 bg-secondary border-border text-foreground resize-none ${formErrors.description ? 'border-red-500' : ''}`}
                rows={3}
                maxLength={300}
              />
              <div className="flex justify-between mt-1">
                {formErrors.description && <p className="text-red-500 text-xs">{formErrors.description}</p>}
                <p className="text-muted-foreground text-xs ml-auto">{formDescription.length}/300</p>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              onClick={viewMode === 'create' ? handleCreatePlaylist : handleUpdatePlaylist}
              disabled={saving || !formName.trim()}
              className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-6 rounded-full"
            >
              {saving ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  {viewMode === 'create' ? 'Creating...' : 'Saving...'}
                </>
              ) : (
                viewMode === 'create' ? 'Create Playlist' : 'Save Changes'
              )}
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  // Playlist Detail View
  if (viewMode === 'detail' && selectedPlaylist) {
    return (
      <Layout>
        {showDeleteConfirm && <DeleteConfirmModal />}
        
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start gap-6 mb-8">
            <button
              onClick={() => {
                setViewMode('list');
                setSelectedPlaylist(null);
              }}
              className="mt-2 w-10 h-10 bg-secondary hover:bg-secondary/80 rounded-full flex items-center justify-center transition"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            
            <div className="w-48 h-48 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center shadow-xl">
              {playlistItems.length > 0 && playlistItems[0].thumbnail_url ? (
                <img 
                  src={playlistItems[0].thumbnail_url} 
                  alt={selectedPlaylist.name}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <Music className="h-20 w-20 text-white/80" />
              )}
            </div>

            <div className="flex-1">
              <p className="text-sm text-muted-foreground uppercase font-medium">Playlist</p>
              <h1 className="text-4xl font-bold text-foreground mt-1">{selectedPlaylist.name}</h1>
              {selectedPlaylist.description && (
                <p className="text-muted-foreground mt-2">{selectedPlaylist.description}</p>
              )}
              <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
                <span>{selectedPlaylist.song_count || playlistItems.length} songs</span>
                <span>•</span>
                <span>Created {formatDate(selectedPlaylist.created_at)}</span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 mt-6">
                <Button
                  onClick={handlePlayAll}
                  disabled={playlistItems.length === 0}
                  className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold rounded-full px-8"
                >
                  <Play className="h-5 w-5 mr-2" />
                  Play
                </Button>
                <Button
                  onClick={handleShufflePlay}
                  disabled={playlistItems.length === 0}
                  variant="outline"
                  className="rounded-full"
                >
                  <Shuffle className="h-4 w-4 mr-2" />
                  Shuffle
                </Button>
                <Button
                  onClick={() => openEditMode(selectedPlaylist)}
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  onClick={() => confirmDelete(selectedPlaylist.id)}
                  variant="ghost"
                  size="icon"
                  className="rounded-full text-red-400 hover:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Songs List */}
          {loadingItems ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-3">
                  <Skeleton className="w-8 h-4" />
                  <Skeleton className="w-12 h-12 rounded" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-3/4 mb-2" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : playlistItems.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <Music className="h-10 w-10 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">No songs yet</h2>
              <p className="text-muted-foreground mb-6">
                Search for songs and add them to this playlist
              </p>
              <Button
                onClick={() => window.location.href = '/search'}
                className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold rounded-full"
              >
                Find Songs
              </Button>
            </div>
          ) : (
            <div className="space-y-1">
              {/* Header Row */}
              <div className="grid grid-cols-[auto_1fr_auto] gap-4 px-4 py-2 text-sm text-muted-foreground border-b border-border">
                <span className="w-8">#</span>
                <span>Title</span>
                <span className="w-20 text-right">
                  <Clock className="h-4 w-4 inline" />
                </span>
              </div>

              {/* Songs */}
              {playlistItems.map((item, index) => {
                const isCurrentSong = currentSong?.videoId === item.video_id;
                const isCurrentPlaying = isCurrentSong && isPlaying;

                return (
                  <div
                    key={item.id}
                    className={`group grid grid-cols-[auto_1fr_auto] gap-4 px-4 py-2 rounded-md cursor-pointer transition
                      ${isCurrentSong ? 'bg-primary/10' : 'hover:bg-secondary/50'}`}
                    onClick={() => handlePlaySong(item)}
                  >
                    {/* Index / Play */}
                    <div className="w-8 flex items-center justify-center">
                      <span className={`text-sm group-hover:hidden ${isCurrentSong ? 'text-[#1DB954]' : 'text-muted-foreground'}`}>
                        {isCurrentPlaying ? (
                          <div className="flex items-center gap-0.5">
                            <span className="w-1 h-3 bg-[#1DB954] rounded-full animate-pulse" />
                            <span className="w-1 h-4 bg-[#1DB954] rounded-full animate-pulse" style={{ animationDelay: '0.1s' }} />
                            <span className="w-1 h-2 bg-[#1DB954] rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                          </div>
                        ) : (
                          index + 1
                        )}
                      </span>
                      <button className="hidden group-hover:block">
                        {isCurrentPlaying ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {/* Song Info */}
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.thumbnail_url || '/placeholder.svg'}
                        alt={item.title}
                        className="w-10 h-10 rounded object-cover"
                      />
                      <div className="min-w-0">
                        <p className={`font-medium truncate ${isCurrentSong ? 'text-[#1DB954]' : 'text-foreground'}`}>
                          {item.title}
                        </p>
                        <p className="text-sm text-muted-foreground truncate">
                          {item.channel_name}
                        </p>
                      </div>
                    </div>

                    {/* Actions: Add to Playlist & Remove */}
                    <div className="flex items-center justify-end gap-1">
                      {/* Add to another playlist */}
                      <div className="opacity-0 group-hover:opacity-100 transition" onClick={(e) => e.stopPropagation()}>
                        <AddToPlaylistButton
                          song={{
                            videoId: item.video_id,
                            title: item.title,
                            channelName: item.channel_name || 'Unknown',
                            thumbnailUrl: item.thumbnail_url || '',
                            duration: item.duration || 'PT0S',
                          }}
                          size="sm"
                        />
                      </div>
                      {/* Remove from playlist */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveSong(item.id);
                        }}
                        className="p-1 text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Layout>
    );
  }


  // Playlists List View (Default)
  return (
    <Layout>
      {showDeleteConfirm && <DeleteConfirmModal />}
      
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Your Playlists</h1>
            <p className="text-muted-foreground mt-1">
              {playlists.length} {playlists.length === 1 ? 'playlist' : 'playlists'}
            </p>
          </div>
          <Button
            onClick={openCreateMode}
            className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold rounded-full"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Playlist
          </Button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-square w-full rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : playlists.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
              <ListMusic className="h-12 w-12 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Create your first playlist</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              It's easy, we'll help you. Playlists are a great way to organize your music.
            </p>
            <Button
              onClick={openCreateMode}
              className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold rounded-full px-8 py-6"
            >
              <Plus className="h-5 w-5 mr-2" />
              Create Playlist
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {/* Create New Card */}
            <Card
              className="bg-secondary/30 border-dashed border-2 border-border hover:border-muted-foreground cursor-pointer transition group"
              onClick={openCreateMode}
            >
              <CardContent className="p-0 aspect-square flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-3 group-hover:bg-[#1DB954] transition">
                  <Plus className="h-8 w-8 text-muted-foreground group-hover:text-black transition" />
                </div>
                <p className="font-semibold text-foreground">Create Playlist</p>
              </CardContent>
            </Card>

            {/* Playlist Cards */}
            {playlists.map((playlist) => (
              <Card
                key={playlist.id}
                className="bg-secondary/50 hover:bg-secondary border-none cursor-pointer transition group overflow-hidden"
                onClick={() => openPlaylistDetail(playlist)}
              >
                <CardContent className="p-4">
                  {/* Cover */}
                  <div className="aspect-square bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg mb-4 flex items-center justify-center relative overflow-hidden shadow-lg">
                    <Music className="h-16 w-16 text-white/80" />
                    
                    {/* Play Button Overlay */}
                    <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openPlaylistDetail(playlist);
                        }}
                        className="w-12 h-12 bg-[#1DB954] rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition"
                      >
                        <Play className="h-5 w-5 text-black ml-0.5" />
                      </button>
                    </div>

                    {/* Menu Button */}
                    <div className="absolute top-2 right-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(openMenuId === playlist.id ? null : playlist.id);
                        }}
                        className="w-8 h-8 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                      >
                        <MoreHorizontal className="h-4 w-4 text-white" />
                      </button>

                      {/* Dropdown Menu */}
                      {openMenuId === playlist.id && (
                        <>
                          <div 
                            className="fixed inset-0 z-40" 
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(null);
                            }} 
                          />
                          <div className="absolute right-0 top-full mt-1 w-40 bg-zinc-800 rounded-lg shadow-xl border border-zinc-700 py-1 z-50">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditMode(playlist);
                              }}
                              className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-300 hover:text-white hover:bg-zinc-700 w-full"
                            >
                              <Pencil className="h-4 w-4" />
                              Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                confirmDelete(playlist.id);
                              }}
                              className="flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-zinc-700 w-full"
                            >
                              <Trash2 className="h-4 w-4" />
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <h3 className="font-semibold text-foreground truncate">{playlist.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {playlist.song_count || 0} songs
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
