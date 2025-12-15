import { Song } from './youtube';

// You can get a YouTube API key from: https://console.cloud.google.com/apis/credentials
// Enable "YouTube Data API v3" in your Google Cloud Console
const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || '';

export async function searchYouTube(query: string, maxResults: number = 20): Promise<Song[]> {
  if (!YOUTUBE_API_KEY) {
    console.warn('YouTube API key not configured. Set VITE_YOUTUBE_API_KEY in .env');
    return [];
  }

  try {
    // Search for videos - videoEmbeddable=true filters to only embeddable videos
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&videoEmbeddable=true&maxResults=${maxResults}&q=${encodeURIComponent(query)}&key=${YOUTUBE_API_KEY}`;
    
    const searchResponse = await fetch(searchUrl);
    const searchData = await searchResponse.json();

    if (!searchResponse.ok) {
      console.error('YouTube Search API error:', searchData);
      throw new Error(searchData.error?.message || 'YouTube API error');
    }

    if (!searchData.items || searchData.items.length === 0) {
      return [];
    }

    // Get video IDs to fetch durations
    const videoIds = searchData.items.map((item: any) => item.id.videoId).join(',');
    const detailsUrl = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,status&id=${videoIds}&key=${YOUTUBE_API_KEY}`;
    
    const detailsResponse = await fetch(detailsUrl);
    const detailsData = await detailsResponse.json();

    // Map durations and embeddable status
    interface VideoDetails {
      duration: string;
      embeddable: boolean;
    }
    
    const videoDetails = new Map<string, VideoDetails>(
      detailsData.items?.map((item: any) => [
        item.id, 
        { 
          duration: item.contentDetails.duration as string,
          embeddable: item.status?.embeddable !== false
        }
      ]) || []
    );

    // Filter to only embeddable videos and map to Song format
    const results: Song[] = searchData.items
      .filter((item: any) => {
        const details = videoDetails.get(item.id.videoId);
        return details?.embeddable !== false;
      })
      .map((item: any) => {
        const details = videoDetails.get(item.id.videoId);
        return {
          videoId: item.id.videoId,
          title: item.snippet.title,
          channelName: item.snippet.channelTitle,
          thumbnailUrl: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
          duration: details?.duration || 'PT0S',
        };
      });

    return results;
  } catch (error) {
    console.error('Error searching YouTube:', error);
    throw error;
  }
}

export async function getTrendingMusic(maxResults: number = 20): Promise<Song[]> {
  if (!YOUTUBE_API_KEY) {
    console.warn('YouTube API key not configured. Set VITE_YOUTUBE_API_KEY in .env');
    return [];
  }

  try {
    const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,status&chart=mostPopular&videoCategoryId=10&maxResults=${maxResults}&regionCode=US&key=${YOUTUBE_API_KEY}`;
    
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      console.error('YouTube Trending API error:', data);
      throw new Error(data.error?.message || 'YouTube API error');
    }

    // Filter to only embeddable videos
    const results: Song[] = (data.items || [])
      .filter((item: any) => item.status?.embeddable !== false)
      .map((item: any) => ({
        videoId: item.id,
        title: item.snippet.title,
        channelName: item.snippet.channelTitle,
        thumbnailUrl: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
        duration: item.contentDetails.duration,
      }));

    return results;
  } catch (error) {
    console.error('Error fetching trending:', error);
    throw error;
  }
}

export function hasYouTubeApiKey(): boolean {
  return !!YOUTUBE_API_KEY;
}
