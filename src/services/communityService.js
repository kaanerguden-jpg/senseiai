/**
 * communityService.js
 * Handles data persistence for the Community View using localStorage.
 */

const STORAGE_KEY = 'sensei_community_posts';
const LIKES_KEY = 'sensei_user_likes'; // To track which posts current user liked

// Sample Data Injection
const INITIAL_POSTS = [
    {
      id: 'post-1',
      userId: 'system',
      userName: 'Sensei AI',
      userAvatar: null, 
      timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
      contentBody: 'Bilgi Bahçenizi büyütmeye hazır mısınız? Bugün keşfettiğiniz içerikleri toplulukla paylaşın! 🚀',
      likes: 42,
      reposts: 5,
      comments: [
          { id: 'c1', user: 'Ahmet Y.', text: 'Harika bir özellik!', timestamp: new Date().toISOString() }
      ],
      sharedContent: null,
      isSystem: true
    },
    {
      id: 'post-2',
      userId: 'user-2',
      userName: 'Elif Y.',
      userAvatar: null,
      timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
      contentBody: 'Bu makale bakış açımı tamamen değiştirdi. Özellikle yapay zeka etiği konusundaki yaklaşımı muazzam. #YapayZeka',
      likes: 12,
      reposts: 2,
      comments: [],
      sharedContent: {
          id: 'article-1',
          title: 'The Future of AI Ethics',
          description: 'An in-depth look at how AI will shape our moral landscape.',
          image: null,
          format: 'article'
      }
    },
    {
      id: 'post-3',
      userId: 'user-3',
      userName: 'Mert K.',
      userAvatar: null,
      timestamp: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      contentBody: 'Sabah rutinim için harika bir meditasyon videosu. Kesinlikle tavsiye ederim. #Meditasyon',
      likes: 28,
      reposts: 12,
      comments: [],
      sharedContent: {
          id: 'video-1',
          title: '10 Minute Morning Meditation',
          description: 'Start your day with clarity and focus.',
          image: null,
          format: 'video'
      }
    }
];

export const getPosts = () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_POSTS));
        return INITIAL_POSTS;
    }
    return JSON.parse(stored);
};

export const addPost = (post) => {
    const posts = getPosts();
    const newPost = {
        ...post,
        id: `post-${Date.now()}`,
        timestamp: new Date().toISOString(),
        likes: 0,
        reposts: 0,
        comments: []
    };
    const updated = [newPost, ...posts];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
};

export const repostPost = (originalPost, currentUser) => {
    const posts = getPosts();
    
    // Create the repost entry
    const repost = {
        id: `repost-${Date.now()}`,
        userId: currentUser?.uid || 'guest',
        userName: currentUser?.displayName || 'Kullanıcı',
        userAvatar: currentUser?.photoURL || null,
        timestamp: new Date().toISOString(),
        contentBody: originalPost.contentBody, // Or a custom message
        originalPostId: originalPost.id,
        isRepost: true,
        repostedBy: currentUser?.displayName || 'Kullanıcı',
        likes: 0,
        reposts: 0,
        comments: [],
        sharedContent: originalPost.sharedContent 
    };

    // Increment repost count on original post
    const index = posts.findIndex(p => p.id === originalPost.id);
    if(index !== -1) {
        posts[index].reposts = (posts[index].reposts || 0) + 1;
    }

    const updated = [repost, ...posts];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    
    return updated;
};

export const addComment = (postId, commentText, currentUser) => {
    const posts = getPosts();
    const index = posts.findIndex(p => p.id === postId);
    
    if (index === -1) return posts;

    const newComment = {
        id: `c-${Date.now()}`,
        user: currentUser?.displayName || 'Kullanıcı',
        userAvatar: currentUser?.photoURL,
        text: commentText,
        timestamp: new Date().toISOString()
    };

    if (!posts[index].comments) posts[index].comments = [];
    posts[index].comments.push(newComment);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    return posts;
};

export const toggleLikePost = (postId) => {
    const posts = getPosts();
    let likedPosts = JSON.parse(localStorage.getItem(LIKES_KEY) || '[]');
    
    const index = posts.findIndex(p => p.id === postId);
    if (index === -1) return posts;

    const isLiked = likedPosts.includes(postId);

    if (isLiked) {
        // Unlike
        posts[index].likes = Math.max(0, posts[index].likes - 1);
        likedPosts = likedPosts.filter(id => id !== postId);
    } else {
        // Like
        posts[index].likes += 1;
        likedPosts.push(postId);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    localStorage.setItem(LIKES_KEY, JSON.stringify(likedPosts));
    
    return posts;
};

export const getLikedPostIds = () => {
    return JSON.parse(localStorage.getItem(LIKES_KEY) || '[]');
};
