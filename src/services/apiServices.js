import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const GOOGLE_API_KEY = 'AIzaSyBc0q6MwIel4lgevABWLxUGI5TORwY3ezU';
const NEWS_API_KEY = '826f2bf954944d9c89426cea90da6f41';

const BOOK_PLACEHOLDER = 'https://via.placeholder.com/128x192/3B82F6/FFFFFF?text=No+Cover';

/**
 * Fetch books from Google Books API (preview only, no auto-save)
 * @param {string} keyword - Search keyword
 * @returns {Array} - Array of book objects for preview
 */
export const fetchBooks = async (keyword) => {
  try {
    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(keyword)}&maxResults=12&key=${GOOGLE_API_KEY}`
    );
    if (!response.ok) {
      throw new Error('Google Books API request failed');
    }
    const data = await response.json();
    if (!data.items || data.items.length === 0) {
      return [];
    }
    return data.items.map((item) => {
      const volumeInfo = item.volumeInfo;
      return {
        id: item.id,
        title: volumeInfo.title || 'Başlık Yok',
        description: volumeInfo.description || 'Özet yok',
        image: (volumeInfo.imageLinks && volumeInfo.imageLinks.thumbnail) || BOOK_PLACEHOLDER,
        link: volumeInfo.previewLink || '#',
        category: keyword,
        format: 'book',
        type: 'standard',
        author: volumeInfo.authors?.join(', ') || 'Yazar Bilgisi Yok',
        readTime: `${volumeInfo.pageCount ? Math.ceil(volumeInfo.pageCount / 50) : 10} saat`
      };
    });
  } catch (error) {
    console.error("Error fetching books:", error);
    return [];
  }
};

/**
 * Fetch articles from NewsAPI (preview only, no auto-save)
 * @param {string} keyword - Search keyword
 * @returns {Array} - Array of article objects for preview
 */
export const fetchArticles = async (keyword) => {
  const ARTICLE_PLACEHOLDER = 'https://via.placeholder.com/400x200/10B981/FFFFFF?text=No+Image';
  try {
    const response = await fetch(
      `https://newsapi.org/v2/everything?q=${encodeURIComponent(keyword)}&language=tr&sortBy=relevancy&pageSize=12&apiKey=${NEWS_API_KEY}`
    );
    if (!response.ok) {
      throw new Error('NewsAPI request failed');
    }
    const data = await response.json();
    if (!data.articles || data.articles.length === 0) {
      return [];
    }
    return data.articles.map((article, idx) => ({
      id: article.url || idx,
      title: article.title || 'Başlık Yok',
      description: article.description || article.content || 'Açıklama yok',
      image: article.urlToImage || ARTICLE_PLACEHOLDER,
      link: article.url || '#',
      category: keyword,
      format: 'article',
      type: 'standard',
      author: article.author || article.source?.name || 'Yazar Bilgisi Yok',
      readTime: '5 dk'
    }));
  } catch (error) {
    console.error("Error fetching articles:", error);
    return [];
  }
};

/**
 * Fetch music/podcasts from YouTube API (preview only, no auto-save)
 * @param {string} keyword - Search keyword
 * @returns {Array} - Array of music objects for preview
 */
export const fetchMusic = async (keyword) => {
  try {
    // Enhance search query for music/podcast content
    const musicQuery = `${keyword} focus music`;
    
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=4&q=${encodeURIComponent(musicQuery)}&type=video&relevanceLanguage=tr&regionCode=TR&key=${GOOGLE_API_KEY}`
    );

    if (!response.ok) {
      throw new Error('YouTube API request failed');
    }

    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      return [];
    }

    return data.items.map((item) => ({
      title: item.snippet.title,
      description: item.snippet.description,
      image: item.snippet.thumbnails.high.url || item.snippet.thumbnails.medium.url,
      category: keyword,
      format: 'music',
      type: 'video',
      videoUrl: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      link: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      author: item.snippet.channelTitle,
      readTime: '30 dk'
    }));

  } catch (error) {
    console.error("Error fetching music:", error);
    throw error;
  }
};

/**
 * Add single content item to Firestore
 * @param {Object} contentData - Content object from API results
 * @returns {Promise} - Firestore document reference
 */
export const addSingleContent = async (contentData) => {
  try {
    const docRef = await addDoc(collection(db, "articles"), {
      ...contentData,
      createdAt: serverTimestamp()
    });
    return docRef;
  } catch (error) {
    console.error("Error adding content:", error);
    throw error;
  }
};
