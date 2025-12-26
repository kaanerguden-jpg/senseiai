import React from 'react';
import { 
  ArrowLeft, Clock, User, Brain, Sparkles, Check, Trash2, ExternalLink 
} from 'lucide-react';

const ArticleDetail = ({ article, onBack, onSynthesize, isInGarden, onUpdateStatus, onDelete, isSynthesizing }) => {
    // Helper to determine next logical status
    const getNextStatus = (current) => {
         if(!current || current === 'to-do') return 'in-progress';
         if(current === 'in-progress') return 'done';
         return null;
    };
    
    // Helper text for button
    const getActionText = (current) => {
        if(!current || current === 'to-do') return 'Büyütmeye Başla (Başlanıyor)';
        if(current === 'in-progress') return 'Hasat Et (Tamamlandı)';
        return 'Tamamlandı';
    };

    return (
    <div className="animate-fade-in space-y-8 relative max-w-5xl mx-auto pb-20">
       <div className="flex justify-between items-center">
        <button onClick={onBack} className="group flex items-center gap-2 text-slate-500 hover:text-accent transition-colors px-4 py-2 rounded-full hover:bg-white/50">
           <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> <span className="font-medium">Geri Dön</span>
        </button>
        
        {isInGarden && (
            <div className="flex gap-2">
                <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-bold text-slate-500 uppercase tracking-wider h-fit self-center">
                    Statü: {article.status === 'done' ? 'Tamamlandı' : article.status === 'in-progress' ? 'Sürüyor' : 'Yapılacak'}
                </span>
                <button 
                  onClick={() => {
                      if(confirm("Bahçeden silmek istediğine emin misin?")) {
                          onDelete(article.id);
                          onBack();
                      }
                  }}
                  className="p-2 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors" title="Bahçeden Sil"
                >
                    <Trash2 size={20}/>
                </button>
            </div>
        )}
       </div>
       
       <div className="glass rounded-[2rem] p-8 md:p-16 relative overflow-hidden">
           {/* Decorative Background Blur */}
           <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

           <div className="relative z-10">
                <div className="flex flex-wrap gap-3 mb-8">
                    <span className="px-4 py-1.5 bg-accent/10 text-accent rounded-full text-xs font-bold uppercase tracking-wider">{article.category || 'Makale'}</span>
                    <span className="px-4 py-1.5 bg-slate-100 text-slate-500 rounded-full text-xs font-bold flex items-center gap-1">
                        <Clock size={12} /> {article.readTime || '5 dk'}
                    </span>
                </div>
                
                <h1 className="text-4xl md:text-6xl font-bold text-text-main mb-8 leading-[1.1] tracking-tight">{article.title}</h1>
                
                <div className="flex items-center gap-4 mb-12 pb-8 border-b border-slate-100 text-slate-500 text-sm font-medium">
                    <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-400">
                        <User size={20} />
                    </div>
                    <div>
                        <div className="text-slate-800">{article.author || 'Sensei AI'}</div>
                        <div className="text-xs opacity-60">{new Date(article.createdAt?.seconds * 1000).toLocaleDateString("tr-TR") || 'Bugün'}</div>
                    </div>
                </div>

                <div className="prose prose-lg prose-slate max-w-none text-slate-600 leading-loose">
                    {/* Simulating full content if only description exists */}
                    <p className="text-2xl font-medium text-slate-800 mb-10 leading-relaxed font-serif">{article.description}</p>
                    <p>Buraya makalenin devamı gelecek. Tasarım sistemi güncellendiğinde burası daha okunaklı bir tipografi ile dolacak.</p>
                </div>
                
                <div className="mt-16 p-10 bg-slate-50 rounded-3xl flex flex-col md:flex-row items-center gap-8 text-center md:text-left border border-slate-100 relative overflow-hidden group hover:border-accent/20 transition-colors">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-white/50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                    <div className={`w-20 h-20 bg-white rounded-2xl shadow-xl shadow-accent/10 flex items-center justify-center text-accent shrink-0 animate-float`}>
                        <Brain size={40}/>
                    </div>
                    
                    {article.analysisResult ? (
                        <div className="flex-1 space-y-4">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800 mb-1">Ana Fikir</h3>
                                <p className="text-slate-600">{article.analysisResult.mainIdea}</p>
                            </div>
                            <div className="bg-white p-4 rounded-xl border border-slate-100">
                                <h3 className="text-sm font-bold text-accent mb-1 uppercase tracking-wider">Temel Öğrenim</h3>
                                <p className="text-slate-600 text-sm">{article.analysisResult.keyLearning}</p>
                            </div>
                            <div className="flex items-start gap-3 bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                                <Check size={20} className="text-emerald-500 shrink-0 mt-0.5" />
                                <div>
                                    <h3 className="text-sm font-bold text-emerald-700 mb-1">Aksiyon Planı</h3>
                                    <p className="text-emerald-600 text-sm">{article.analysisResult.actionPlan}</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">
                                {isInGarden ? 'İçerik Yönetimi' : 'Sensei ile Sentezle'}
                            </h3>
                            <p className="text-slate-500 max-w-md">
                                {isInGarden 
                                    ? 'Bu içeriğin durumunu güncelle veya tekrar analiz et.' 
                                    : 'Bu makaleyi yapay zeka ile analiz et, ana fikirleri çıkar ve bilgi bahçene tohum olarak ekle.'}
                            </p>
                        </div>
                    )}
                    
                    {isInGarden ? (
                         <div className="md:ml-auto flex flex-col gap-2">
                             {getNextStatus(article.status) && (
                                <button 
                                    onClick={() => onUpdateStatus(article, getNextStatus(article.status))}
                                    className="px-10 py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 hover:scale-105 transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2 justify-center"
                                >
                                    <Check size={20} /> {getActionText(article.status)}
                                </button>
                             )}
                             <button 
                                onClick={() => onSynthesize(article)}
                                disabled={isSynthesizing}
                                className="px-10 py-3 bg-white text-accent border border-accent/20 rounded-xl font-bold hover:bg-accent/5 transition-all flex items-center gap-2 justify-center disabled:opacity-50 disabled:cursor-wait"
                             >
                                <Sparkles size={20} className={isSynthesizing ? "animate-spin" : ""} /> 
                                {isSynthesizing ? 'Düşünüyor...' : 'Analiz Et (Tekrar)'}
                             </button>
                             {article.link && (
                                <a 
                                    href={article.link} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="px-10 py-3 bg-white text-slate-500 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 hover:text-slate-700 transition-all flex items-center gap-2 justify-center"
                                >
                                    <ExternalLink size={18} /> Kaynağa Git
                                </a>
                            )}
                         </div>
                    ) : (
                        <div className="md:ml-auto flex flex-col gap-2">
                             <button 
                                onClick={() => onSynthesize(article)}
                                disabled={isSynthesizing}
                                className="px-10 py-4 bg-accent text-white rounded-xl font-bold hover:bg-accent-hover hover:scale-105 transition-all shadow-lg shadow-accent/20 flex items-center gap-2 justify-center disabled:opacity-50 disabled:cursor-wait"
                            >
                                <Sparkles size={20} className={isSynthesizing ? "animate-spin" : ""} /> 
                                {isSynthesizing ? 'Sensei Düşünüyor...' : 'Analiz Et'}
                            </button>
                             {article.link && (
                                <a 
                                    href={article.link} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="px-10 py-3 bg-white text-slate-500 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 hover:text-slate-700 transition-all flex items-center gap-2 justify-center"
                                >
                                    <ExternalLink size={18} /> Kaynağa Git
                                </a>
                            )}
                        </div>
                    )}
                </div>    
            </div>
       </div>
    </div>
  );
};


export default ArticleDetail;
