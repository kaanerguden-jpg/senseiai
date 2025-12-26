import React, { useState, useEffect } from 'react';
import { 
    Search, Heart, MessageCircle, Repeat2, Share2, 
    MoreHorizontal, Filter, TrendingUp, Hash, Users, X,
    Play, BookOpen, Music, CheckCircle2, Sparkles, ExternalLink, Plus
} from 'lucide-react';
import { getPosts, addPost, toggleLikePost, getLikedPostIds, repostPost } from '../services/communityService';
import { useAuth } from '../context/AuthContext';
import ShareModal from './ShareModal';
import PostDetailModal from './PostDetailModal';
import PromoVideoModal from './PromoVideoModal';

const CommunityView = () => {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState([]);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null); // For Detail Modal
  const [activeFilter, setActiveFilter] = useState(null); // For Hashtags
  
  const { currentUser } = useAuth();

  useEffect(() => {
     loadData();
     window.addEventListener('storage', loadData);
     return () => window.removeEventListener('storage', loadData);
  }, []);

  // Filter logic whenever posts or activeFilter changes
  useEffect(() => {
      if (!activeFilter) {
          setFilteredPosts(posts);
      } else {
          setFilteredPosts(posts.filter(p => p.contentBody.toLowerCase().includes(activeFilter.toLowerCase())));
      }
  }, [posts, activeFilter]);

  const loadData = () => {
      setPosts(getPosts());
      setLikedPosts(getLikedPostIds());
  };

  const handleLike = (postId) => {
      const updatedPosts = toggleLikePost(postId);
      setPosts(updatedPosts);
      setLikedPosts(getLikedPostIds());
  };

  const handleRepost = (e, post) => {
      e.stopPropagation();
      const updatedPosts = repostPost(post, currentUser);
      setPosts(updatedPosts);
  };

  const handlePostSuccess = () => {
      loadData();
  };
  
  const handlePostUpdate = () => {
      loadData();
      // Update selectedPost if open
      if(selectedPost) {
          const freshPosts = getPosts();
          const freshSelected = freshPosts.find(p => p.id === selectedPost.id);
          setSelectedPost(freshSelected);
      }
  };

  const formatTime = (isoString) => {
      if(!isoString) return '';
      const date = new Date(isoString);
      const now = new Date();
      const diffInSeconds = Math.floor((now - date) / 1000);
      
      if (diffInSeconds < 60) return 'Az önce';
      if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}d önce`;
      if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}s önce`;
      return `${Math.floor(diffInSeconds / 86400)}g önce`;
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 h-full min-h-screen">
       
       {/* CENTER: FEED */}
       <div className="flex-1 max-w-2xl w-full mx-auto">
           
           {/* Header / Input Trigger */}
           <div className="bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-white/20 dark:border-white/5 sticky top-0 z-30 px-6 py-4 flex items-center justify-between mb-6 rounded-b-3xl">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/20">
                        <Users size={20} className="text-white"/>
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Topluluk</h2>
                </div>
                <div className="flex gap-2">
                    {activeFilter && (
                        <button onClick={() => setActiveFilter(null)} className="px-3 py-1 bg-indigo-500/20 text-indigo-400 rounded-full text-xs font-bold hover:bg-indigo-500/30 transition-colors">
                            {activeFilter} <X size={12} className="inline ml-1"/>
                        </button>
                    )}
                    <div className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer">
                        <Filter size={20} className="text-slate-400" />
                    </div>
                </div>
           </div>

           {/* Promotional Video CTA */}
           <div className="mb-6">
                <button 
                    onClick={() => setIsPromoModalOpen(true)}
                    className="w-full p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 border border-indigo-500/30 flex items-center justify-between group hover:border-indigo-500/60 hover:shadow-[0_0_20px_rgba(79,70,229,0.2)] transition-all duration-300"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 group-hover:bg-indigo-500 group-hover:text-white transition-all duration-300 relative overflow-hidden">
                             <div className="absolute inset-0 bg-indigo-400/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
                             <Play size={20} fill="currentColor" className="relative z-10 ml-0.5" />
                        </div>
                        <div className="text-left">
                            <h3 className="font-bold text-lg text-white group-hover:text-indigo-200 transition-colors">Sensei AI'nın Vizyonunu Keşfet</h3>
                            <p className="text-sm text-indigo-300/60 font-medium">YBS Vizyonuyla Yapay Zeka ile Ölçeklendirme</p>
                        </div>
                    </div>
                    <div className="px-4 py-2 rounded-xl bg-white/5 text-white/50 text-sm font-bold group-hover:bg-indigo-500 group-hover:text-white transition-all">
                        İzle
                    </div>
                </button>
           </div>

           {/* Create Post Trigger */}
           <div onClick={() => setIsShareModalOpen(true)} className="group mb-8 cursor-pointer">
                <div className="bg-white/40 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/5 rounded-[2rem] p-4 flex gap-4 items-center shadow-lg hover:shadow-indigo-500/10 hover:border-indigo-500/30 transition-all duration-300">
                     <div className="relative">
                        <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
                            <div className="w-full h-full rounded-full bg-slate-100 dark:bg-black overflow-hidden relative">
                                {currentUser?.photoURL ? (
                                    <img src={currentUser.photoURL} alt="User" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center font-bold text-slate-500 text-lg">
                                        {currentUser?.displayName?.[0]?.toUpperCase() || 'S'}
                                    </div>
                                )}
                            </div>
                        </div>
                     </div>
                     <div className="flex-1 bg-white/50 dark:bg-black/20 rounded-full h-12 flex items-center px-6 text-slate-500 dark:text-slate-400 font-medium group-hover:bg-white/80 dark:group-hover:bg-black/40 transition-colors">
                        Neler keşfettin? Düşüncelerini paylaş...
                     </div>
                     <div className="p-3 rounded-full bg-indigo-500/10 text-indigo-500 group-hover:bg-indigo-500 group-hover:text-white transition-all">
                        <Sparkles size={20} />
                     </div>
                </div>
           </div>

           {/* Post List */}
           <div className="space-y-6 pb-20">
               {filteredPosts.map(post => {
                  const isLiked = likedPosts.includes(post.id);
                  return (
                    <article 
                        key={post.id} 
                        onClick={() => setSelectedPost(post)}
                        className="relative group p-[1px] rounded-[2.5rem] bg-gradient-to-b from-white/20 to-transparent dark:from-white/10 overflow-hidden cursor-pointer"
                    >
                        {/* Neon Glow Border Effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl"></div>
                        
                        <div className="relative bg-white/60 dark:bg-[#121212]/60 backdrop-blur-xl rounded-[2.5rem] p-6 shadow-xl shadow-indigo-900/5 border border-white/40 dark:border-white/5 box-border">
                             
                             {/* Repost Header */}
                             {post.isRepost && (
                                 <div className="flex items-center gap-2 mb-2 text-slate-500 dark:text-slate-400 text-xs font-bold pl-14">
                                     <Repeat2 size={12} />
                                     <span>{post.repostedBy} yeniden paylaştı</span>
                                 </div>
                             )}

                             {/* User Identity Header */}
                             <div className="flex items-start gap-4 mb-4">
                                 {/* Glowing Avatar */}
                                 <div className="relative flex-shrink-0">
                                     <div className="absolute -inset-2 bg-indigo-500/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                     <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 relative z-10 shadow-lg shadow-indigo-500/20">
                                         <div className="w-full h-full rounded-full bg-white dark:bg-black overflow-hidden flex items-center justify-center">
                                            {post.userAvatar ? (
                                                <img src={post.userAvatar} alt={post.userName} className="w-full h-full object-cover"/>
                                            ) : (
                                                <span className="font-bold text-lg bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
                                                    {post.userName?.[0]?.toUpperCase() || 'U'}
                                                </span>
                                            )}
                                         </div>
                                     </div>
                                 </div>

                                 <div className="flex-1 min-w-0 pt-1">
                                     <div className="flex flex-col leading-tight">
                                         <span className="font-black text-lg text-slate-800 dark:text-white tracking-tight hover:text-indigo-500 transition-colors">
                                             {post.userName || 'İsimsiz Kullanıcı'}
                                         </span>
                                         <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                                             <span className="opacity-70">@{post.userId?.split('-')[0] || 'kullanici'}</span>
                                             <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                                             <span className="opacity-70">{formatTime(post.timestamp)}</span>
                                         </div>
                                     </div>
                                 </div>

                                 <button className="p-2 rounded-full text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all opacity-0 group-hover:opacity-100">
                                     <MoreHorizontal size={20} />
                                 </button>
                             </div>

                             {/* Post Content */}
                             <div className="pl-[4.5rem]">
                                 <p className="text-slate-700 dark:text-slate-200 text-lg leading-relaxed mb-5 whitespace-pre-wrap font-medium">
                                     {post.contentBody}
                                 </p>

                                 {/* Shared Content Capsule */}
                                 {post.sharedContent && (
                                     <div className="mb-6 bg-white dark:bg-black/40 rounded-3xl overflow-hidden border border-slate-200 dark:border-white/10 hover:border-indigo-500/30 transition-all group/card cursor-pointer shadow-sm hover:shadow-lg hover:shadow-indigo-500/10 flex h-32">
                                         {post.sharedContent.image && (
                                             <div className="w-32 h-full flex-shrink-0 relative overflow-hidden">
                                                 <img src={post.sharedContent.image} className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-700" alt="" />
                                                 <div className="absolute inset-0 bg-black/20 group-hover/card:bg-transparent transition-colors"></div>
                                                 <div className="absolute bottom-2 left-2 w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30">
                                                     {post.sharedContent.format === 'video' ? <Play size={14} fill="currentColor" /> : <BookOpen size={14}/>}
                                                 </div>
                                             </div>
                                         )}
                                         <div className="flex-1 p-5 flex flex-col justify-center min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded">
                                                    {post.sharedContent.format || 'İçerik'}
                                                </span>
                                            </div>
                                            <h4 className="font-bold text-slate-900 dark:text-white mb-1 truncate text-lg pr-4">{post.sharedContent.title}</h4>
                                            <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">{post.sharedContent.description}</p>
                                         </div>
                                         <div className="w-24 border-l border-slate-100 dark:border-white/5 flex flex-col items-center justify-center gap-1 text-slate-400 hover:text-indigo-500 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                             <span className="font-bold text-sm">İncele</span>
                                             <ExternalLink size={16} />
                                         </div>
                                     </div>
                                 )}

                                 {/* Interaction Bar */}
                                 <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-white/5">
                                     <button className="flex items-center gap-2 group/act text-slate-400 hover:text-sky-500 transition-colors py-2">
                                         <div className="p-2 rounded-full group-hover/act:bg-sky-500/10 transition-colors">
                                             <MessageCircle size={20} />
                                         </div>
                                         <span className="text-sm font-bold">{post.comments?.length || 0}</span>
                                     </button>
                                     <button 
                                        onClick={(e) => handleRepost(e, post)}
                                        className="flex items-center gap-2 group/act text-slate-400 hover:text-emerald-500 transition-colors py-2"
                                     >
                                         <div className="p-2 rounded-full group-hover/act:bg-emerald-500/10 transition-colors">
                                             <Repeat2 size={20} />
                                         </div>
                                         <span className="text-sm font-bold">{post.reposts || 0}</span>
                                     </button>
                                     <button 
                                       onClick={(e) => { e.stopPropagation(); handleLike(post.id); }}
                                       className={`flex items-center gap-2 group/act transition-colors py-2 ${isLiked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'}`}
                                     >
                                         <div className={`p-2 rounded-full transition-all ${isLiked ? 'bg-rose-500/10 scale-110' : 'group-hover/act:bg-rose-500/10'}`}>
                                             <Heart size={20} fill={isLiked ? "currentColor" : "none"} className={isLiked ? "animate-pulse-subtle" : ""} />
                                         </div>
                                         <span className="text-sm font-bold">{post.likes}</span>
                                     </button>
                                     <button className="flex items-center gap-2 group/act text-slate-400 hover:text-indigo-500 transition-colors py-2">
                                         <div className="p-2 rounded-full group-hover/act:bg-indigo-500/10 transition-colors">
                                             <Share2 size={20} />
                                         </div>
                                     </button>
                                 </div>
                             </div>
                        </div>
                    </article>
                  );
               })}
           </div>
       </div>

       {/* RIGHT: TRENDS & SIDEBAR */}
       {/* Parent sticky for the sidebar */}
       <div className="hidden lg:block w-80 space-y-8 pt-6 sticky top-6 self-start h-fit">
           
           {/* Trends Card */}
           <div className="bg-white/50 dark:bg-[#121212]/50 backdrop-blur-xl rounded-[2rem] p-6 border border-white/20 dark:border-white/5 shadow-xl shadow-slate-200/20 dark:shadow-black/20">
               <h3 className="font-black text-xl text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                   <TrendingUp className="text-indigo-500" size={24}/> Trendler
               </h3>
               <div className="space-y-1">
                   {[
                       { tag: 'YapayZeka', posts: '12.5B', context: 'Teknoloji' },
                       { tag: 'KişiselGelişim', posts: '8.2B', context: 'Yaşam' },
                       { tag: 'Felsefe', posts: '5.1B', context: 'Düşünce' },
                       { tag: 'Meditasyon', posts: '3.4B', context: 'Sağlık' },
                   ].map((trend, i) => (
                       <div 
                         key={i} 
                         onClick={() => setActiveFilter(`#${trend.tag}`)}
                         className="px-4 py-3 hover:bg-white/50 dark:hover:bg-white/5 rounded-2xl cursor-pointer transition-colors group"
                       >
                           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex justify-between mb-0.5">
                               <span>{trend.context}</span>
                               <MoreHorizontal size={14} className="opacity-0 group-hover:opacity-100 transition-opacity"/>
                           </p>
                           <p className="font-bold text-slate-800 dark:text-white text-base">#{trend.tag}</p>
                           <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{trend.posts} post</p>
                       </div>
                   ))}
               </div>
               <button className="w-full mt-4 py-3 text-indigo-600 dark:text-indigo-400 text-sm font-bold hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-xl transition-colors">
                   Daha fazla göster
               </button>
           </div>

           {/* Who to follow */}
            <div className="bg-white/50 dark:bg-[#121212]/50 backdrop-blur-xl rounded-[2rem] p-6 border border-white/20 dark:border-white/5 shadow-xl shadow-slate-200/20 dark:shadow-black/20">
               <h3 className="font-black text-xl text-slate-800 dark:text-white mb-6">Kimi Takip Etmeli</h3>
                <div className="space-y-4">
                    {[
                        { name: 'Dr. Zeynep Yılmaz', handle: '@zeynephoca', avatar: null },
                        { name: 'Mehmet Demir', handle: '@mdemir_dev', avatar: null },
                        { name: 'Ayşe Kaya', handle: '@ayse_design', avatar: null }
                    ].map((user, i) => (
                        <div key={i} className="flex items-center justify-between gap-3 group">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center font-bold text-slate-600 dark:text-white shadow-inner">
                                    {user.name[0]}
                                </div>
                                <div className="min-w-0">
                                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate group-hover:text-indigo-500 transition-colors cursor-pointer">{user.name}</p>
                                    <p className="text-xs text-slate-500 font-medium truncate">{user.handle}</p>
                                </div>
                            </div>
                            <button className="w-8 h-8 flex items-center justify-center bg-black dark:bg-white text-white dark:text-black rounded-full hover:scale-110 transition-transform shadow-lg">
                                <Plus size={16} strokeWidth={3} />
                            </button>
                        </div>
                    ))}
                </div>
           </div>

       </div>

       <ShareModal 
         isOpen={isShareModalOpen} 
         onClose={() => setIsShareModalOpen(false)} 
         onPostSuccess={handlePostSuccess}
       />
       
       <PostDetailModal
         isOpen={!!selectedPost}
         onClose={() => setSelectedPost(null)}
         post={selectedPost}
         onPostUpdate={handlePostUpdate}
       />

       <PromoVideoModal 
            isOpen={isPromoModalOpen}
            onClose={() => setIsPromoModalOpen(false)}
       />
    </div>
  );
};

export default CommunityView;
