/**
 * usePlaylist Hook
 * 
 * A custom hook that provides playlist management functionality
 * with comprehensive validations and error handling.
 * 
 * Features:
 * - Add songs to playlists with duplicate prevention
 * - Create new playlists with name validation
 * - Proper error messages and status codes
 */

import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Song } from '@/lib/youtube';

// Playlist interface
export interface Playlist {
  id: string;
  name: string;
  description: string | null;
  thumbnail_url: string | null;
  created_at: string;
  updated_at: string;
  user_id: string;
  song_count?: number;
}

// Response types for API-like responses
export interface PlaylistResponse {
  success: boolean;
  message: string;
  statusCode: number;
  data?: any;
}

// Validation result type
interface ValidationResult {
  isValid: boolean;
  error: string | null;
}

/**
 * Custom hook for playlist operations
 */
export const usePlaylist = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  /**
   * Validate if user is authenticated
   * Returns 401 status code if not authenticated
   */
  const validateAuth = useCallback((): ValidationResult => {
    if (!user) {
      return {
        isValid: false,
        error: 'Please login to add songs to playlist',
      };
    }
    return { isValid: true, error: null };
  }, [user]);

  /**
   * Validate playlist name with all required checks
   * @param name - The playlist name to validate
   * @param existingPlaylists - Array of existing playlists to check for duplicates
   * @param excludeId - Optional playlist ID to exclude from duplicate check (for editing)
   */
  const validatePlaylistName = useCallback((
    name: string,
    existingPlaylists: Playlist[] = [],
    excludeId?: string
  ): ValidationResult => {
    const trimmedName = name.trim();

    // Check if empty
    if (!trimmedName) {
      return {
        isValid: false,
        error: 'Playlist name cannot be empty',
      };
    }

    // Check minimum length (3 characters)
    if (trimmedName.length < 3) {
      return {
        isValid: false,
        error: 'Playlist name must be at least 3 characters',
      };
    }

    // Check maximum length (50 characters)
    if (trimmedName.length > 50) {
      return {
        isValid: false,
        error: 'Playlist name must be less than 50 characters',
      };
    }

    // Check for invalid characters
    // Allow: letters, numbers, spaces, hyphens, underscores, apostrophes, ampersands
    const validNameRegex = /^[a-zA-Z0-9\s\-_'&]+$/;
    if (!validNameRegex.test(trimmedName)) {
      return {
        isValid: false,
        error: 'Playlist name can only contain letters, numbers, spaces, hyphens, and underscores',
      };
    }

    // Check for duplicate names (case-insensitive)
    const isDuplicate = existingPlaylists.some(
      p => p.name.toLowerCase() === trimmedName.toLowerCase() && p.id !== excludeId
    );
    if (isDuplicate) {
      return {
        isValid: false,
        error: 'A playlist with this name already exists',
      };
    }

    return { isValid: true, error: null };
  }, []);

  /**
   * Check if a song already exists in a playlist
   * @param playlistId - The playlist ID to check
   * @param videoId - The song's video ID
   * @returns Promise<boolean> - true if song exists
   */
  const checkSongInPlaylist = useCallback(async (
    playlistId: string,
    videoId: string
  ): Promise<boolean> => {
    const { data, error } = await supabase
      .from('playlist_items')
      .select('id')
      .eq('playlist_id', playlistId)
      .eq('video_id', videoId)
      .maybeSingle();

    return !!data && !error;
  }, []);

  /**
   * Verify playlist ownership
   * @param playlistId - The playlist ID to verify
   * @returns Promise<boolean> - true if user owns the playlist
   */
  const verifyPlaylistOwnership = useCallback(async (
    playlistId: string
  ): Promise<boolean> => {
    if (!user) return false;

    const { data, error } = await supabase
      .from('playlists')
      .select('user_id')
      .eq('id', playlistId)
      .single();

    return !error && data?.user_id === user.id;
  }, [user]);

  /**
   * Add a song to a playlist with full validation
   * 
   * @param playlistId - The playlist to add the song to
   * @param song - The song to add
   * @returns PlaylistResponse with status code
   * 
   * Status Codes:
   * - 200: Success
   * - 400: Validation error
   * - 401: Unauthorized (not logged in)
   * - 403: Forbidden (not playlist owner)
   * - 409: Conflict (song already exists)
   * - 500: Server error
   */
  const addSongToPlaylist = useCallback(async (
    playlistId: string,
    song: Song
  ): Promise<PlaylistResponse> => {
    // VALIDATION 1: Check authentication
    const authValidation = validateAuth();
    if (!authValidation.isValid) {
      return {
        success: false,
        message: authValidation.error!,
        statusCode: 401, // Unauthorized
      };
    }

    setLoading(true);

    try {
      // VALIDATION 2: Verify playlist ownership
      const isOwner = await verifyPlaylistOwnership(playlistId);
      if (!isOwner) {
        return {
          success: false,
          message: 'You do not have permission to modify this playlist',
          statusCode: 403, // Forbidden
        };
      }

      // VALIDATION 3: Check for duplicate song
      const songExists = await checkSongInPlaylist(playlistId, song.videoId);
      if (songExists) {
        return {
          success: false,
          message: 'Song already exists in this playlist',
          statusCode: 409, // Conflict
        };
      }

      // Get the next position for the song
      const { data: maxPosData } = await supabase
        .from('playlist_items')
        .select('position')
        .eq('playlist_id', playlistId)
        .order('position', { ascending: false })
        .limit(1)
        .maybeSingle();

      const nextPosition = (maxPosData?.position ?? -1) + 1;

      // Insert the song
      const { error: insertError } = await supabase
        .from('playlist_items')
        .insert({
          playlist_id: playlistId,
          video_id: song.videoId,
          title: song.title,
          thumbnail_url: song.thumbnailUrl,
          channel_name: song.channelName,
          duration: song.duration,
          position: nextPosition,
        });

      if (insertError) {
        throw insertError;
      }

      // Update playlist's updated_at timestamp
      await supabase
        .from('playlists')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', playlistId);

      return {
        success: true,
        message: 'Song added to playlist successfully',
        statusCode: 200, // Success
      };
    } catch (error: any) {
      console.error('Error adding song to playlist:', error);
      return {
        success: false,
        message: error.message || 'Failed to add song to playlist',
        statusCode: 500, // Server error
      };
    } finally {
      setLoading(false);
    }
  }, [validateAuth, verifyPlaylistOwnership, checkSongInPlaylist]);

  /**
   * Create a new playlist with validation
   * 
   * @param name - The playlist name
   * @param description - Optional description
   * @param existingPlaylists - Array of existing playlists for duplicate check
   * @returns PlaylistResponse with the created playlist data
   * 
   * Status Codes:
   * - 200: Success
   * - 400: Validation error
   * - 401: Unauthorized
   * - 500: Server error
   */
  const createPlaylist = useCallback(async (
    name: string,
    description: string | null = null,
    existingPlaylists: Playlist[] = []
  ): Promise<PlaylistResponse> => {
    // VALIDATION 1: Check authentication
    const authValidation = validateAuth();
    if (!authValidation.isValid) {
      return {
        success: false,
        message: authValidation.error!,
        statusCode: 401,
      };
    }

    // VALIDATION 2: Validate playlist name
    const nameValidation = validatePlaylistName(name, existingPlaylists);
    if (!nameValidation.isValid) {
      return {
        success: false,
        message: nameValidation.error!,
        statusCode: 400, // Bad request
      };
    }

    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('playlists')
        .insert({
          user_id: user!.id,
          name: name.trim(),
          description: description?.trim() || null,
        })
        .select()
        .single();

      if (error) throw error;

      return {
        success: true,
        message: 'Playlist created successfully',
        statusCode: 200,
        data,
      };
    } catch (error: any) {
      console.error('Error creating playlist:', error);
      return {
        success: false,
        message: error.message || 'Failed to create playlist',
        statusCode: 500,
      };
    } finally {
      setLoading(false);
    }
  }, [user, validateAuth, validatePlaylistName]);

  /**
   * Create a new playlist and add a song to it in one operation
   * 
   * @param name - The playlist name
   * @param song - The song to add
   * @param existingPlaylists - Array of existing playlists for duplicate check
   * @returns PlaylistResponse
   */
  const createPlaylistWithSong = useCallback(async (
    name: string,
    song: Song,
    existingPlaylists: Playlist[] = []
  ): Promise<PlaylistResponse> => {
    // Create the playlist first
    const createResult = await createPlaylist(name, null, existingPlaylists);
    
    if (!createResult.success) {
      return createResult;
    }

    // Add the song to the new playlist
    const addResult = await addSongToPlaylist(createResult.data.id, song);
    
    if (!addResult.success) {
      // If adding song fails, we still created the playlist
      // Return partial success
      return {
        success: true,
        message: 'Playlist created but failed to add song',
        statusCode: 200,
        data: createResult.data,
      };
    }

    return {
      success: true,
      message: `Playlist "${name.trim()}" created with song`,
      statusCode: 200,
      data: createResult.data,
    };
  }, [createPlaylist, addSongToPlaylist]);

  /**
   * Get all playlists for the current user
   */
  const getUserPlaylists = useCallback(async (): Promise<Playlist[]> => {
    if (!user) return [];

    try {
      const { data, error } = await supabase
        .from('playlists')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;

      // Get song counts
      const playlistsWithCounts = await Promise.all(
        (data || []).map(async (playlist) => {
          const { count } = await supabase
            .from('playlist_items')
            .select('*', { count: 'exact', head: true })
            .eq('playlist_id', playlist.id);
          
          return { ...playlist, song_count: count || 0 };
        })
      );

      return playlistsWithCounts;
    } catch (error) {
      console.error('Error fetching playlists:', error);
      return [];
    }
  }, [user]);

  return {
    loading,
    validateAuth,
    validatePlaylistName,
    checkSongInPlaylist,
    verifyPlaylistOwnership,
    addSongToPlaylist,
    createPlaylist,
    createPlaylistWithSong,
    getUserPlaylists,
  };
};

export default usePlaylist;
