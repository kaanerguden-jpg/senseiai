import React, { useEffect } from 'react';
import { Brain, Check, X, Sparkles, Target, Compass } from 'lucide-react';

const SynthesisModal = ({ isOpen, onClose, result, isLoading, onSave }) => {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md animate-fade-in"></div>
      
      <div 
        className="relative w-full max-w-3xl bg-[#0F0F0F] rounded-[2.5rem] shadow-2xl overflow-hidden animate-scale-up border border-white/10 flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
            {/* Header Background */}
            <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-b from-indigo-900/20 to-transparent pointer-events-none"></div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>

            {/* Scrollable Content */}
            <div className="overflow-y-auto custom-scrollbar p-8 md:p-10 relative z-10">
                <div className="flex justify-between items-start mb-10">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white">
                            {isLoading ? <Sparkles size={32} className="animate-spin"/> : <Brain size={32} strokeWidth={1.5}/>}
                        </div>
                        <div>
                            <h3 className="text-3xl font-bold text-white tracking-tight mb-1">Günlük Sentez</h3>
                            <p className="text-slate-400 font-medium">Sensei'nin bugünkü bahçe analizi</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 md:p-3 hover:bg-white/5 rounded-full text-slate-400 hover:text-white transition-colors">
                        <X size={28} strokeWidth={1.5}/>
                    </button>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-8">
                        <div className="relative">
                            <div className="w-24 h-24 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Sparkles size={28} className="text-indigo-400 animate-pulse"/>
                            </div>
                        </div>
                        <div className="text-center space-y-2">
                           <p className="text-xl text-white font-semibold animate-pulse">Sensei bahçeni geziyor...</p>
                           <p className="text-slate-500">Nöronlar bağlantı kuruyor.</p>
                        </div>
                    </div>
                ) : result ? (
                    <div className="space-y-8 animate-fade-in-up">
                        {/* Overview Section */}
                        <div className="relative group">
                             <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
                             <div className="relative bg-[#1A1A1A] rounded-[1.4rem] p-8 border border-white/5">
                                <h4 className="font-bold text-indigo-400 flex items-center gap-3 mb-4 text-sm uppercase tracking-widest">
                                    <Sparkles size={16}/> Genel Bakış
                                </h4>
                                <p className="text-slate-200 leading-relaxed text-lg font-light">
                                {result.overview}
                                </p>
                             </div>
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Dominant Theme */}
                            <div className="p-8 bg-[#151515] rounded-[1.8rem] border border-white/5 hover:border-indigo-500/30 transition-colors group relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-500">
                                    <Target size={64} className="text-indigo-500"/>
                                </div>
                                <h4 className="font-bold text-slate-400 mb-4 text-xs uppercase tracking-widest">
                                    Odak Noktası
                                </h4>
                                <p className="text-white font-bold text-2xl md:text-3xl leading-tight">{result.dominantTheme}</p>
                            </div>

                            {/* Personal Advice */}
                            <div className="p-8 bg-[#151515] rounded-[1.8rem] border border-white/5 hover:border-emerald-500/30 transition-colors group relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-500">
                                    <Compass size={64} className="text-emerald-500"/>
                                </div>
                                <h4 className="font-bold text-slate-400 mb-4 text-xs uppercase tracking-widest">
                                    Günün Tavsiyesi
                                </h4>
                                <p className="text-slate-200 text-lg leading-relaxed font-light">"{result.personalAdvice}"</p>
                            </div>
                        </div>

                        {/* Zen Quote */}
                        <div className="py-8 text-center relative max-w-2xl mx-auto">
                            <Sparkles className="absolute top-0 left-0 text-amber-500/40 animate-pulse" size={24} />
                            <Sparkles className="absolute bottom-4 right-10 text-amber-500/40 animate-pulse delay-700" size={16} />
                            <p className="text-2xl md:text-3xl font-serif text-slate-300 italic leading-normal">
                                "{result.zenQuote}"
                            </p>
                            <div className="flex justify-center mt-6 gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span>
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-600"></span>
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span>
                            </div>
                        </div>
                    </div>
                ) : null}
            </div>

            {!isLoading && result && (
                <div className="p-6 md:p-8 border-t border-white/5 bg-[#131313] flex justify-end gap-4">
                    <button onClick={onClose} className="w-full md:w-auto px-10 py-4 bg-white text-black rounded-2xl font-bold hover:bg-slate-200 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2">
                       <Check size={20} strokeWidth={2.5}/> Okudum, Teşekkürler
                    </button>
                </div>
            )}
      </div>
    </div>
  );
};

export default SynthesisModal;

