/**
 * AddToPlaylistModal Component
 * 
 * A modal dialog that allows users to add songs to existing playlists
 * or create new playlists with proper validations.
 * 
 * VALIDATIONS IMPLEMENTED:
 * 1. User must be logged in
 * 2. Playlist name: min 3 chars, unique per user, no empty names
 * 3. Song: prevent duplicate entries in same playlist
 * 4. Input: trim spaces, sanitize input
 */

import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Song } from '@/lib/youtube';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import {
  Music,
  Plus,
  Loader2,
  Check,
  AlertCircle,
  ListMusic,
} from 'lucide-react';

// Interface for playlist data
interface Playlist {
  id: string;
  name: string;
  description: string | null;
  song_count?: number;
}

// Props for the modal component
interface AddToPlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  song: Song | null;
}

// Validation error messages
const VALIDATION_MESSAGES = {
  NOT_LOGGED_IN: 'Please login to add songs to playlist',
  EMPTY_NAME: 'Playlist name cannot be empty',
  NAME_TOO_SHORT: 'Playlist name must be at least 3 characters',
  NAME_TOO_LONG: 'Playlist name must be less than 50 characters',
  DUPLICATE_NAME: 'A playlist with this name already exists',
  SONG_EXISTS: 'Song already exists in this playlist',
  INVALID_CHARS: 'Playlist name contains invalid characters',
};

