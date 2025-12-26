import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

const VideoModal = ({ videoUrl, isOpen, onClose, title, contentId, category }) => {
  const [startTime, setStartTime] = useState(null);
  const { currentUser } = useAuth();

  // Track when modal opens
  useEffect(() => {
    if (isOpen && videoUrl) {
      setStartTime(Date.now());
    }
  }, [isOpen, videoUrl]);

  // Log interaction when modal closes
  useEffect(() => {
    return () => {
      // Cleanup function runs when component unmounts or before next effect
      if (startTime && currentUser) {
        const duration = Math.round((Date.now() - startTime) / 1000); // seconds
        
        // Log to Firestore asynchronously (fire and forget)
        addDoc(collection(db, "interaction_logs"), {
          userId: currentUser.uid,
          contentId: contentId || 'unknown',
          category: category || 'uncategorized',
          format: 'video',
          duration: duration,
          completed: false, // We can't determine video completion without player events
          timestamp: serverTimestamp()
        }).catch(err => console.error("Failed to log interaction:", err));
      }
    };
  }, [startTime, currentUser, contentId, category]);

  if (!isOpen || !videoUrl) return null;

  // Extract video ID from YouTube URL
  const getYouTubeEmbedUrl = (url) => {
    const videoId = url.includes('watch?v=') 
      ? url.split('watch?v=')[1].split('&')[0]
      : url.split('/').pop();
    return `https://www.youtube.com/embed/${videoId}`;
  };

  const handleClose = () => {
    // User explicitly closed the modal
    if (startTime && currentUser) {
      const duration = Math.round((Date.now() - startTime) / 1000);
      
      addDoc(collection(db, "interaction_logs"), {
        userId: currentUser.uid,
        contentId: contentId || 'unknown',
        category: category || 'uncategorized',
        format: 'video',
        duration: duration,
        completed: false, // Explicit close = not completed
        timestamp: serverTimestamp()
      }).catch(err => console.error("Failed to log interaction:", err));
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in" onClick={onClose}>
      
      <div 
        className="relative w-full max-w-5xl bg-black rounded-3xl overflow-hidden shadow-2xl animate-scale-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white line-clamp-1">{title || 'Video'}</h2>
          <button 
            onClick={handleClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/60 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>

        {/* Video Player */}
        <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
          <iframe
            className="absolute inset-0 w-full h-full"
            src={getYouTubeEmbedUrl(videoUrl)}
            title={title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};

export default VideoModal;
