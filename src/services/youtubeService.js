import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const API_KEY = 'AIzaSyBc0q6MwIel4lgevABWLxUGI5TORwY3ezU';

export const fetchYoutubeVideos = async (keyword) => {
  try {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=3&q=${encodeURIComponent(keyword)}&type=video&relevanceLanguage=tr&regionCode=TR&key=${API_KEY}`
    );

    if (!response.ok) {
      throw new Error('YouTube API request failed');
    }

    const data = await response.json();

    const savePromises = data.items.map(async (item) => {
      const videoData = {
        title: item.snippet.title,
        description: item.snippet.description,
        image: item.snippet.thumbnails.high.url,
        category: keyword,
        format: 'video', // Distinct from 'guide' or 'article'
        type: 'video', // Aligning with existing 'type' field which is usually 'guide' or 'standard'
        videoUrl: `https://www.youtube.com/watch?v=${item.id.videoId}`,
        author: item.snippet.channelTitle,
        createdAt: serverTimestamp(),
        readTime: '10 dk' // Default placeholder, or we could fetch contentDetails for duration but that costs more quota
      };

      // Add to 'articles' collection (serving as general content collection)
      return addDoc(collection(db, "articles"), videoData);
    });

    await Promise.all(savePromises);
    return data.items.length;

  } catch (error) {
    console.error("Error fetching/saving YouTube videos:", error);
    throw error;
  }
};

/**
 * Search YouTube videos for preview (returns array, does not save)
 */
export const searchYoutube = async (keyword) => {
  try {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=6&q=${encodeURIComponent(keyword)}&type=video&relevanceLanguage=tr&regionCode=TR&key=${API_KEY}`
    );

    if (!response.ok) throw new Error('YouTube API request failed');

    const data = await response.json();
    return data.items.map(item => ({
        id: item.id.videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        image: item.snippet.thumbnails.high.url,
        category: keyword,
        format: 'video',
        type: 'video',
        videoUrl: `https://www.youtube.com/watch?v=${item.id.videoId}`,
        author: item.snippet.channelTitle,
        readTime: '10 dk'
    }));

  } catch (error) {
    console.error("Error searching YouTube:", error);
    return [];
  }
};