export const AddToPlaylistModal = ({ isOpen, onClose, song }: AddToPlaylistModalProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // State management
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState<string | null>(null); // Track which playlist is being added to
  const [showCreateNew, setShowCreateNew] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load user's playlists when modal opens
  useEffect(() => {
    if (isOpen && user) {
      loadPlaylists();
    }
  }, [isOpen, user]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setShowCreateNew(false);
      setNewPlaylistName('');
      setError(null);
    }
  }, [isOpen]);

  /**
   * Load all playlists for the current user
   */
  const loadPlaylists = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Fetch playlists with song count
      const { data: playlistsData, error: fetchError } = await supabase
        .from('playlists')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (fetchError) throw fetchError;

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
    } catch (err) {
      console.error('Error loading playlists:', err);
      toast({
        title: 'Error',
        description: 'Failed to load playlists',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Validate playlist name with all required checks
   * @param name - The playlist name to validate
   * @returns Error message or null if valid
   */
  const validatePlaylistName = (name: string): string | null => {
    // Trim the name for validation
    const trimmedName = name.trim();
    
    // Check if empty
    if (!trimmedName) {
      return VALIDATION_MESSAGES.EMPTY_NAME;
    }
    
    // Check minimum length (3 characters)
    if (trimmedName.length < 3) {
      return VALIDATION_MESSAGES.NAME_TOO_SHORT;
    }
    
    // Check maximum length (50 characters)
    if (trimmedName.length > 50) {
      return VALIDATION_MESSAGES.NAME_TOO_LONG;
    }
    
    // Check for invalid characters (allow letters, numbers, spaces, hyphens, underscores)
    const validNameRegex = /^[a-zA-Z0-9\s\-_'&]+$/;
    if (!validNameRegex.test(trimmedName)) {
      return VALIDATION_MESSAGES.INVALID_CHARS;
    }
    
    // Check for duplicate names (case-insensitive)
    const isDuplicate = playlists.some(
      p => p.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (isDuplicate) {
      return VALIDATION_MESSAGES.DUPLICATE_NAME;
    }
    
    return null; // Valid
  };

  /**
   * Check if a song already exists in a playlist
   * @param playlistId - The playlist to check
   * @param videoId - The song's video ID
   * @returns true if song exists, false otherwise
   */
  const checkSongExists = async (playlistId: string, videoId: string): Promise<boolean> => {
    const { data, error } = await supabase
      .from('playlist_items')
      .select('id')
      .eq('playlist_id', playlistId)
      .eq('video_id', videoId)
      .single();
    
    // If we get data, song exists; if error is "no rows", song doesn't exist
    return !!data && !error;
  };

  /**
   * Add song to an existing playlist with validation
   * @param playlist - The playlist to add the song to
   */
  const handleAddToPlaylist = async (playlist: Playlist) => {
    // VALIDATION 1: Check if user is logged in
    if (!user) {
      toast({
        title: 'Authentication Required',
        description: VALIDATION_MESSAGES.NOT_LOGGED_IN,
        variant: 'destructive',
      });
      return;
    }

    // Check if song is provided
    if (!song) {
      toast({
        title: 'Error',
        description: 'No song selected',
        variant: 'destructive',
      });
      return;
    }

    setAdding(playlist.id);
    
    try {
      // VALIDATION 2: Check if song already exists in playlist (prevent duplicates)
      const songExists = await checkSongExists(playlist.id, song.videoId);
      
      if (songExists) {
        toast({
          title: 'Already Added',
          description: VALIDATION_MESSAGES.SONG_EXISTS,
          variant: 'destructive',
        });
        setAdding(null);
        return;
      }

      // Get the current max position in the playlist
      const { data: maxPosData } = await supabase
        .from('playlist_items')
        .select('position')
        .eq('playlist_id', playlist.id)
        .order('position', { ascending: false })
        .limit(1)
        .single();

      const nextPosition = (maxPosData?.position ?? -1) + 1;

      // Insert the song into the playlist
      const { error: insertError } = await supabase
        .from('playlist_items')
        .insert({
          playlist_id: playlist.id,
          video_id: song.videoId,
          title: song.title,
          thumbnail_url: song.thumbnailUrl,
          channel_name: song.channelName,
          duration: song.duration,
          position: nextPosition,
        });

      if (insertError) throw insertError;

      // Update playlist's updated_at timestamp
      await supabase
        .from('playlists')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', playlist.id);

      // Success!
      toast({
        title: 'Added to playlist! 🎵',
        description: `"${song.title}" added to "${playlist.name}"`,
      });

      onClose();
    } catch (err: any) {
      console.error('Error adding to playlist:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to add song to playlist',
        variant: 'destructive',
      });
    } finally {
      setAdding(null);
    }
  };

  /**
   * Create a new playlist and add the song to it
   */
  const handleCreatePlaylist = async () => {
    // VALIDATION 1: Check if user is logged in
    if (!user) {
      setError(VALIDATION_MESSAGES.NOT_LOGGED_IN);
      return;
    }

    // VALIDATION 2: Validate playlist name
    const validationError = validatePlaylistName(newPlaylistName);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!song) {
      setError('No song selected');
      return;
    }

    setCreating(true);
    setError(null);

    try {
      // Create the new playlist
      const { data: newPlaylist, error: createError } = await supabase
        .from('playlists')
        .insert({
          user_id: user.id,
          name: newPlaylistName.trim(), // Trim spaces
          description: null,
        })
        .select()
        .single();

      if (createError) throw createError;

      // Add the song to the new playlist
      const { error: addError } = await supabase
        .from('playlist_items')
        .insert({
          playlist_id: newPlaylist.id,
          video_id: song.videoId,
          title: song.title,
          thumbnail_url: song.thumbnailUrl,
          channel_name: song.channelName,
          duration: song.duration,
          position: 0,
        });

      if (addError) throw addError;

      // Success!
      toast({
        title: 'Playlist created! 🎉',
        description: `"${song.title}" added to "${newPlaylistName.trim()}"`,
      });

      onClose();
    } catch (err: any) {
      console.error('Error creating playlist:', err);
      setError(err.message || 'Failed to create playlist');
    } finally {
      setCreating(false);
    }
  };

  /**
   * Handle input change with real-time validation feedback
   */
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewPlaylistName(value);
    
    // Clear error when user starts typing
    if (error) {
      setError(null);
    }
  };

  // If user is not logged in, show login prompt
  if (!user) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle className="text-white">Login Required</DialogTitle>
            <DialogDescription className="text-zinc-400">
              {VALIDATION_MESSAGES.NOT_LOGGED_IN}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center py-6">
            <AlertCircle className="h-16 w-16 text-yellow-500 mb-4" />
            <p className="text-zinc-300 text-center mb-4">
              You need to be logged in to add songs to playlists.
            </p>
            <Button
              onClick={() => window.location.href = '/auth'}
              className="bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold"
            >
              Login / Sign Up
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-zinc-900 border-zinc-800 max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-white">Add to Playlist</DialogTitle>
          {song && (
            <DialogDescription className="text-zinc-400">
              Adding: {song.title}
            </DialogDescription>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-4">
          {/* Create New Playlist Section */}
          {showCreateNew ? (
            <div className="space-y-4 p-4 bg-zinc-800/50 rounded-lg mb-4">
              <div>
                <Label className="text-white font-medium">New Playlist Name</Label>
                <Input
                  placeholder="My Awesome Playlist"
                  value={newPlaylistName}
                  onChange={handleNameChange}
                  className={`mt-2 bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 
                    ${error ? 'border-red-500 focus:border-red-500' : ''}`}
                  maxLength={50}
                  autoFocus
                />
                {/* Character count */}
                <div className="flex justify-between mt-1">
                  {error ? (
                    <p className="text-red-500 text-xs flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {error}
                    </p>
                  ) : (
                    <p className="text-zinc-500 text-xs">Min 3 characters</p>
                  )}
                  <p className="text-zinc-500 text-xs">{newPlaylistName.length}/50</p>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowCreateNew(false);
                    setNewPlaylistName('');
                    setError(null);
                  }}
                  className="flex-1 text-zinc-400"
                  disabled={creating}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreatePlaylist}
                  disabled={creating || newPlaylistName.trim().length < 3}
                  className="flex-1 bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold"
                >
                  {creating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 mr-2" />
                      Create & Add
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <Button
              onClick={() => setShowCreateNew(true)}
              variant="outline"
              className="w-full mb-4 border-dashed border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create New Playlist
            </Button>
          )}

          {/* Existing Playlists */}
          <div className="space-y-2">
            <p className="text-sm text-zinc-400 font-medium mb-2">Your Playlists</p>
            
            {loading ? (
              // Loading skeleton
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-zinc-800/50 rounded-lg animate-pulse">
                    <div className="w-12 h-12 bg-zinc-700 rounded" />
                    <div className="flex-1">
                      <div className="h-4 bg-zinc-700 rounded w-3/4 mb-2" />
                      <div className="h-3 bg-zinc-700 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : playlists.length === 0 ? (
              // Empty state
              <div className="text-center py-8">
                <ListMusic className="h-12 w-12 text-zinc-600 mx-auto mb-3" />
                <p className="text-zinc-400">No playlists yet</p>
                <p className="text-zinc-500 text-sm">Create your first playlist above!</p>
              </div>
            ) : (
              // Playlist list
              playlists.map((playlist) => (
                <button
                  key={playlist.id}
                  onClick={() => handleAddToPlaylist(playlist)}
                  disabled={adding === playlist.id}
                  className="w-full flex items-center gap-3 p-3 bg-zinc-800/50 hover:bg-zinc-800 rounded-lg transition group disabled:opacity-50"
                >
                  {/* Playlist thumbnail */}
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded flex items-center justify-center flex-shrink-0">
                    <Music className="h-6 w-6 text-white/80" />
                  </div>
                  
                  {/* Playlist info */}
                  <div className="flex-1 text-left min-w-0">
                    <p className="font-medium text-white truncate">{playlist.name}</p>
                    <p className="text-sm text-zinc-400">
                      {playlist.song_count || 0} {playlist.song_count === 1 ? 'song' : 'songs'}
                    </p>
                  </div>
                  
                  {/* Add indicator */}
                  <div className="flex-shrink-0">
                    {adding === playlist.id ? (
                      <Loader2 className="h-5 w-5 text-[#1DB954] animate-spin" />
                    ) : (
                      <Plus className="h-5 w-5 text-zinc-500 group-hover:text-[#1DB954] transition" />
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddToPlaylistModal;
