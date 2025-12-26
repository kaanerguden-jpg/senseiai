import React, { useState, useEffect } from 'react';
import { 
  Home, Compass, BookOpen, User, 
  Play, Bookmark, Brain, Mic, 
  MoreHorizontal, Search, Bell, ExternalLink,
  TrendingUp, Folder, Settings, Shield, Clock, Award,
  Check, X, Save, Edit2, Target, Plus, Trash2, ArrowLeft, ArrowRight, LogOut, Sparkles, Leaf, CloudRain, Loader2, Users
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ProfileView from './ProfileView';
import SynthesisModal from './SynthesisModal';
import VideoModal from './VideoModal';
import GardenView from './GardenView';
import ArticleDetail from './ArticleDetail';
import RecommendationsView from './RecommendationsView';
import ContentSearchModal from './ContentSearchModal';
import ContentPreviewModal from './ContentPreviewModal';
import NotificationCenter from './NotificationCenter';
import CommunityView from './CommunityView';
import { db } from '../firebase';

import { searchYoutube, fetchYoutubeVideos } from '../services/youtubeService';
import { fetchBooks, fetchArticles, fetchMusic, addSingleContent } from '../services/apiServices';
import PromoVideoModal from './PromoVideoModal';
import { analyzeContent, generateDailySynthesis } from '../services/geminiService';
import { getRecentActivity, addToRecentActivity } from '../services/activityService';
import { doc, getDoc, updateDoc, collection, onSnapshot, addDoc, query, orderBy, serverTimestamp, deleteDoc, where, limit, getDocs } from 'firebase/firestore';

const Dashboard = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('home');
  const { currentUser, logout } = useAuth();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const handleLogout = async () => {
    try {
      await logout();
      if (onLogout) onLogout();
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  // Synthesis Modal State
  const [activeSynthesisArticle, setActiveSynthesisArticle] = useState(null);

  // Video Modal State
  const [activeVideoArticle, setActiveVideoArticle] = useState(null);

  // Moved States (Hoisted)
  const [activeSettingsModal, setActiveSettingsModal] = useState(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [showBookModal, setShowBookModal] = useState(false);
  const [newBookForm, setNewBookForm] = useState({title: '', author: ''});
    
  // Garden Modal State
  const [showGardenModal, setShowGardenModal] = useState(false);
  const [newGardenForm, setNewGardenForm] = useState({title: '', color: 'bg-emerald-500'});
    
  // Content Search Modal State
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);

  // Notification State
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const addNotification = (title, desc, type = 'info', action = null) => {
    const newNotification = {
      id: Date.now(),
      title,
      desc,
      type, // 'info', 'success', 'synthesis'
      action,
      timestamp: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const handleNotificationClick = (notification) => {
    // Mark as read
    setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, read: true } : n));
    
    // Execute action
    if (notification.action === 'daily_synthesis') {
       setShowSynthesisModal(true);
    } else if (notification.action === 'garden_view') {
       setActiveTab('garden');
    }

    // Close notification center? Optional
    // setShowNotifications(false);
  };
  
  const [activeArticle, setActiveArticle] = useState(null);

  // Fetch User Data
  useEffect(() => {
    const fetchUserData = async () => {
      // console.log("Dashboard Fetch User Data. CurrentUser:", currentUser?.uid);
      if (currentUser) {
        try {
          const docRef = doc(db, "users", currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
             setUserData(docSnap.data());
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        } finally {
          setLoading(false);
        }
      } else {
        // If no user, stay loading or handle it
         // console.warn("Dashboard mounted but no currentUser");
         // Optionally setLoading(false) to show empty state, or wait. 
         // But AuthContext should handle protection.
      }
    };
    fetchUserData();
  }, [currentUser]);


  // Global Search State
  const [searchQuery, setSearchQuery] = useState('');

  // Bookmark Logic
  // Bookmark/Garden Logic
  const [gardenMetrics, setGardenMetrics] = useState({
      weeklyProgress: 0,
      thisWeekCount: 0,
      readingList: [],
      hasItems: false
  });
  const [allGardenItems, setAllGardenItems] = useState([]);

  // Daily Synthesis State
  const [dailySynthesis, setDailySynthesis] = useState(null);
  const [isSynthesizingDaily, setIsSynthesizingDaily] = useState(false);

  // Recent Activity State
  const [recentActivity, setRecentActivity] = useState([]);
  
  // Preview Modal State (Lifted from RecommendationsView)
  const [previewContent, setPreviewContent] = useState(null);
  const [previewSourceType, setPreviewSourceType] = useState(null);

  const handleOpenPreview = (content, type) => {
      setPreviewContent(content);
      setPreviewSourceType(type || content.format || 'article');
      addToRecentActivity(content);
      refreshRecentActivity();
  };

  useEffect(() => {
     setRecentActivity(getRecentActivity());
  }, []);

  const refreshRecentActivity = () => {
      setRecentActivity(getRecentActivity());
  };

  const handleRunDailySynthesis = async () => {
    if (isSynthesizingDaily) return;
    
    if (!allGardenItems || allGardenItems.length === 0) {
        alert("Bahçen henüz boş! Günlük sentez almak için önce birkaç içerik (makale, video, kitap) eklemelisin.");
        return;
    }

    setIsSynthesizingDaily(true);
    try {
       const result = await generateDailySynthesis(allGardenItems);
       setDailySynthesis(result);
       setDailySynthesisResult(result);
       setShowSynthesisModal(true);
    } catch (e) {
       console.error("Daily synthesis failed", e);
       alert("Sentez oluşturulamadı. Lütfen API anahtarını kontrol et veya tekrar dene.");
    } finally {
       setIsSynthesizingDaily(false);
    }
  };

  useEffect(() => {
      if(!currentUser) return;
      
      const q = query(
        collection(db, "users", currentUser.uid, "garden"),
        orderBy("createdAt", "desc")
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
          const items = snapshot.docs.map(doc => ({id: doc.id, ...doc.data()}));
          setAllGardenItems(items);
          
          // 1. Weekly Goals Calculation
          const now = new Date();
          const day = now.getDay();
          const diff = now.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
          const startOfWeek = new Date(now.setDate(diff));
          startOfWeek.setHours(0, 0, 0, 0);


          
          // Filter items created this week
          const thisWeekItems = items.filter(i => {
             if (!i.createdAt) return false;
             const date = i.createdAt.toDate ? i.createdAt.toDate() : new Date(i.createdAt);
             return date >= startOfWeek;
          });

          const totalThisWeek = thisWeekItems.length;
          const harvestedCount = thisWeekItems.filter(i => i.status === 'done').length;
          
          // Progress is percentage of COMPLETED items out of TOTAL items for this week
          const progress = totalThisWeek === 0 ? 0 : Math.round((harvestedCount / totalThisWeek) * 100);

          // Check if progress increased (using prev value if possible, or just on significant milestones)
          setGardenMetrics(prev => {
             // Only notify if progress increased significantly or completed
             if (progress === 100 && prev.weeklyProgress < 100) {
                 addNotification(
                    "Harika İş! 🎉",
                    "Haftalık hedefini tamamladın. Böyle devam et!",
                    "success",
                    "garden_view"
                 );
             } else if (progress > prev.weeklyProgress && progress % 25 === 0) {
                 // Notify on 25, 50, 75%
                 addNotification(
                    "İlerliyorsun! 🚀",
                    `Haftalık hedefin %${progress} tamamlandı.`,
                    "info",
                    "garden_view"
                 );
             }
             
             return {
              weeklyProgress: progress,
              thisWeekCount: totalThisWeek,
              readingList: items,
              hasItems: items.length > 0
            };
          });
      });

      return () => unsubscribe();
  }, [currentUser]);



  const toggleBookmark = async (article) => {
    if (!currentUser || !article) return;
    const currentGarden = userData?.garden || [];
    
    // Check if already in garden by matching original ID
    const existingItem = currentGarden.find(item => item.originalArticleId === article.id);
    
    let newGarden;
    
    if (existingItem) {
      // Remove from garden
      newGarden = currentGarden.filter(item => item.id !== existingItem.id);
      
      // Also remove from subcollection
      try {
          if (existingItem.id) {
             // If we have the ID, delete directly
             await deleteDoc(doc(db, "users", currentUser.uid, "garden", existingItem.id));
          } else {
             // Fallback: Query by originalArticleId if ID is missing (legacy)
             const q = query(collection(db, "users", currentUser.uid, "garden"), where("originalArticleId", "==", article.id));
             const snapshot = await getDocs(q);
             snapshot.forEach(async (doc) => {
                 await deleteDoc(doc.ref);
             });
          }
      } catch (e) {
          console.error("Error removing bookmark from garden:", e);
      }

    } else {
      // Add to garden
      const newGardenItem = {
        id: Date.now().toString(), // Temporary ID for UI immediate update
        title: article.title,
        items: 1,
        progress: 0,
        color: ['bg-emerald-500', 'bg-blue-500', 'bg-indigo-500', 'bg-violet-500'][Math.floor(Math.random() * 4)],
        type: 'article',
        originalArticleId: article.id,
        category: article.category || 'Genel',
        createdAt: new Date() // For UI
      };
      newGarden = [...currentGarden, newGardenItem];

      // Add to subcollection
      try {
          await addDoc(collection(db, "users", currentUser.uid, "garden"), {
              title: article.title,
              description: article.description || '',
              image: article.image || '',
              link: article.link || '',
              format: article.format || 'article',
              status: 'to-do',
              createdAt: serverTimestamp(),
              originalSource: 'bookmark',
              originalArticleId: article.id,
              category: article.category || 'Genel'
          });
      } catch (e) {
          console.error("Error adding bookmark to garden:", e);
      }
    }

    try {
        // Optimistic Update for UserData (so bookmark icon toggles immediately)
        setUserData({...userData, garden: newGarden});
        
        // We still update the array on the user doc for legacy/UI check reasons
        await updateDoc(doc(db, "users", currentUser.uid), {
            garden: newGarden
        });
    } catch (error) {
        console.error("Error updating garden array:", error);
    }
  };

  const [articles, setArticles] = useState([]);
  const [youtubeKeyword, setYoutubeKeyword] = useState('');
  const [isFetchingYoutube, setIsFetchingYoutube] = useState(false);
  
  // Books API State
  const [booksKeyword, setBooksKeyword] = useState('');
  const [isFetchingBooks, setIsFetchingBooks] = useState(false);
  
  // Articles API State
  const [articlesKeyword, setArticlesKeyword] = useState('');
  const [isFetchingArticles, setIsFetchingArticles] = useState(false);
  
  // Music API State
  const [musicKeyword, setMusicKeyword] = useState('');
  const [isFetchingMusic, setIsFetchingMusic] = useState(false);
  
  // API Results States for Preview ve Explore için otomatik içerik
  const [booksResults, setBooksResults] = useState([]);
  const [articlesResults, setArticlesResults] = useState([]);
  const [musicResults, setMusicResults] = useState([]);
  // Otomatik keşfet için
  const [autoBooks, setAutoBooks] = useState([]);
  const [autoArticles, setAutoArticles] = useState([]);
  const [autoMusic, setAutoMusic] = useState([]);
  const [autoYoutube, setAutoYoutube] = useState([]);
  const [autoYtMusic, setAutoYtMusic] = useState([]);

  // Kullanıcının ilgi alanlarına göre otomatik içerik çek (Explore için)
  useEffect(() => {
    // userData ve interests yoksa fetch etme
    if (!userData || !Array.isArray(userData.interests) || userData.interests.length === 0) {
      setAutoBooks([]);
      setAutoArticles([]);
      setAutoMusic([]);
      setAutoYoutube([]);
      setAutoYtMusic([]);
      return;
    }
    const mainInterest = userData.interests[0];
    let cancelled = false;

    const getMockBooks = (interest) => [
        { id: 'mb1', title: `The Future of ${interest}`, description: 'Deep dive into trends.', image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=300', category: 'Technology' },
        { id: 'mb2', title: 'Mindset Mastery', description: 'Unlock your full potential.', image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=300', category: 'Psychology' },
        { id: 'mb3', title: 'Deep Work', description: 'Rules for focused success.', image: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&q=80&w=300', category: 'Productivity' },
        { id: 'mb4', title: 'Atomic Habits', description: 'Tiny changes, remarkable results.', image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=300', category: 'Self-Help' },
        { id: 'mb5', title: 'Zero to One', description: 'Notes on startups.', image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=300', category: 'Business' },
        { id: 'mb6', title: 'Sapiens', description: 'A brief history of humankind.', image: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&q=80&w=300', category: 'History' }
    ];

    const getMockArticles = (interest) => [
        { id: 'ma1', title: `Understanding ${interest}`, description: 'A comprehensive guide.', category: 'Guide', readTime: '5 min' },
        { id: 'ma2', title: '10 Tips for Success', description: 'Practical advice for daily life.', category: 'Listicle', readTime: '3 min' },
        { id: 'ma3', title: 'The Art of Learning', description: 'How to learn faster.', category: 'Education', readTime: '7 min' },
        { id: 'ma4', title: 'Why Sleep Matters', description: 'Science of sleep.', category: 'Health', readTime: '6 min' },
        { id: 'ma5', title: 'Remote Work Trends', description: 'Future of work.', category: 'Business', readTime: '4 min' },
        { id: 'ma6', title: 'Minimalism 101', description: 'Less is more.', category: 'Lifestyle', readTime: '5 min' },
    ];

    const getMockMusic = () => [
        { id: 'mm1', title: 'Focus Flow', description: 'Ambient sounds for work.', image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&q=80&w=300' },
        { id: 'mm2', title: 'Nature Sounds', description: 'Forest rain ambience.', image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=300' },
        { id: 'mm3', title: 'Piano Dreams', description: 'Soft classical piano.', image: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&q=80&w=300' },
        { id: 'mm4', title: 'Lofi Beats', description: 'Chill beats to study to.', image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&q=80&w=300' },
        { id: 'mm5', title: 'Alpha Waves', description: 'Brainwave entrainment.', image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=300' },
        { id: 'mm6', title: 'White Noise', description: 'Block out distractions.', image: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&q=80&w=300' },
    ];

    const injectProgress = (items) => {
        return items.map(item => ({
            ...item,
            progress: item.progress !== undefined ? item.progress : Math.floor(Math.random() * 90) + 10 
        }));
    };

    const fetchAutoContent = async () => {
      try {
        const [books, articles, music, videos] = await Promise.all([
          fetchBooks(mainInterest),
          fetchArticles(mainInterest),
          fetchMusic(mainInterest),
          searchYoutube(mainInterest)
        ]);
        
        const mockYoutube = [
            { id: 'yt_mock_1', title: 'Unlocking Your Potential', channelName: 'TEDx', thumbnail: 'https://images.unsplash.com/photo-1475721027785-f7a6a5fa8fcb?q=80&w=400', link: 'https://www.youtube.com', format: 'video', description: 'İlham verici bir konuşma.' },
            { id: 'yt_mock_2', title: 'Focus Music & Flow', channelName: 'Lofi Girl', thumbnail: 'https://images.unsplash.com/photo-1516280440614-6697288d5d38?q=80&w=400', link: 'https://www.youtube.com', format: 'video', description: 'Çalışma odaklı müzik akışı.' },
            { id: 'yt_mock_3', title: 'Future of AI', channelName: 'ColdFusion', thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=400', link: 'https://www.youtube.com', format: 'video', description: 'Teknoloji ve gelecek vizyonu.' },
            { id: 'yt_mock_4', title: 'Visuals for Focus', channelName: 'Calm', thumbnail: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?q=80&w=400', link: 'https://www.youtube.com', format: 'video', description: 'Görsel meditasyon.' },
            { id: 'yt_mock_5', title: 'Quantum Computing', channelName: 'Kurzgesagt', thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=400', link: 'https://www.youtube.com', format: 'video', description: 'Bilimin sınırları.' },
            { id: 'yt_mock_6', title: 'History of Everything', channelName: 'Big History', thumbnail: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=400', link: 'https://www.youtube.com', format: 'video', description: 'Evrenin tarihi.' }
        ];

        const mockYtMusic = [
            { id: 'ytm1', title: `${mainInterest} Focus Flow`, channelName: 'Sensei Mix', image: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=300', link: 'https://music.youtube.com', format: 'yt-music', description: 'Odaklanman için özel liste.' },
            { id: 'ytm2', title: 'Deep Work Waves', channelName: 'Brain FM', image: 'https://images.unsplash.com/photo-1478737270239-2f02b77ac618?q=80&w=300', link: 'https://music.youtube.com', format: 'yt-music', description: 'Derin çalışma frekansları.' },
            { id: 'ytm3', title: 'Night Study Session', channelName: 'Lofi Girl', image: 'https://images.unsplash.com/photo-1516280440614-6697288d5d38?q=80&w=300', link: 'https://music.youtube.com', format: 'yt-music', description: 'Gece çalışmaları için.' },
            { id: 'ytm4', title: 'Alpha Binaural Beats', channelName: 'Mind Power', image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=300', link: 'https://music.youtube.com', format: 'yt-music', description: 'Zihin açıcı frekanslar.' },
            { id: 'ytm5', title: 'Classical Concentration', channelName: 'HalidonMusic', image: 'https://images.unsplash.com/photo-1507838153414-b4b713384ebd?q=80&w=300', link: 'https://music.youtube.com', format: 'yt-music', description: 'Klasik müzik ile odaklan.' },
            { id: 'ytm6', title: 'Ambient Space', channelName: 'Space Vibes', image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=300', link: 'https://music.youtube.com', format: 'yt-music', description: 'Uzay atmosferi.' }
        ];

        if (!cancelled) {
          // --- Books Recovery ---
          let finalBooks = Array.isArray(books) && books.length > 0 ? books : getMockBooks(mainInterest);
          setAutoBooks(injectProgress(finalBooks.slice(0, 8))); 

          // --- Articles Recovery ---
          let finalArticles = Array.isArray(articles) && articles.length > 0 ? articles : getMockArticles(mainInterest);
          setAutoArticles(injectProgress(finalArticles.slice(0, 8)));

          // --- Music Recovery (Generic) ---
          let finalMusic = Array.isArray(music) && music.length > 0 ? music : getMockMusic();
          setAutoMusic(injectProgress(finalMusic.slice(0, 8)));
          
          // --- YouTube Video Recovery ---
          const validVideos = Array.isArray(videos) && videos.length > 0 ? videos : mockYoutube;
          setAutoYoutube(injectProgress(validVideos.slice(0, 8)));
          
          // --- YouTube Music Recovery ---
          setAutoYtMusic(injectProgress(mockYtMusic));
        }
      } catch (e) {
        if (!cancelled) {
          console.error("Content fetch error:", e);
        }
      }
    };

    fetchAutoContent();
    return () => { cancelled = true; };
  }, [userData && Array.isArray(userData.interests) ? userData.interests.join(',') : '']);






  // Featured Content State
  const [featuredContent, setFeaturedContent] = useState(null);

  // Fetch Articles (Real-time)
  useEffect(() => {
    const q = query(collection(db, "articles"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
         const articlesData = [];
         querySnapshot.forEach((doc) => {
             articlesData.push({id: doc.id, ...doc.data()});
         });
         setArticles(articlesData);
    });
    return unsubscribe;
  }, []);

  // Auto-Fetch Personal Content
  const [hasAutoFetched, setHasAutoFetched] = useState(false);

  useEffect(() => {
    const autoFetchContent = async () => {
        if (!userData || !userData.interests || userData.interests.length === 0) return;
        if (hasAutoFetched) return; // Absolutely stop if we checked once
        if (articles.length === 0) return; // Wait for initial articles

        const primaryInterest = userData.interests[0];
        const hasRelevantContent = articles.some(a => a.category?.toLowerCase().includes(primaryInterest.toLowerCase()));

        setHasAutoFetched(true); // Mark as checked immediately to prevent loop

        if (!hasRelevantContent) {
            try {
                // console.log(`Auto-fetching content for: ${primaryInterest}`);
                await fetchYoutubeVideos(primaryInterest);
            } catch (error) {
                console.error("Auto-fetch failed", error);
            }
        }
    };

    if (userData && articles.length > 0 && !hasAutoFetched) {
        autoFetchContent();
    }
  }, [userData, hasAutoFetched, articles]);

  // --- Daily Synthesis Logic ---
  const [isDailySynthesizing, setIsDailySynthesizing] = useState(false);
  const [dailySynthesisResult, setDailySynthesisResult] = useState(null);
  const [showSynthesisModal, setShowSynthesisModal] = useState(false);

  const handleDailySynthesis = async () => {
    if (!currentUser) return;
    setIsDailySynthesizing(true);
    try {
       // Fetch all garden items fresh
       const q = query(collection(db, "users", currentUser.uid, "garden"));
       const snapshot = await getDocs(q);
       const allItems = snapshot.docs.map(doc => doc.data());

       if (allItems.length === 0) {
           alert("Bahçen boş! Önce biraz içerik ekle.");
           setIsDailySynthesizing(false);
           return;
       }

       const result = await generateDailySynthesis(allItems);
       setDailySynthesisResult(result);
       setShowSynthesisModal(true);
       
       addNotification(
         "Günlük Sentez Hazır!",
         "Senin için yeni bir özet ve tavsiye oluşturduk.",
         "synthesis",
         "daily_synthesis"
       );
    } catch (error) {
       console.error("Daily Synthesis Failed:", error);
       addNotification(
         "Sentez Oluşturulamadı",
         "Bir hata oluştu, lütfen tekrar dene.",
         "info"
       );
       alert("Sentez oluşturulamadı.");
    } finally {
       setIsDailySynthesizing(false);
    }
  };

  // Handler Logic (Hoisted)
  const handleAddBook = async (e) => {
      e.preventDefault();
      const newBook = {
          id: Date.now(),
          title: newBookForm.title,
          author: newBookForm.author,
          progress: 0,
          coverColor: ['bg-blue-200', 'bg-red-200', 'bg-green-200', 'bg-amber-200'][Math.floor(Math.random() * 4)]
      };

      const updatedList = [...(userData?.readingList || []), newBook];
      
      try {
         if(currentUser) {
            await updateDoc(doc(db, "users", currentUser.uid), {
                readingList: updatedList
            });
            setUserData({...userData, readingList: updatedList});
            setNewBookForm({title: '', author: ''});
            setShowBookModal(false);
         }
      } catch(err) {
          console.error(err);
      }
  };

  const handleDeleteBook = async (bookId) => {
       const updatedList = (userData?.readingList || []).filter(b => b.id !== bookId);
       try {
         if(currentUser) {
            await updateDoc(doc(db, "users", currentUser.uid), {
                readingList: updatedList
            });
            setUserData({...userData, readingList: updatedList});
         }
      } catch(err) {
          console.error(err);
      }
  };

  const handleAddGarden = async (e) => {
      e.preventDefault();
      const newGarden = {
          id: Date.now(),
          title: newGardenForm.title,
          items: 0,
          progress: 0,
          color: newGardenForm.color
      };

      const updatedGarden = [...(userData?.garden || []), newGarden];

      try {
         if(currentUser) {
            await updateDoc(doc(db, "users", currentUser.uid), {
                garden: updatedGarden
            });
            setUserData({...userData, garden: updatedGarden});
            setNewGardenForm({title: '', color: 'bg-emerald-500'});
            setShowGardenModal(false);
         }
      } catch(err) {
          console.error(err);
      }
  };




  
  // Add single content item to Firestore
  const handleAddSingleContent = async (contentData, sourceType) => {
    try {
        await addSingleContent(contentData);
        alert(`"${contentData.title}" kütüphaneye eklendi!`);
        
        // Remove from results after adding
        if (sourceType === 'books') {
          setBooksResults(prev => prev.filter(item => item.title !== contentData.title));
        } else if (sourceType === 'articles') {
          setArticlesResults(prev => prev.filter(item => item.title !== contentData.title));
        } else if (sourceType === 'music') {
          setMusicResults(prev => prev.filter(item => item.title !== contentData.title));
        }
    } catch (error) {
        alert("İçerik eklenirken hata oluştu");
        console.error(error);
    }
  };

  // --- NEW: Save to Garden Functionality ---
  const [addingItems, setAddingItems] = useState({});

  const handleSaveSynthesisToGarden = async (article) => {
    if (!currentUser || !article) {
       alert("Lütfen önce giriş yapın.");
       return;
    }
    
    setIsSynthesizing(true);

    try {
      // 1. Analyze with Gemini AI
      const analysis = await analyzeContent(
        article.title, 
        article.description || 'İçerik açıklaması yok.', 
        article.category || 'Genel'
      );

      // 2. Prepare Data
      const gardenRef = collection(db, "users", currentUser.uid, "garden");
      const newItem = {
        title: article.title,
        description: article.description || '',
        image: article.image || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c',
        link: article.link || '',
        format: article.format || 'article',
        category: article.category || 'Genel',
        status: 'to-do',
        createdAt: serverTimestamp(),
        originalSource: 'synthesis',
        analysisResult: analysis // Save AI result
      };

      // 3. Save to Firestore
      const docRef = await addDoc(gardenRef, newItem);
      
      // Track in Recent Activity
      addToRecentActivity({
           id: docRef.id,
           title: article.title,
           description: article.description || '',
           image: article.image,
           format: article.format || 'article',
           link: article.link,
           category: article.category
      });
      refreshRecentActivity();

      alert(`"${article.title}" analiz edildi ve bahçene eklendi! 🌱`);
      
      // Update local state to show result immediately in the modal (optional but good UX)
      setActiveArticle({ ...article, analysisResult: analysis, isInGarden: true, id: docRef.id });

    } catch (error) {
      console.error("Synthesis error:", error);
      alert("Analiz sırasında bir sorun oluştu: " + error.message);
    } finally {
      setIsSynthesizing(false);
    }
  };
  
  const handleSaveToGarden = async (content, format) => {
    if (!currentUser) return alert("Lütfen önce giriş yapın.");
    
    const itemKey = content.id || content.title; 

    setAddingItems(prev => ({ ...prev, [itemKey]: true }));

    try {
        const gardenRef = collection(db, "users", currentUser.uid, "garden");
        
        await addDoc(gardenRef, {
            title: content.title || 'Başlık Yok',
            description: content.description || '',
            image: content.image || '',
            link: content.link || content.videoUrl || '#',
            format: format, // 'book', 'article', 'music'
            status: 'to-do',
            createdAt: serverTimestamp(),
            originalSource: 'discovery',
            category: content.category || 'Genel',
            analysisResult: content.analysisResult || null 
        });

        // Track in Recent Activity
        addToRecentActivity({
           id: content.id || Date.now(),
           title: content.title,
           description: content.description,
           image: content.image,
           format: format,
           link: content.link,
           category: content.category
        });
        refreshRecentActivity();

        alert(`✅ "${content.title}" bahçene eklendi!`);

    } catch (error) {
        console.error("Error saving to garden:", error);
        alert("❌ Bahçeye eklenirken bir hata oluştu.");
    } finally {
        setAddingItems(prev => {
            const newState = { ...prev };
            delete newState[itemKey];
            return newState;
        });
    }
  };
  // -----------------------------------------

  
  const handleDeleteArticle = async (id) => {
      if(window.confirm("Bu içeriği silmek istediğine emin misin?")) {
          try {
              await deleteDoc(doc(db, "articles", id));
          } catch (error) {
              console.error("Error deleting article:", error);
          }
      }
  };


  
  // Handle article card clicks (redirect to YouTube if video, else open detail)
  const handleArticleClick = (article) => {
    addToRecentActivity(article);
    refreshRecentActivity();
    if (article.videoUrl) {
        setActiveVideoArticle(article);
    } else {
        setActiveArticle(article);
    }
  };
  
  useEffect(() => {
    const fetchFeatured = async () => {
        if (!userData || !userData.interests || userData.interests.length === 0) {
            // Fallback: Get most recent article
            if (articles.length > 0) {
                setFeaturedContent(articles[0]);
            }
            return;
        }

        try {
            // Try to find an article matching interests
            const q = query(
                collection(db, "articles"), 
                where('category', 'in', userData.interests),
                limit(1)
            );
            const querySnapshot = await getDocs(q);
            
            if (!querySnapshot.empty) {
                const doc = querySnapshot.docs[0];
                setFeaturedContent({id: doc.id, ...doc.data()});
            } else {
                 // Fallback if no match found
                 if (articles.length > 0) {
                    setFeaturedContent(articles[0]);
                }
            }
        } catch (error) {
            console.error("Error fetching featured content:", error);
            // Fallback on error
            if (articles.length > 0 && !featuredContent) {
                setFeaturedContent(articles[0]);
            }
        }
    };

    fetchFeatured();
  }, [userData, articles]);

  const renderHomeView = () => (
    <div className="pb-20">
      {/* Header Greeting */}
      <header className="flex flex-col md:flex-row md:justify-between md:items-end mb-12 gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-text-main mb-3 tracking-tight">
            Günaydın, <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-indigo-400">{userData?.name?.split(' ')[0] || 'Kaan'}</span>.
          </h1>
          <p className="text-slate-500 text-lg font-medium">Zihinsel performansın bugün <span className="text-emerald-600 font-bold">%12 daha yüksek</span>.</p>
        </div>
        <div className="flex gap-4">
          <button 
           onClick={() => setShowSearchModal(true)}
           className="h-12 px-6 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold flex items-center gap-2 hover:scale-105 transition-transform shadow-lg shadow-indigo-500/30 whitespace-nowrap shrink-0"
          >
            <Search size={20} /> Kendine Özgü İçerik Bul
          </button>

          <button 
           onClick={() => setIsPromoModalOpen(true)}
           className="h-12 px-6 rounded-2xl bg-slate-900 border border-indigo-500/50 text-indigo-400 font-bold flex items-center gap-2 hover:bg-slate-800 transition-all shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] group whitespace-nowrap shrink-0"
          >
            <div className="p-1 rounded-full bg-indigo-500/20 group-hover:bg-indigo-500 text-indigo-400 group-hover:text-white transition-colors">
               <Play size={14} fill="currentColor" />
            </div>
            <span>Sensei AI'nın Vizyonunu Keşfet</span>
          </button>
          
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="w-12 h-12 rounded-2xl glass flex items-center justify-center text-slate-400 hover:text-accent hover:scale-105 transition-all relative"
            >
              <Bell size={22} />
              {notifications.some(n => !n.read) && (
                <span className="absolute top-3 right-3 w-2 h-2 bg-rose-500 rounded-full animate-pulse"></span>
              )}
            </button>
            <NotificationCenter 
              notifications={notifications}
              onMarkAsRead={handleNotificationClick}
              onClearAll={() => setNotifications([])}
              isOpen={showNotifications}
              onClose={() => setShowNotifications(false)}
            />
          </div>
        </div>
      </header>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        <article onClick={() => featuredContent && setActiveArticle(featuredContent)} className="md:col-span-8 group relative bg-white rounded-[2.5rem] p-10 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500 overflow-hidden cursor-pointer border border-slate-100">
             {/* Decorative Gradient Blob */}
             <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-indigo-50 via-white to-transparent rounded-full blur-2xl -translate-y-1/2 translate-x-1/3 opacity-80 pointer-events-none"></div>
             
             {featuredContent ? (
                 <div className="relative z-10 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-auto">
                        <span className="px-4 py-1.5 rounded-full bg-white/80 backdrop-blur-md text-accent text-xs font-bold uppercase tracking-wider border border-indigo-100 shadow-sm flex items-center gap-2">
                             <Sparkles size={12} /> Günün Odak Noktası
                        </span>
                        <button 
                            onClick={(e) => { e.stopPropagation(); toggleBookmark(featuredContent); }}
                            className={`p-3 rounded-full bg-white/50 hover:bg-white inset-ring inset-ring-slate-100 transition-all ${userData?.garden?.some(i => i.originalArticleId === featuredContent.id) ? 'text-accent' : 'text-slate-400 hover:text-accent'}`}
                        >
                            <Bookmark size={22} fill={userData?.garden?.some(i => i.originalArticleId === featuredContent.id) ? "currentColor" : "none"} />
                        </button>
                    </div>

                    <div className="my-10">
                        <h2 className="text-4xl md:text-5xl font-bold text-text-main mb-6 group-hover:text-accent transition-colors leading-[1.1] tracking-tight">
                            {featuredContent.title}
                        </h2>
                        <div className="flex items-center gap-6 text-slate-500">
                            <span className="flex items-center gap-2 text-sm font-semibold bg-slate-50 px-3 py-1 rounded-lg"><Clock size={16} className="text-accent"/> {featuredContent.readTime || '5 dk'}</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-200"></span>
                            <span className="text-sm font-semibold">{featuredContent.category}</span>
                        </div>
                    </div>

                     <div className="flex flex-wrap items-center gap-4 mt-auto">
                         <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveSynthesisArticle(featuredContent);
                            }}
                            className="flex items-center gap-2 px-8 py-4 rounded-xl bg-accent text-white font-bold hover:bg-accent-hover hover:scale-105 active:scale-95 transition-all shadow-lg shadow-accent/20"
                         >
                            <Brain size={20} /> Sentezle ve Öğren
                         </button>
                         <button 
                             onClick={(e) => {
                                 e.stopPropagation();
                                 if (articles.length <= 1) return;
                                 const currentIndex = articles.findIndex(a => a.id === featuredContent.id);
                                 const nextIndex = (currentIndex + 1) % articles.length;
                                 setFeaturedContent(articles[nextIndex]);
                             }}
                             className="px-6 py-4 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 hover:border-slate-300 transition-all text-sm"
                         >
                            Sonraki İçerik
                         </button>
                    </div>
                 </div>
             ) : (
                 <div className="relative z-10 flex flex-col items-center justify-center h-full min-h-[400px] animate-pulse">
                     <div className="w-32 h-6 bg-slate-100 rounded-full mb-8 self-start"></div>
                     <div className="w-full h-16 bg-slate-100 rounded-2xl mb-4"></div>
                     <div className="w-2/3 h-16 bg-slate-100 rounded-2xl mb-12 self-start"></div>
                     <div className="flex gap-4 self-start">
                        <div className="w-32 h-14 bg-slate-100 rounded-2xl"></div>
                        <div className="w-32 h-14 bg-slate-100 rounded-2xl"></div>
                     </div>
                 </div>
             )}
        </article>
        
        {/* ArticleDetail Modal: Ana sayfada kart tıklanınca popup açılır */}
        {activeArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
        <div className="absolute inset-0" onClick={() => setActiveArticle(null)}></div>
        <div className="bg-white/95 w-full max-w-5xl h-[90vh] rounded-[2.5rem] shadow-2xl overflow-y-auto relative z-10 scrollbar-hide">
             <ArticleDetail 
               article={activeArticle} 
               onBack={() => setActiveArticle(null)}
               onSynthesize={handleSaveSynthesisToGarden}
               isInGarden={activeArticle.isInGarden}
               onUpdateStatus={handleUpdateGardenStatus}
               onDelete={handleDeleteGarden}
               isSynthesizing={isSynthesizing}
             />
        </div>
      </div>
        )}

        {/* Stat/Progress Card - Span 4 */}
        {/* Daily Synthesis Card - Span 4 */}
        <div className="md:col-span-4 bg-gradient-to-br from-violet-600 to-indigo-700 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-xl shadow-violet-500/30 flex flex-col justify-between group h-full min-h-[350px]">
             {/* Decorative BG */}
             <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-12 -mt-12 pointer-events-none"></div>
             <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/30 rounded-full blur-3xl -ml-10 -mb-10 pointer-events-none"></div>
             
             {!dailySynthesis && !isSynthesizingDaily ? (
                <>
                   <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-6 opacity-90">
                          <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md shadow-lg"><Sparkles size={20} className="text-amber-300"/></div>
                          <span className="font-bold uppercase tracking-widest text-xs text-violet-100">Günlük Sentez</span>
                      </div>
                      <h3 className="text-3xl font-bold mb-4 leading-tight">Bilgi Bahçen Bugün Ne Fısıldıyor?</h3>
                      <p className="text-violet-100/80 text-sm leading-relaxed mb-8">
                        Bugün öğrendiğin tüm içerikleri ve notları Sensei ile analiz et, günün ana temasını ve sana özel tavsiyeyi keşfet.
                      </p>
                   </div>
                   <button 
                     onClick={handleRunDailySynthesis}
                     className="relative z-10 w-full py-4 bg-white text-violet-700 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-violet-50 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 group-hover:shadow-white/20"
                   >
                     <Brain size={20} /> Sentezi Başlat
                   </button>
                </>
             ) : isSynthesizingDaily ? (
                <div className="flex flex-col items-center justify-center h-full text-center relative z-10">
                   <div className="relative mb-6">
                      <div className="absolute inset-0 bg-white/30 rounded-full blur-xl animate-pulse"></div>
                      <Loader2 size={48} className="text-white animate-spin relative z-10" />
                   </div>
                   <h4 className="text-xl font-bold mb-2">Sensei Düşünüyor...</h4>
                   <p className="text-violet-200 text-sm animate-pulse">Nöronlar ve fikirler birleşiyor.</p>
                </div>
             ) : (
                <div className="relative z-10 animate-fade-in-up flex flex-col h-full">
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
                        <div className="flex items-center gap-2">
                           <div className="p-1.5 bg-white/20 rounded-lg"><Leaf size={16} className="text-green-300"/></div>
                           <span className="font-bold text-xs uppercase text-violet-100 tracking-wider">Günün Sentezi</span>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-1 bg-black/20 rounded-full text-white/60">
                           {new Date().toLocaleDateString('tr-TR', { weekday: 'long' })}
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4">
                       <div>
                          <p className="text-lg font-bold leading-tight mb-1">"{dailySynthesis.zenQuote}"</p>
                       </div>

                       <div className="space-y-3">
                          <div className="p-3 bg-white/10 rounded-xl border border-white/5">
                             <span className="text-[10px] uppercase font-bold text-violet-200 block mb-1">Günün Teması</span>
                             <p className="text-sm font-medium">{dailySynthesis.dominantTheme}</p>
                          </div>
                          
                          <div className="p-3 bg-emerald-500/20 rounded-xl border border-emerald-500/20">
                             <span className="text-[10px] uppercase font-bold text-emerald-200 block mb-1">Sensei Tavsiyesi</span>
                             <p className="text-sm font-medium">{dailySynthesis.personalAdvice}</p>
                          </div>
                       </div>
                    </div>
                </div>
             )}
        </div>

        {/* Podcast/Media Card - Span 6 */}
        {/* Recent Activity Card 1 (Left) - Most Recent */}
        <article 
          onClick={() => recentActivity[0] && handleOpenPreview(recentActivity[0])}
          className="md:col-span-6 group bg-[#0F0F0F] rounded-[2.5rem] p-10 text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden hover:-translate-y-1 transition-all cursor-pointer h-[320px]"
        >
             {/* Abstract Wave Pattern */}
             <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-b from-transparent to-black/80 z-10"></div>
             {recentActivity[0]?.image ? (
                <div className="absolute inset-0 bg-cover bg-center opacity-50 group-hover:opacity-40 group-hover:scale-105 transition-all duration-700" style={{ backgroundImage: `url(${recentActivity[0].image})` }}></div>
             ) : (
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1614149162883-504ce4d13909?q=80&w=2574&auto=format&fit=crop')] bg-cover bg-center opacity-50 group-hover:opacity-40 group-hover:scale-105 transition-all duration-700"></div>
             )}
             
             <div className="relative z-20 flex flex-col h-full justify-between">
                <div className="flex justify-between items-start">
                    <span className="inline-block px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-white/90 text-xs font-bold uppercase tracking-wider border border-white/5">
                        {recentActivity[0]?.category || 'Son Aktivite'}
                    </span>
                    <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all duration-300 shadow-lg border border-white/10">
                        <Play size={24} fill="currentColor" className="ml-1"/>
                    </div>
                </div>
                
                <div>
                     <h3 className="text-3xl font-bold mb-2 leading-tight line-clamp-2">
                        {recentActivity[0]?.title || 'Keşfetmeye Başla'}
                     </h3>
                     <p className="text-white/60 text-sm mb-6 font-medium tracking-wide">
                        {recentActivity[0]?.description ? recentActivity[0].description.substring(0, 50) + '...' : 'İçerikleri inceleyerek burayı doldurabilirsin.'}
                     </p>
                     
                     <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden flex items-center group-hover:h-1.5 transition-all">
                        <div className="w-1/3 h-full bg-gradient-to-r from-indigo-500 to-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                     </div>
                </div>
             </div>
        </article>

        {/* Recent Activity Card 2 (Right) - Previous */}
        <article 
          onClick={() => recentActivity[1] ? handleOpenPreview(recentActivity[1]) : setActiveTab('explore')}
          className="md:col-span-6 bg-[#fff7ed] rounded-[2.5rem] p-10 border border-orange-100 relative overflow-hidden group hover:border-orange-200 transition-colors cursor-pointer shadow-xl shadow-orange-500/5 h-[320px]"
        >
             <div className="absolute top-0 right-0 w-64 h-64 bg-orange-100 rounded-full blur-3xl -mr-16 -mt-16 transition-transform group-hover:scale-125 duration-700 opacity-60"></div>
             
             <div className="relative z-10 flex flex-col h-full items-start justify-between">
                 <div>
                     <div className="flex items-center gap-4 mb-8">
                         <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 text-white flex items-center justify-center shadow-lg shadow-orange-500/30 group-hover:rotate-6 transition-transform duration-300">
                             <BookOpen size={28} />
                         </div>
                         <div>
                             <span className="block font-bold text-orange-900/30 uppercase text-[10px] tracking-widest mb-1">
                                {recentActivity[1] ? 'KALDIĞIN YERDEN' : 'YENİ BAŞLANGIÇ'}
                             </span>
                             <span className="text-lg font-bold text-orange-900">
                                {recentActivity[1] ? 'Okumaya Devam Et' : 'Öğrenmeye Başla'}
                             </span>
                         </div>
                     </div>
                     
                     <h3 className="text-2xl font-bold text-slate-800 mb-3 group-hover:text-orange-700 transition-colors line-clamp-2">
                        {recentActivity[1]?.title || 'Yeni İçerikler Keşfet'}
                     </h3>
                     <p className="text-slate-500 text-sm mb-6 line-clamp-2 leading-relaxed">
                        {recentActivity[1]?.description || 'Daha fazla içerik inceleyerek aktivite geçmişini oluştur.'}
                     </p>
                 </div>
                 
                 <button className="text-sm font-bold text-orange-600 hover:text-orange-700 flex items-center gap-2 group-hover:gap-4 transition-all bg-orange-50 px-4 py-2 rounded-lg">
                     {recentActivity[1] ? 'İncelemeye Devam Et' : 'Bütün İçerikleri Gör'} <ArrowRight size={16}/>
                 </button>
             </div>
        </article>

      </div>
    </div>
  );



  const renderExploreView = () => {
    if (activeArticle) {
      // Check if article is in garden to pass appropriate props
      // We check if "activeArticle.id" matches any "originalArticleId" OR "id" in userData.garden
      const gardenMatch = Array.isArray(userData?.garden) && userData.garden.find(
          g => g.id === activeArticle.id || g.originalArticleId === activeArticle.id
      );
      
      return <ArticleDetail 
        article={activeArticle} 
        onBack={() => setActiveArticle(null)} 
        onSynthesize={(article) => setActiveSynthesisArticle(article)}
        isInGarden={!!gardenMatch}
        onUpdateStatus={handleUpdateGardenStatus}
        onDelete={handleDeleteGarden}
      />;
    }

    // Otomatik içerik gridleri (ilgi alanına göre)
    

    return (
      <div className="animate-fade-in space-y-8">
        <header>
          <h1 className="text-3xl font-bold text-neutral-800 mb-2">Keşfet</h1>
          <p className="text-neutral-500">Merakına yön verecek yeni fikirler ve koleksiyonlar.</p>
          
        </header>

      {/* Hero Search Bar - An monumental entry point */}
      <div className="relative group z-10 mb-16 mt-4">
        {/* Animated Gradient Border Layer */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-[2rem] opacity-75 blur group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-gradient-xy"></div>
        
        <div className="relative flex items-center bg-white dark:bg-slate-900 rounded-[1.9rem] h-[80px] px-8 shadow-2xl shadow-indigo-500/20 transition-all duration-300 focus-within:shadow-[0_0_50px_rgba(99,102,241,0.4)] focus-within:scale-[1.01]">
            <Search className="text-indigo-500 mr-6" size={36} strokeWidth={2.5} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Bilgelik arayışına başla..." 
              className="w-full bg-transparent outline-none text-3xl font-bold text-slate-800 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-600/80 h-full"
            />
        </div>
      </div>

      {/* Categories */}
      <div>
        <h2 className="text-lg font-bold text-neutral-800 mb-4 flex items-center gap-2">
          <TrendingUp size={18} className="text-accent"/> Yükselen Konular
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['Yapay Zeka Etiği', 'Stoacılık', 'Biyo-hacking', 'Sürdürülebilir Yaşam', 'Modern Sanat', 'Kripto Ekonomi', 'Zaman Yönetimi', 'Minimalizm'].map((item, i) => (
             <button key={i} className="p-4 rounded-xl bg-white border border-neutral-100 hover:border-accent/40 hover:shadow-lg hover:shadow-accent/5 transition-all text-sm font-medium text-neutral-700 text-left">
               #{item}
             </button>
          ))}
        </div>
      </div>

       {/* Curated Collections / Articles */}
       <div>
        <div className="flex justify-between items-center mb-4">
             <h2 className="text-lg font-bold text-neutral-800">Günün Seçkileri</h2>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
           {articles.length > 0 ? (
               articles
               .filter(article => 
                  article.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                  article.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  (article.category && article.category.toLowerCase().includes(searchQuery.toLowerCase()))
               )
               .map(article => (
                   <div key={article.id} className="relative group">
                       {/* Delete Button (Admin Only - simplified for now) */}
                       <button 
                           onClick={() => handleDeleteArticle(article.id)}
                           className="absolute top-4 right-14 z-10 p-2 bg-white/10 backdrop-blur-sm text-white/50 hover:text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                       >
                           <Trash2 size={16}/>
                       </button>

                       {/* Bookmark Button */}
                       <button 
                           onClick={(e) => { e.stopPropagation(); toggleBookmark(article); }}
                           className={`absolute top-4 right-4 z-10 p-2 rounded-full backdrop-blur-sm transition-all ${userData?.garden?.some(i => i.originalArticleId === article.id) ? 'bg-accent text-white' : 'bg-white/10 text-white/50 hover:bg-white/20'}`}
                       >
                           <Bookmark size={16} fill={userData?.garden?.some(i => i.originalArticleId === article.id) ? "currentColor" : "none"}/>
                       </button>

                       {article.type === 'guide' ? (
                            <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-3xl p-6 text-white relative overflow-hidden group cursor-pointer hover:scale-[1.02] transition-transform h-full">
                              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Brain size={120} />
                              </div>
                              <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-medium mb-4 inline-block">{article.category || 'Rehber'}</span>
                              <h3 className="text-2xl font-bold mb-2">{article.title}</h3>
                              <p className="text-neutral-300 text-sm mb-6 line-clamp-2">{article.description}</p>
                              <div className="flex items-center gap-2 text-sm font-medium">{article.readTime || '5 dk'} • {article.author || 'Sensei'}</div>
                           </div>
                       ) : (
                           <div onClick={() => handleArticleClick(article)} className="bg-white border border-neutral-200 dark:border-neutral-800 dark:bg-neutral-900 rounded-3xl p-6 relative overflow-hidden group cursor-pointer hover:border-accent/50 transition-colors h-full flex flex-col">
                              <span className="self-start px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs font-medium mb-4 inline-block">{article.category || 'Makale'}</span>
                              <h3 className="text-2xl font-bold mb-2 text-neutral-800 dark:text-white">{article.title}</h3>
                              <p className="text-neutral-500 dark:text-neutral-400 text-sm mb-6 flex-1">{article.description}</p>
                              <div className="flex items-center justify-between mt-auto">
                                 <div className="flex -space-x-3">
                                   {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full bg-neutral-200 border-2 border-white dark:border-neutral-800" />)}
                                 </div>
                                 <button onClick={() => setActiveArticle(article)} className="text-sm font-bold text-neutral-800 dark:text-white underline">İncele</button>
                              </div>
                           </div>
                       )}
                   </div>
               ))
           ) : (
               <div className="col-span-full py-12 text-center bg-neutral-50 dark:bg-neutral-800/50 rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-800">
                   <p className="text-neutral-400 mb-4">Henüz içerik eklenmemiş.</p>
                   <button onClick={() => setShowArticleModal(true)} className="px-6 py-2 bg-accent text-white rounded-full font-bold shadow-lg shadow-accent/20 hover:scale-105 transition-transform">
                     İlk İçeriği Ekle
                   </button>
               </div>
           )}
        </div>
      </div>
    </div>
  );
  };

  const handleUpdateGardenStatus = async (item, newStatus) => {
    if (!currentUser) return;
    
    // Note: No optimistic update here as GardenView listens to snapshot
    // But if we want instant feedback we rely on snapshot speed which is fast enough usually
    
    try {
        const gardenRef = doc(db, "users", currentUser.uid, "garden", item.id);
        await updateDoc(gardenRef, {
            status: newStatus
        });
    } catch (error) {
        console.error("Error updating status:", error);
        alert("Durum güncellenirken hata oluştu.");
    }
  };

  const handleDeleteGarden = async (gardenId) => {
      if(!currentUser) return;
      
      try {
          const gardenRef = doc(db, "users", currentUser.uid, "garden", gardenId);
          await deleteDoc(gardenRef);
      } catch (error) {
          console.error("Error deleting garden item:", error);
          alert("Silinirken hata oluştu.");
      }
  };



  const renderGardenView = () => (
    <GardenView onAddNew={() => setShowSearchModal(true)} />
  );



  const getActiveView = () => {
    switch(activeTab) {
      case 'home':
        return renderHomeView();
      case 'explore':
        return renderExploreView();
      case 'for-you':
        return (
          <RecommendationsView 
            autoBooks={autoBooks}
            autoArticles={autoArticles}
            autoMusic={autoMusic}
            autoYoutube={autoYoutube}
            autoYtMusic={autoYtMusic}
            onSave={handleSaveToGarden}
            addingItems={addingItems}
            onPreview={handleOpenPreview}
          />
        );
      case 'community':
        return <CommunityView />;
      case 'garden':
        return renderGardenView();
      case 'profile':
        return (
          <ProfileView 
            userData={userData}
            setUserData={setUserData}
            currentUser={currentUser}
            activeSettingsModal={activeSettingsModal}
            setActiveSettingsModal={setActiveSettingsModal}
            onLogout={handleLogout}
          />
        );
      default:
        return renderHomeView();
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-background-warm text-neutral-400">Yükleniyor...</div>;
  }

  return (
    <div className="min-h-screen bg-background-warm text-text-main font-sans flex">
      {/* Left Sidebar (Desktop) */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-neutral-200 bg-white/50 backdrop-blur-sm fixed h-full z-20">
        <div className="p-8">
          <div className="flex items-center gap-2 mb-8">
            <img src="/sensei_logo.jpg" alt="Sensei AI" className="w-10 h-10 rounded-xl shadow-md border border-black/5" />
            <span className="text-xl font-semibold tracking-tight">Sensei AI</span>
          </div>
          
          <nav className="space-y-2">
           <nav className="space-y-2">
            <button
               onClick={() => setActiveTab('home')}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'home' ? 'bg-accent/10 text-accent font-medium shadow-sm' : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800'}`}
             >
               <Home size={20} /> Anasayfa
             </button>
             <button
               onClick={() => setActiveTab('explore')}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'explore' ? 'bg-accent/10 text-accent font-medium shadow-sm' : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800'}`}
             >
               <Compass size={20} /> Keşfet
             </button>
             <button
               onClick={() => setActiveTab('for-you')}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'for-you' ? 'bg-accent/10 text-accent font-medium shadow-sm' : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800'}`}
             >
               <Sparkles size={20} /> Senin İçin
             </button>
             <button
               onClick={() => setActiveTab('garden')}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'garden' ? 'bg-accent/10 text-accent font-medium shadow-sm' : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800'}`}
             >
               <BookOpen size={20} /> Bilgi Bahçeleri
             </button>
             <button
               onClick={() => setActiveTab('community')}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'community' ? 'bg-accent/10 text-accent font-medium shadow-sm' : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800'}`}
             >
               <Users size={20} /> Topluluk
             </button>
             <button
               onClick={() => setActiveTab('profile')}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'profile' ? 'bg-accent/10 text-accent font-medium shadow-sm' : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800'}`}
             >
               <User size={20} /> Profil
             </button>
          </nav>
          </nav>
        </div>


      </aside>

      {/* Main Content Area */}
      <main className={`flex-1 lg:ml-64 lg:mr-80 p-6 md:p-10 mx-auto w-full ${activeTab === 'for-you' ? 'max-w-[96%]' : 'max-w-4xl'}`}>
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between mb-8">
           <div className="flex items-center gap-2">
            <img src="/sensei_logo.jpg" alt="Sensei AI" className="w-8 h-8 rounded-lg shadow-sm" />
            <span className="text-xl font-semibold">Sensei AI</span>
          </div>
          <button className="p-2 text-neutral-500"><MoreHorizontal /></button>
        </header>


        {/* Dynamic Content */}
        {getActiveView()}

      </main>

      {/* Synthesis Modal */}
      <SynthesisModal 
        article={activeSynthesisArticle}
        isOpen={!!activeSynthesisArticle}
        onClose={() => setActiveSynthesisArticle(null)}
        onAddToGarden={handleSaveSynthesisToGarden}
      />

      {/* Video Modal */}
      <VideoModal 
        videoUrl={activeVideoArticle?.videoUrl}
        title={activeVideoArticle?.title}
        contentId={activeVideoArticle?.id}
        category={activeVideoArticle?.category}
        isOpen={!!activeVideoArticle}
        onClose={() => setActiveVideoArticle(null)}
      />

      {/* Modals (Portal-like behavior, always available) */}
       {/* New Content Search Modal */}
       <ContentPreviewModal 
          content={previewContent}
          sourceType={previewSourceType}
          isOpen={!!previewContent} 
          onClose={() => setPreviewContent(null)}
          onSave={handleSaveToGarden}
       />

       <ContentSearchModal 
         isOpen={showSearchModal}
         onClose={() => setShowSearchModal(false)}
         onSave={handleSaveToGarden}
         addingItems={addingItems}
       />

       {/* Book Modal */}
       {showBookModal && (
         <div className="fixed inset-0 bg-black/20 dark:bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
           <div className="bg-white dark:bg-neutral-900 rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-neutral-100 dark:border-neutral-800">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-neutral-800 dark:text-white">Kitap Ekle</h3>
                <button onClick={() => setShowBookModal(false)} className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full text-neutral-500"><X size={20}/></button>
             </div>
             <form onSubmit={handleAddBook} className="space-y-4">
                <div>
                   <label className="text-xs font-bold text-neutral-400 uppercase mb-1 block">Kitap Adı</label>
                   <input 
                     required
                     className="w-full p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 outline-none focus:border-accent text-neutral-800 dark:text-white"
                     placeholder="Örn: Sapiens"
                     value={newBookForm.title}
                     onChange={e => setNewBookForm({...newBookForm, title: e.target.value})}
                   />
                </div>
                <div>
                   <label className="text-xs font-bold text-neutral-400 uppercase mb-1 block">Yazar</label>
                   <input 
                     required
                      className="w-full p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 outline-none focus:border-accent text-neutral-800 dark:text-white"
                     placeholder="Örn: Yuval Noah Harari"
                      value={newBookForm.author}
                     onChange={e => setNewBookForm({...newBookForm, author: e.target.value})}
                   />
                </div>
                <button className="w-full py-3 bg-accent text-white rounded-xl font-bold hover:bg-accent-hover transition-colors">Ekle</button>
             </form>
           </div>
         </div>
       )}

       {/* Garden Modal */}
       {showGardenModal && (
         <div className="fixed inset-0 bg-black/20 dark:bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
           <div className="bg-white dark:bg-neutral-900 rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-neutral-100 dark:border-neutral-800">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-neutral-800 dark:text-white">Yeni Tohum Ek</h3>
                <button onClick={() => setShowGardenModal(false)} className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full text-neutral-500"><X size={20}/></button>
             </div>
             <form onSubmit={handleAddGarden} className="space-y-6">
                <div>
                   <label className="text-xs font-bold text-neutral-400 uppercase mb-1 block">Konu / Başlık</label>
                   <input 
                     required
                     className="w-full p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 outline-none focus:border-accent text-neutral-800 dark:text-white"
                     placeholder="Örn: Yazılım Mimarisi"
                     value={newGardenForm.title}
                     onChange={e => setNewGardenForm({...newGardenForm, title: e.target.value})}
                   />
                </div>
                <div>
                   <label className="text-xs font-bold text-neutral-400 uppercase mb-3 block">Renk Seç</label>
                   <div className="flex gap-3 justify-center">
                      {['bg-blue-500', 'bg-amber-500', 'bg-indigo-500', 'bg-emerald-500', 'bg-rose-500'].map(color => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setNewGardenForm({...newGardenForm, color})}
                          className={`w-8 h-8 rounded-full ${color} transition-transform ${newGardenForm.color === color ? 'scale-125 ring-2 ring-offset-2 ring-neutral-200 dark:ring-neutral-700' : 'opacity-70 hover:opacity-100'}`}
                        />
                      ))}
                   </div>
                </div>
                <button className="w-full py-3 bg-accent text-white rounded-xl font-bold hover:bg-accent-hover transition-colors">Bahçeye Ekle</button>
             </form>
           </div>
         </div>
       )}

      {/* Right Sidebar (Desktop) */}
      <aside className="hidden lg:block w-80 border-l border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121212] fixed right-0 h-full p-8 overflow-y-auto">
        
        {/* Daily Synthesis Widget */}
        <div className="mb-10">
            <div 
              onClick={handleDailySynthesis}
              className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-6 text-white cursor-pointer hover:scale-105 transition-transform shadow-xl shadow-indigo-500/20 group relative overflow-hidden"
            >
                {/* Decor */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-white/20 transition-colors"></div>
                
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                           {isDailySynthesizing ? <Sparkles size={20} className="animate-spin"/> : <Brain size={20}/>} 
                        </div>
                        <span className="text-xs font-bold bg-white/20 px-2 py-1 rounded text-white/90">GÜNLÜK</span>
                    </div>
                    <h3 className="font-bold text-lg mb-1">Günlük Sentez</h3>
                    <p className="text-purple-100 text-sm leading-relaxed">
                        {isDailySynthesizing ? "Sensei Düşünüyor..." : "Bahçeni analiz et ve bugünün tavsiyesini al."}
                    </p>
                </div>
            </div>
        </div>

        {/* Weekly Goals Chart */}
        <div className="mb-10 text-center">
          <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider mb-6">Haftalık Hedefler</h3>
          <div className="relative w-40 h-40 mx-auto flex items-center justify-center group cursor-pointer" title="Hasat edilen içerik sayısı">
            {/* Dynamic Conic Gradient */}
            <div 
              className="absolute inset-0 rounded-full bg-[conic-gradient(var(--tw-gradient-stops))] from-accent via-accent to-neutral-200 dark:to-neutral-700 transition-all duration-1000 ease-out" 
              style={{
                  '--tw-gradient-from': '#0d9488', 
                  '--tw-gradient-to': '#e5e5e5', 
                  maskImage: 'radial-gradient(transparent 60%, black 61%)', 
                  WebkitMaskImage: 'radial-gradient(transparent 60%, black 61%)',
                  background: `conic-gradient(#0d9488 ${gardenMetrics.weeklyProgress}%, transparent 0)`
              }}
            ></div>
            <div className="text-center z-10">
              <span className="block text-3xl font-bold text-neutral-800 dark:text-white">
                 {gardenMetrics.weeklyProgress}%
              </span>
              <span className="text-xs text-neutral-500">Tamamlandı</span>
            </div>
            {/* Decor elements */}
             <div className="absolute top-0 w-2 h-2 bg-accent rounded-full -translate-y-1"></div>
          </div>
          <p className="mt-4 text-sm text-neutral-600 dark:text-neutral-400">
              {gardenMetrics.weeklyProgress >= 100 
                ? "Harika! Haftalık hedefini tamamladın. 🎉" 
                : "Harika gidiyorsun! Bahçeni büyütmeye devam et."}
          </p>
        </div>

        {/* Reading List Widget */}
        <div>
          <div className="flex justify-between items-center mb-4">
             <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider">Okuma Listesi</h3>
             <button onClick={() => setActiveTab('garden')} className="p-1 hover:bg-accent/10 rounded text-accent transition-colors"><ArrowRight size={16}/></button>
          </div>
          
          <div className="space-y-4">
            {gardenMetrics.readingList.length > 0 ? (
                gardenMetrics.readingList.map((item) => (
                  <div 
                    key={item.id} 
                    onClick={() => setActiveArticle(item)} // Open Modal
                    className="flex gap-3 items-center group cursor-pointer relative p-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-xl transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                        {item.format === 'video' ? <CloudRain size={18}/> : <Leaf size={18}/>}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-sm text-neutral-800 dark:text-neutral-200 truncate group-hover:text-accent transition-colors">{item.title}</h4>
                      <div className="flex items-center gap-2">
                          <span className="text-[10px] text-neutral-500 uppercase tracking-wider bg-neutral-100 dark:bg-neutral-700 px-1.5 rounded">{item.category || 'Genel'}</span>
                          <span className={`text-[10px] font-bold ${item.status === 'in-progress' ? 'text-blue-500' : 'text-emerald-500'}`}>
                              {item.status === 'in-progress' ? 'Sürüyor' : 'Ekilecek'}
                          </span>
                      </div>
                    </div>
                    
                    <button className="opacity-0 group-hover:opacity-100 p-1.5 text-neutral-400 hover:text-accent transition-all">
                        <ArrowRight size={14}/>
                    </button>
                  </div>
                ))
            ) : (
                <div className="text-center py-6 border-2 border-dashed border-neutral-100 dark:border-neutral-800 rounded-xl">
                    <p className="text-xs text-neutral-400">Listen boş.</p>
                    <button onClick={() => setActiveTab('explore')} className="text-xs font-bold text-accent mt-2">+ İçerik Ekle</button>
                </div>
            )}
          </div>
        </div>

      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 w-full bg-white/90 backdrop-blur-md border-t border-neutral-200 lg:hidden flex justify-around p-4 z-50">
        <button onClick={() => setActiveTab('home')} className={`p-2 rounded-xl transition-colors ${activeTab === 'home' ? 'bg-accent/10 text-accent' : 'text-neutral-400'}`}><Home size={24} /></button>
        <button onClick={() => setActiveTab('explore')} className={`p-2 rounded-xl transition-colors ${activeTab === 'explore' ? 'bg-accent/10 text-accent' : 'text-neutral-400'}`}><Compass size={24} /></button>
        <button className="p-4 -mt-8 bg-accent text-white rounded-full shadow-lg shadow-accent/30"><Brain size={24} /></button>
        <button onClick={() => setActiveTab('garden')} className={`p-2 rounded-xl transition-colors ${activeTab === 'garden' ? 'bg-accent/10 text-accent' : 'text-neutral-400'}`}><BookOpen size={24} /></button>
        <button onClick={() => setActiveTab('community')} className={`p-2 rounded-xl transition-colors ${activeTab === 'community' ? 'bg-accent/10 text-accent' : 'text-neutral-400'}`}><Users size={24} /></button>
        <button onClick={() => setActiveTab('profile')} className={`p-2 rounded-xl transition-colors ${activeTab === 'profile' ? 'bg-accent/10 text-accent' : 'text-neutral-400'}`}><User size={24} /></button>
      </nav>
      
      <SynthesisModal 
        isOpen={showSynthesisModal} 
        onClose={() => setShowSynthesisModal(false)}
        result={dailySynthesisResult}
        isLoading={isDailySynthesizing}
      />
      
      <PromoVideoModal 
        isOpen={isPromoModalOpen} 
        onClose={() => setIsPromoModalOpen(false)} 
      />
    </div>
  );
};
export default Dashboard;

