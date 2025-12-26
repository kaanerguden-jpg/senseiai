import React, { useEffect, useRef } from 'react';
import { X, Play } from 'lucide-react';

const PromoVideoModal = ({ isOpen, onClose }) => {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300"
      onClick={handleBackdropClick}
    >
      <div 
        ref={modalRef}
        className="relative w-full max-w-4xl bg-gray-900/90 border border-indigo-500/50 rounded-2xl shadow-[0_0_50px_rgba(79,70,229,0.3)] overflow-hidden flex flex-col"
      >
        {/* Header with Close Button */}
        <div className="absolute top-4 right-4 z-10">
          <button 
            onClick={onClose}
            className="p-2 rounded-full bg-black/50 hover:bg-white/10 text-white/70 hover:text-white transition-all duration-200 group"
          >
            <X size={24} className="group-hover:scale-110 transition-transform" />
          </button>
        </div>

        {/* Video Container */}
        <div className="relative pt-[56.25%] w-full bg-black">
          <iframe
            className="absolute top-0 left-0 w-full h-full"
            src="https://www.youtube.com/embed/0XzLNEFo_To?autoplay=1&rel=0"
            title="Sensei AI Vizyonu"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>

        {/* Value Proposition Footer */}
        <div className="p-6 bg-gradient-to-r from-gray-900 via-indigo-950/30 to-gray-900 border-t border-indigo-500/20 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="p-1.5 rounded-full bg-indigo-500/20 text-indigo-400">
              <Play size={16} fill="currentColor" />
            </div>
            <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-indigo-400">
              Sensei AI Vizyonu
            </h3>
          </div>
          <p className="text-indigo-200/70 font-medium tracking-wide">
            YBS Vizyonuyla Yapay Zeka ile Ölçeklendirme
          </p>
        </div>
      </div>
    </div>
  );
};

export default PromoVideoModal;
