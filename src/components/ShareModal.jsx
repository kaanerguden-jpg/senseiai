import React, { useState } from 'react';
import { X, Send, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { addPost } from '../services/communityService';

const ShareModal = ({ isOpen, onClose, sharedContent, onPostSuccess }) => {
  const [comment, setComment] = useState('');
  const { currentUser } = useAuth();
  const [isPosting, setIsPosting] = useState(false);

  if (!isOpen) return null;

  const handlePost = () => {
     if (!comment.trim() && !sharedContent) return;
     
     setIsPosting(true);
     
     // Create Post Object
     const newPost = {
         userId: currentUser?.uid || 'guest',
         userName: currentUser?.displayName || 'Kullanıcı',
         userAvatar: currentUser?.photoURL || null,
         contentBody: comment,
         sharedContent: sharedContent || null
     };

     setTimeout(() => {
        addPost(newPost);
        setIsPosting(false);
        setComment('');
        onPostSuccess();
        onClose();
        // Force refresh via custom event or similar if needed, but onPostSuccess usually handles it
     }, 1000); // Simulate network delay
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-24 p-4" onClick={onClose}>
      {/* Darkened Backdrop */}
      <div className="absolute inset-0 bg-[#050505]/60 backdrop-blur-md animate-fade-in"></div>
      
      {/* Modal Card */}
      <div 
        className="relative w-full max-w-xl bg-[#1a1b26] dark:bg-[#0f0f11] rounded-[2rem] shadow-2xl overflow-hidden animate-scale-up border border-white/10 ring-1 ring-white/5"
        onClick={e => e.stopPropagation()}
      >
        {/* Header with User Info */}
        <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
            <div className="flex items-center gap-3">
                 <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
                    <X size={20} />
                </button>
                
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full p-[1.5px] bg-gradient-to-r from-indigo-500 to-purple-600">
                         <div className="w-full h-full rounded-full bg-black overflow-hidden flex items-center justify-center text-xs font-bold text-white">
                             {currentUser?.photoURL ? (
                                <img src={currentUser.photoURL} alt="" className="w-full h-full object-cover"/>
                             ) : (
                                <span>{currentUser?.displayName?.[0] || 'U'}</span>
                             )}
                         </div>
                    </div>
                    <div>
                         <span className="block text-sm font-bold text-white leading-none mb-0.5">Paylaşım yapıyorsun</span>
                         <span className="text-xs text-indigo-400 font-medium">Herkes görebilir</span>
                    </div>
                </div>
            </div>

            <button 
                onClick={handlePost}
                disabled={(!comment.trim() && !sharedContent) || isPosting}
                className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-indigo-500/25 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
            >
                {isPosting ? 'Paylaşılıyor...' : <><Send size={16} /> Paylaş</>}
            </button>
        </div>

        {/* Body */}
        <div className="p-6">
            <div className="flex gap-4">
               {/* Line connecting avatar in mental model */}
                <div className="flex-1 space-y-6">
                     <textarea
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                        placeholder="Neler düşünüyorsun? İlham verici bir şeyler yaz..."
                        className="w-full bg-transparent border-none outline-none text-xl text-white placeholder:text-slate-500 resize-none min-h-[120px] leading-relaxed custom-scrollbar"
                        autoFocus
                     />

                     {/* Shared Content Attach */}
                     {sharedContent && (
                        <div className="rounded-2xl border border-white/10 overflow-hidden bg-white/[0.02] hover:bg-white/[0.04] transition-colors group cursor-pointer relative">
                            <button 
                                onClick={() => {/* Remove logic could go here */}} 
                                className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/80 pointer-events-auto"
                                title="Kaldır"
                            >
                                <X size={14}/>
                            </button>

                            <div className="flex">
                                {sharedContent.image && (
                                    <div className="w-24 h-24 flex-shrink-0 relative">
                                        <img src={sharedContent.image} className="w-full h-full object-cover" alt="" />
                                        <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent"></div>
                                    </div>
                                )}
                                <div className="p-4 flex flex-col justify-center min-w-0">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 mb-1">{sharedContent.format || 'İçerik'}</span>
                                    <h4 className="font-bold text-white line-clamp-1 text-lg">{sharedContent.title}</h4>
                                    <p className="text-sm text-slate-400 line-clamp-1">{sharedContent.description}</p>
                                </div>
                            </div>
                        </div>
                     )}
                </div>
            </div>
        </div>
        
        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-white/5 flex items-center justify-between">
            <div className="flex gap-2">
                <button className="p-2.5 rounded-full hover:bg-white/5 text-indigo-400 transition-colors tooltip" title="Görsel Ekle">
                    <ImageIcon size={20} />
                </button>
                {/* Add more actions here if needed */}
            </div>
            
            <div className="text-xs text-slate-500 font-medium">
                 {comment.length}/280
            </div>
        </div>

      </div>
    </div>
  );
};

export default ShareModal;
