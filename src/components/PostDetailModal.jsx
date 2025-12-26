import React, { useState } from 'react';
import { X, Heart, MessageCircle, Repeat2, Share2, Send, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { addComment, toggleLikePost, getLikedPostIds } from '../services/communityService';

const PostDetailModal = ({ isOpen, onClose, post, onPostUpdate }) => {
  const [comment, setComment] = useState('');
  const { currentUser } = useAuth();
  const [isLiked, setIsLiked] = useState(getLikedPostIds().includes(post?.id));
  const [localLikes, setLocalLikes] = useState(post?.likes || 0);

  if (!isOpen || !post) return null;

  const handleLike = (e) => {
     e.stopPropagation();
     toggleLikePost(post.id);
     setIsLiked(!isLiked);
     setLocalLikes(prev => isLiked ? prev - 1 : prev + 1);
     onPostUpdate(); // Refresh parent
  };

  const handleSendComment = () => {
      if (!comment.trim()) return;
      addComment(post.id, comment, currentUser);
      setComment('');
      onPostUpdate(); // Refresh parent to show new comment
  };

  const formatTime = (isoString) => {
      if(!isoString) return '';
      const date = new Date(isoString);
      return date.toLocaleDateString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
        {/* Backdrop */}
        <div className="absolute inset-0 bg-[#050505]/80 backdrop-blur-md"></div>

        {/* Modal Content */}
        <div 
           className="relative w-full max-w-2xl bg-[#0f0f12] rounded-[2rem] shadow-2xl overflow-hidden border border-white/10 flex flex-col max-h-[90vh]"
           onClick={e => e.stopPropagation()}
        >
             {/* Header */}
             <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-white/[0.02]">
                 <div className="flex items-center gap-3">
                     <span className="font-bold text-white text-lg">Gönderi</span>
                 </div>
                 <button onClick={onClose} className="p-2 -mr-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
                     <X size={20} />
                 </button>
             </div>

             {/* Scrollable Content */}
             <div className="flex-1 overflow-y-auto custom-scrollbar">
                 <div className="p-6">
                     
                     {/* Author Info */}
                     <div className="flex items-center gap-4 mb-6">
                         <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-br from-indigo-500 to-purple-500">
                             <div className="w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden">
                                {post.userAvatar ? (
                                    <img src={post.userAvatar} className="w-full h-full object-cover" alt=""/>
                                ) : (
                                    <span className="text-white font-bold text-lg">{post.userName?.[0] || 'U'}</span>
                                )}
                             </div>
                         </div>
                         <div>
                             <h3 className="font-bold text-white text-xl">{post.userName}</h3>
                             <p className="text-slate-500">@{post.userId?.split('-')[0] || 'kullanici'}</p>
                         </div>
                     </div>

                     {/* Post Body */}
                     <p className="text-xl text-slate-200 leading-relaxed mb-6 whitespace-pre-wrap">
                         {post.contentBody}
                     </p>

                     {/* Shared Content (Expanded) */}
                     {post.sharedContent && (
                         <div className="mb-6 rounded-3xl overflow-hidden border border-white/10 bg-black/40">
                             {post.sharedContent.image && (
                                 <img src={post.sharedContent.image} className="w-full max-h-96 object-cover" alt=""/>
                             )}
                             <div className="p-5">
                                 <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-2 block">{post.sharedContent.format}</span>
                                 <h4 className="text-2xl font-bold text-white mb-2">{post.sharedContent.title}</h4>
                                 <p className="text-slate-400">{post.sharedContent.description}</p>
                             </div>
                         </div>
                     )}

                     {/* Metadata */}
                     <div className="flex items-center gap-4 text-slate-500 text-sm py-4 border-b border-white/10 mb-4">
                         <span>{formatTime(post.timestamp)}</span>
                         <span>·</span>
                         <span className="text-white font-bold">{localLikes} Beğeni</span>
                         <span>·</span>
                         <span className="text-white font-bold">{post.reposts || 0} Repost</span>
                     </div>

                     {/* Interactions */}
                     <div className="flex items-center justify-between text-slate-400 py-2 border-b border-white/10 mb-6">
                         <button className="p-3 rounded-full hover:bg-sky-500/10 hover:text-sky-500 transition-colors">
                             <MessageCircle size={24} />
                         </button>
                         <button className="p-3 rounded-full hover:bg-emerald-500/10 hover:text-emerald-500 transition-colors">
                             <Repeat2 size={24} />
                         </button>
                         <button onClick={handleLike} className={`p-3 rounded-full transition-colors ${isLiked ? 'text-rose-500 bg-rose-500/10' : 'hover:bg-rose-500/10 hover:text-rose-500'}`}>
                             <Heart size={24} fill={isLiked ? "currentColor" : "none"} />
                         </button>
                         <button className="p-3 rounded-full hover:bg-indigo-500/10 hover:text-indigo-500 transition-colors">
                             <Share2 size={24} />
                         </button>
                     </div>

                     {/* Comments Section */}
                     <div className="space-y-6">
                         {post.comments && post.comments.map((comment, idx) => (
                             <div key={idx} className="flex gap-3">
                                 <div className="w-10 h-10 rounded-full bg-slate-800 flex-shrink-0 flex items-center justify-center text-slate-400 font-bold">
                                     {comment.userAvatar ? <img src={comment.userAvatar} className="w-full h-full rounded-full"/> : comment.user[0]}
                                 </div>
                                 <div className="flex-1">
                                     <div className="bg-white/5 rounded-2xl p-4 rounded-tl-none">
                                         <div className="flex justify-between items-baseline mb-1">
                                             <span className="font-bold text-white">{comment.user}</span>
                                             <span className="text-xs text-slate-500">{formatTime(comment.timestamp)}</span>
                                         </div>
                                         <p className="text-slate-300">{comment.text}</p>
                                     </div>
                                 </div>
                             </div>
                         ))}
                     </div>

                 </div>
             </div>

             {/* Footer Input */}
             <div className="p-4 border-t border-white/10 bg-[#0f0f12]">
                 <div className="flex gap-4 items-center">
                     <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 font-bold">
                         {currentUser?.displayName?.[0] || 'S'}
                     </div>
                     <div className="flex-1 relative">
                         <input 
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Yanıtını gönder..."
                            className="w-full bg-white/5 border border-white/10 rounded-full px-6 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                            onKeyDown={(e) => e.key === 'Enter' && handleSendComment()}
                         />
                         <button 
                            onClick={handleSendComment}
                            disabled={!comment.trim()}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
                         >
                             <Send size={16} />
                         </button>
                     </div>
                 </div>
             </div>
        </div>
    </div>
  );
};

export default PostDetailModal;
