import React, { useState, useEffect } from 'react';
import { X, ExternalLink, Sparkles, Plus, Brain, Loader2, Check } from 'lucide-react';
import { analyzeContent } from '../services/geminiService';
import ShareModal from './ShareModal';

const ContentPreviewModal = ({ content, onClose, onSave, sourceType }) => {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  if (!content) return null;

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      // Call Gemini Service
      const result = await analyzeContent(
        content.title, 
        content.description || 'İçerik açıklaması bulunamadı.', 
        sourceType === 'book' ? 'Kitap' : sourceType === 'article' ? 'Makale' : 'Müzik'
      );
      setAnalysisResult(result);
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = () => {
    // Pass content + analysis result (if exists) back to parent
    const contentToSave = {
      ...content,
      analysisResult: analysisResult // Embed analysis if available
    };
    onSave(contentToSave, sourceType);
    setIsSaved(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
      ></div>

      {/* Modal Card */}
      <div 
        className="relative w-full max-w-4xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh] animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white/70 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        {/* Left Side - Visual & Quick Info */}
        <div className="w-full md:w-2/5 p-8 relative flex flex-col items-center justify-center bg-black/20">
             <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl shadow-black/50 mb-6 group">
                <img 
                  src={content.image || '/assets/book-placeholder.png'} 
                  alt={content.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-60"></div>
                <div className="absolute bottom-4 left-4 right-4">
                   <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-lg text-xs font-bold text-white mb-2 uppercase tracking-wide border border-white/10">
                      {sourceType === 'book' ? 'Kitap' : sourceType === 'article' ? 'Makale' : 'Müzik'}
                   </span>
                </div>
             </div>

             <div className="w-full space-y-3">
                 <a 
                   href={content.link} 
                   target="_blank" 
                   rel="noopener noreferrer"
                   className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold flex items-center justify-center gap-2 transition-all"
                 >
                   <ExternalLink size={18} /> Kaynağa Git
                 </a>
                 <button 
                   onClick={() => setShowShareModal(true)}
                   className="w-full py-3 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-200 font-bold flex items-center justify-center gap-2 transition-all"
                 >
                   <Sparkles size={18} /> Toplulukta Paylaş
                 </button>
             </div>
        </div>

        {/* Right Side - Content & Analysis */}
        <div className="w-full md:w-3/5 p-8 md:p-12 overflow-y-auto custom-scrollbar bg-white/5 backdrop-blur-3xl">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 leading-tight">
              {content.title}
            </h2>
            <p className="text-indigo-200/80 text-lg mb-8 leading-relaxed font-medium">
              {content.description}
            </p>

            {/* Sensei Note Section */}
            {(analyzing || analysisResult) && (
              <div className="mb-8 animate-fade-in-up">
                 <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 relative overflow-hidden">
                    <div className="flex items-center gap-3 mb-4">
                       <div className="p-2 bg-indigo-500 rounded-lg shadow-lg shadow-indigo-500/30">
                          <Sparkles size={20} className="text-white" />
                       </div>
                       <h3 className="text-xl font-bold text-white">Sensei Notu</h3>
                    </div>

                    {analyzing ? (
                       <div className="flex flex-col items-center justify-center py-8 text-indigo-200/70">
                          <Loader2 size={32} className="animate-spin mb-3 text-indigo-400" />
                          <p className="animate-pulse">Sensei içeriği derinlemesine inceliyor...</p>
                       </div>
                    ) : (
                       <div className="space-y-4 text-indigo-100/90 text-sm leading-relaxed">
                          {analysisResult.mainIdea && (
                            <div>
                              <strong className="text-indigo-300 block mb-1 uppercase text-xs tracking-wider">Ana Fikir</strong>
                              {analysisResult.mainIdea}
                            </div>
                          )}
                          {analysisResult.keyLearning && (
                            <div>
                              <strong className="text-indigo-300 block mb-1 uppercase text-xs tracking-wider">Temel Öğreti</strong>
                              {analysisResult.keyLearning}
                            </div>
                          )}
                          {analysisResult.actionPlan && (
                            <div className="p-3 bg-indigo-500/20 rounded-xl border border-indigo-500/30">
                              <strong className="text-indigo-300 block mb-1 uppercase text-xs tracking-wider">Aksiyon Planı</strong>
                              {analysisResult.actionPlan}
                            </div>
                          )}
                       </div>
                    )}
                 </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 mt-auto">
               {!analysisResult && (
                 <button 
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="flex-1 py-4 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all hover:-translate-y-1"
                 >
                   <Brain size={20} /> 
                   {analyzing ? 'Analiz Ediliyor...' : 'Analiz Et'}
                 </button>
               )}
               
               <button 
                onClick={handleSave}
                disabled={isSaved}
                className={`flex-1 py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all hover:-translate-y-1 ${isSaved ? 'bg-emerald-600 text-white cursor-default' : 'bg-slate-700 hover:bg-slate-600 text-white'}`}
               >
                 {isSaved ? <Check size={20} /> : <Plus size={20} />}
                 {isSaved ? 'Bahçene Eklendi' : 'Bilgi Bahçeme Ekle'}
               </button>
            </div>

        </div>
      </div>
      {/* Share Modal */}
      {showShareModal && (
        <ShareModal 
          isOpen={showShareModal} 
          onClose={() => setShowShareModal(false)} 
          sharedContent={content}
          onPostSuccess={() => {}}
        />
      )}
    </div>
  );
};

export default ContentPreviewModal;
