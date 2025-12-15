/**
 * Lyrics Service
 * 
 * Fetches song lyrics from external APIs.
 * Note: Due to copyright restrictions, lyrics must be fetched from licensed APIs.
 */

export interface LyricsResult {
  lyrics: string | null;
  error: string | null;
  source: string;
}

/**
 * Clean song title to improve search accuracy
 */
const cleanSongTitle = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/official\s*(music\s*)?video/gi, '')
    .replace(/official\s*audio/gi, '')
    .replace(/lyrics?\s*video/gi, '')
    .replace(/audio/gi, '')
    .replace(/hd|hq|4k|1080p|720p/gi, '')
    .replace(/feat\.?|ft\.?/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Clean artist name
 */
const cleanArtistName = (artist: string): string => {
  return artist
    .toLowerCase()
    .replace(/vevo$/i, '')
    .replace(/official$/i, '')
    .replace(/\s*-\s*topic$/i, '')
    .replace(/music$/i, '')
    .trim();
};

/**
 * Fetch lyrics from lyrics.ovh API
 * This is a free API - results depend on their database
 */
export const fetchLyrics = async (
  title: string,
  artist: string
): Promise<LyricsResult> => {
  const cleanTitle = cleanSongTitle(title);
  const cleanArtist = cleanArtistName(artist);

  // Try external API
  try {
    const response = await fetch(
      `https://api.lyrics.ovh/v1/${encodeURIComponent(cleanArtist)}/${encodeURIComponent(cleanTitle)}`
    );

    if (response.ok) {
      const data = await response.json();
      if (data.lyrics && data.lyrics.trim()) {
        return {
          lyrics: data.lyrics.trim(),
          error: null,
          source: 'lyrics.ovh',
        };
      }
    }
  } catch (error) {
    console.log('Lyrics API error:', error);
  }

  // Try with simplified title (first part before dash)
  const simplifiedTitle = cleanTitle.split('-')[0].trim();
  if (simplifiedTitle && simplifiedTitle !== cleanTitle) {
    try {
      const response = await fetch(
        `https://api.lyrics.ovh/v1/${encodeURIComponent(cleanArtist)}/${encodeURIComponent(simplifiedTitle)}`
      );

      if (response.ok) {
        const data = await response.json();
        if (data.lyrics && data.lyrics.trim()) {
          return {
            lyrics: data.lyrics.trim(),
            error: null,
            source: 'lyrics.ovh',
          };
        }
      }
    } catch (error) {
      console.log('Simplified search failed:', error);
    }
  }

  // No lyrics found
  return {
    lyrics: null,
    error: 'Lyrics not available. This may be due to copyright restrictions or the song not being in the database.',
    source: '',
  };
};

/**
 * Format lyrics for display
 * Adds proper line breaks and sections
 */
export const formatLyrics = (lyrics: string): string[] => {
  // Split by double newlines (verse separators) or single newlines
  const lines = lyrics
    .split(/\n\n+/)
    .map(section => section.trim())
    .filter(section => section.length > 0);

  return lines;
};
