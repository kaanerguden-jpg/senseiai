import React, { useState } from 'react';
import { ExternalLink, Plus, BookOpen, Search, Mic, Sparkles, Leaf, Wind, Play } from 'lucide-react';
import ContentPreviewModal from './ContentPreviewModal';

const RecommendationsView = ({ 
  autoBooks = [], 
  autoArticles = [], 
  autoMusic = [], 
  autoYoutube = [],
  autoYtMusic = [],
  onSave, 
  addingItems = {},
  onPreview 
}) => {
  const [activeMedia, setActiveMedia] = useState(null);

  const hasContent = autoBooks.length > 0 || autoArticles.length > 0 || autoMusic.length > 0 || autoYoutube.length > 0;

  if (!hasContent) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-fade-in">
         <div className="w-24 h-24 bg-accent/10 rounded-full flex items-center justify-center mb-6">
            <Sparkles size={48} className="text-accent"/>
         </div>
         <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Henüz Öneri Yok</h2>
         <p className="text-slate-500 dark:text-slate-400 max-w-md">Senin için en iyi içerikleri bulabilmemiz için profilinden ilgi alanlarını seçmeyi unutma.</p>
      </div>
    );
  }

  const handleCardClick = (content, type) => {
    if (type === 'video' || type === 'yt-music' || type === 'music') {
        setActiveMedia({ ...content, type });
    } else if (onPreview) {
      onPreview(content, type);
    }
  };

  const getEmbedUrl = (url, type) => {
      if (!url) return '';
      if (type === 'video' || url.includes('youtube.com') || url.includes('youtu.be')) {
          const videoId = url.split('v=')[1]?.split('&')[0] || url.split('/').pop();
          return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
      }
      return url;
  };

  const MediaModal = ({ content, onClose }) => {
      if (!content) return null;
      const isVideo = content.format === 'video' || content.type === 'video';
      const embedUrl = getEmbedUrl(content.link || content.videoUrl, content.type);

      return (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" onClick={onClose}>
              <div className="absolute inset-0 bg-black/80 backdrop-blur-[20px] animate-fade-in"></div>
              
              <div 
                className="relative w-full max-w-5xl bg-[#0f0f12] border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl flex flex-col md:flex-row animate-scale-in max-h-[90vh]"
                onClick={e => e.stopPropagation()}
              >
                   <button onClick={onClose} className="absolute top-4 right-4 z-50 w-10 h-10 bg-black/50 hover:bg-white/10 rounded-full flex items-center justify-center text-white transition-colors">
                       <Plus size={24} className="rotate-45" />
                   </button>

                   {isVideo ? (
                       <div className="w-full flex-1 flex flex-col">
                           <div className="w-full aspect-video bg-black">
                               <iframe 
                                 src={embedUrl} 
                                 title={content.title}
                                 className="w-full h-full" 
                                 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                 allowFullScreen
                               ></iframe>
                           </div>
                           <div className="p-8 bg-gradient-to-br from-slate-900 to-black">
                               <h2 className="text-2xl font-bold text-white mb-2">{content.title}</h2>
                               <p className="text-slate-400 mb-6">{content.description}</p>
                               <button 
                                 onClick={() => window.open(content.link, '_blank')}
                                 className="py-3 px-6 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl flex items-center gap-2 transition-colors inline-flex"
                               >
                                   <Play size={18} fill="currentColor"/> YouTube'da İzle
                               </button>
                           </div>
                       </div>
                   ) : (
                       <div className="w-full flex flex-col md:flex-row h-full min-h-[500px]">
                           {/* Album Art Side */}
                           <div className="w-full md:w-1/2 relative bg-indigo-950/30 flex items-center justify-center p-10">
                                <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 to-black/60 z-0"></div>
                                <div className="relative z-10 w-64 h-64 rounded-full border-4 border-white/10 shadow-[0_0_50px_rgba(168,85,247,0.4)] animate-spin-slow">
                                    <img src={content.image} alt={content.title} className="w-full h-full object-cover rounded-full" />
                                    <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/10 to-transparent"></div>
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-[#0f0f12] rounded-full border border-white/20 flex items-center justify-center">
                                         <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
                                    </div>
                                </div>
                           </div>

                           {/* Info Side */}
                           <div className="w-full md:w-1/2 p-10 bg-[#0f0f12] flex flex-col justify-center">
                                <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-200 to-fuchsia-400 mb-4">{content.title}</h2>
                                <p className="text-slate-400 text-lg mb-8 leading-relaxed max-w-sm">{content.description}</p>
                                
                                <div className="flex flex-col gap-4">
                                     <button 
                                        onClick={() => window.open(content.link, '_blank')}
                                        className="py-4 px-8 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl flex items-center justify-center gap-3 transition-all hover:scale-105 shadow-lg shadow-purple-900/20"
                                      >
                                          <Play size={20} fill="currentColor"/> Dinlemeye Başla
                                      </button>
                                      <button 
                                        onClick={() => {
                                            onSave(content, 'music');
                                            onClose();
                                        }}
                                        className="py-4 px-8 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-2xl flex items-center justify-center gap-3 transition-all"
                                      >
                                          <Plus size={20} /> Kitaplığıma Ekle
                                      </button>
                                </div>
                           </div>
                       </div>
                   )}
              </div>
          </div>
      );
  };
   
  const SectionHeader = ({ title, icon: Icon, colorClass, gradientClass }) => (
      <div className="flex items-center gap-3 mb-8 pl-2 group">
        <div className={`p-3 rounded-2xl backdrop-blur-md border border-white/10 shadow-lg transition-transform duration-500 group-hover:scale-110 ${gradientClass}`}>
            <Icon size={24} className="text-white drop-shadow-md" />
        </div>
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">{title}</h2>
        <div className="h-px flex-1 bg-gradient-to-r from-white/20 to-transparent ml-4"></div>
      </div>
  );

  const AnimatedSeedCard = ({ item, index, type, onClick, icon: Icon }) => (
      <div 
        onClick={onClick}
        style={{ animationDelay: `${index * 100}ms` }}
        className="group relative min-h-[340px] bg-emerald-900/10 backdrop-blur-md border border-emerald-500/10 rounded-2xl rounded-tr-[5rem] p-6 cursor-pointer transition-all duration-500 ease-out hover:scale-[1.02] hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(100,255,100,0.15)] flex flex-col animate-fade-in-up overflow-hidden"
      >
        {/* Shine/Pollen Effect */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-white/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-0"></div>
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-emerald-400/10 rounded-full blur-3xl group-hover:bg-emerald-400/20 transition-all duration-700 animate-pulse-slow"></div>

        {/* Image / Thumbnail Area */}
        <div className="relative z-10 w-full h-44 mb-5 rounded-xl overflow-hidden shadow-lg border border-white/5 group-hover:shadow-emerald-500/20 transition-all duration-500">
             {item.image ? (
                <img
                    src={item.image}
                    alt={item.title}
                    onError={e => { e.target.onerror = null; e.target.src = '/assets/book-placeholder.png'; }} // Fallback
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out"
                />
             ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                    <Icon size={48} className="text-white/20" />
                </div>
             )}
        </div>

        {/* Content Info */}
        <div className="relative z-10 flex-1 flex flex-col min-h-0">
             <h4 className="text-lg font-bold text-slate-100 leading-tight mb-2 line-clamp-2 group-hover:text-emerald-200 transition-colors duration-300">
                 {item.title}
             </h4>
             <p className="text-emerald-100/50 text-xs line-clamp-2 font-medium leading-relaxed group-hover:text-emerald-100/70 transition-colors mb-4">
                 {item.description}
             </p>
             
             {/* Bottom Action Area */}
            <div className="mt-auto flex items-center justify-between pb-2 relative z-20">
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500/60 group-hover:text-emerald-400 transition-colors">
                    {type === 'book' ? 'KİTAP' : type === 'article' ? 'MAKALE' : 'PODCAST'}
                </span>
                <div className="flex items-center gap-2 group/btn">
                     <span className="text-xs font-bold text-white/0 group-hover:text-emerald-300 transition-all duration-300 -translate-x-2 group-hover:translate-x-0">İncele</span>
                     <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300 shadow-lg">
                        <Plus size={16} />
                     </div>
                </div>
            </div>
        </div>

        {/* Organic Vine Progress Bar (Decoration) */}
        <div className="absolute bottom-0 left-0 right-0 h-1 z-20 overflow-hidden">
             <div className="w-full h-full bg-gradient-to-r from-emerald-900/0 via-emerald-500/50 to-emerald-900/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-[1500ms] ease-in-out"></div>
        </div>
        {/* Static Vine Base */}
         <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-emerald-500/20 z-10"></div>
      </div>
  );

  return (
    <div className="relative min-h-screen overflow-hidden rounded-[3rem] animate-fade-in">
       {activeMedia && <MediaModal content={activeMedia} onClose={() => setActiveMedia(null)} />}

       {/* 1. Background: Northern Lights (Aurora) */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-[#0d1424] to-[#020617] z-0">
         <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 mix-blend-overlay"></div>
      </div>
      
      {/* Aurora Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-purple-600/10 rounded-full blur-[150px] animate-pulse-slow z-0 pointer-events-none mix-blend-screen"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[120px] animate-pulse-slower z-0 pointer-events-none mix-blend-screen"></div>
      <div className="absolute top-[30%] right-[20%] w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[100px] animate-float z-0 pointer-events-none mix-blend-screen"></div>


      <div className="relative z-10 w-full max-w-[96%] mx-auto px-0 py-10 pb-20 space-y-16">
          <header className="mb-0">
             <div className="flex items-center gap-3 mb-3">
                <Sparkles className="text-emerald-400 animate-pulse" size={32} />
                <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-teal-200 to-indigo-200 tracking-tight">
                    Senin İçin
                </h1>
             </div>
             <p className="text-emerald-100/40 text-lg font-light max-w-2xl leading-relaxed">
                İlgi alanlarına özel, yapay zeka tarafından özenle seçilmiş bilgi tohumları.
             </p>
          </header>

          <div className="space-y-16">
            
            {/* YouTube Section (Priority 1) */}
            {autoYoutube && autoYoutube.length > 0 && (
              <section className="animate-fade-in-down" style={{ animationDelay: '0ms' }}>
                 <SectionHeader 
                    title="YouTube İçerikleri" 
                    icon={Play} 
                    colorClass="text-red-400" 
                    gradientClass="bg-gradient-to-br from-red-500/20 to-rose-500/10 shadow-red-500/10"
                 />
                 <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-8">
                    {autoYoutube.map((video, index) => (
                       <div 
                         key={video.id || index} 
                         style={{ animationDelay: `${index * 100}ms` }}
                         className="group relative min-h-[340px] bg-red-900/10 backdrop-blur-md border border-red-500/20 rounded-2xl p-6 cursor-pointer transition-all duration-500 ease-out hover:scale-[1.02] hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(239,68,68,0.25)] flex flex-col animate-slide-in-down overflow-hidden"
                         onClick={() => handleCardClick(video, 'video')}
                       >
                            {/* Leaf Silhouette Background */}
                            <div className="absolute -bottom-10 -right-10 text-red-900/20 z-0 transform rotate-12 scale-150 pointer-events-none">
                                <Leaf size={200} />
                            </div>

                            {/* Red Neon Aura */}
                            <div className="absolute -inset-1 bg-gradient-to-tr from-red-500/0 via-red-500/10 to-red-500/0 opacity-0 group-hover:opacity-100 group-hover:animate-pulse-slow transition-opacity duration-700 blur-xl"></div>
                            
                            {/* Thumbnail */}
                            <div className="relative z-10 w-full h-44 mb-5 rounded-xl overflow-hidden shadow-lg border border-white/5 group-hover:border-red-500/40 transition-all">
                                <img src={video.thumbnail || video.image} alt={video.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"/>
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/20 transition-all">
                                     <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform shadow-xl">
                                         <Play size={32} className="text-white fill-white translate-x-1" />
                                     </div>
                                </div>
                            </div>

                             {/* Info */}
                             <div className="relative z-10 flex-1 flex flex-col">
                                <h4 className="text-lg font-bold text-slate-100 leading-tight mb-2 line-clamp-2 group-hover:text-red-200 transition-colors">
                                    {video.title}
                                </h4>
                                <p className="text-red-100/60 text-xs font-medium mb-4">{video.channelName || 'YouTube'}</p>
                                
                                <button 
                                  onClick={(e) => { e.stopPropagation(); window.open(video.link, '_blank'); }}
                                  className="mt-auto relative w-full py-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-red-300 text-xs font-bold flex items-center justify-center gap-2 transition-all group/btn z-20"
                                >
                                    <span>Hemen İzle</span>
                                    <ExternalLink size={14} className="group-hover/btn:translate-x-1 transition-transform"/>
                                </button>
                             </div>
                       </div>
                    ))}
                 </div>
              </section>
            )}

            {/* YouTube Music Section (Priority 2) */}
            {autoYtMusic && autoYtMusic.length > 0 && (
              <section className="animate-fade-in-down" style={{ animationDelay: '100ms' }}>
                 <SectionHeader 
                    title="YouTube Music Mix" 
                    icon={Mic} 
                    colorClass="text-fuchsia-400" 
                    gradientClass="bg-gradient-to-br from-fuchsia-500/20 to-purple-500/10 shadow-fuchsia-500/10"
                 />
                 <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-8">
                    {autoYtMusic.map((music, index) => (
                       <div 
                         key={music.id || index} 
                         style={{ animationDelay: `${index * 100}ms` }}
                         className="group relative min-h-[340px] bg-[#0f0518]/70 backdrop-blur-md border border-fuchsia-500/20 rounded-[3rem] p-6 cursor-pointer transition-all duration-500 ease-out hover:scale-[1.02] hover:-translate-y-1 hover:shadow-[0_0_40px_rgba(217,70,239,0.2)] flex flex-col items-center text-center animate-slide-in-down overflow-hidden"
                         onClick={() => handleCardClick(music, 'yt-music')}
                       >
                            {/* Leaf Silhouette (Purple/Dark) */}
                            <div className="absolute -top-10 -left-10 text-fuchsia-900/20 z-0 transform -rotate-45 scale-150 pointer-events-none">
                                <Leaf size={200} />
                            </div>

                            {/* Lilac Aura */}
                            <div className="absolute top-0 w-full h-1/2 bg-gradient-to-b from-fuchsia-500/10 to-transparent opacity-0 group-hover:opacity-100 group-hover:animate-pulse-slow transition-opacity duration-700 pointer-events-none"></div>

                            {/* Vinyl Art */}
                            <div className="relative z-10 w-44 h-44 mb-6 rounded-full shadow-2xl shadow-black/60 border-4 border-slate-900 overflow-hidden group-hover:rotate-[360deg] transition-transform duration-[10s] linear">
                                 <img src={music.image} alt={music.title} className="w-full h-full object-cover"/>
                                 <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent rounded-full"></div>
                                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-black rounded-full border border-white/20 flex items-center justify-center">
                                     <div className="w-2 h-2 bg-fuchsia-500 rounded-full animate-pulse"></div>
                                 </div>
                            </div>

                             {/* Info */}
                             <div className="relative z-10 flex-1 flex flex-col w-full h-full">
                                <h4 className="text-xl font-bold text-slate-100 leading-tight mb-2 line-clamp-1 group-hover:text-fuchsia-200 transition-colors">
                                    {music.title}
                                </h4>
                                <p className="text-fuchsia-100/60 text-sm font-medium mb-6 line-clamp-2">{music.description}</p>
                                
                                <button 
                                  onClick={(e) => { e.stopPropagation(); window.open(music.link, '_blank'); }}
                                  className="mt-auto relative w-full py-4 bg-fuchsia-500/10 hover:bg-fuchsia-500/20 border border-fuchsia-500/20 rounded-full text-fuchsia-300 text-xs font-bold flex items-center justify-center gap-2 transition-all group/btn z-20"
                                >
                                    <Play size={14} fill="currentColor"/>
                                    <span>Dinlemeye Başla</span>
                                </button>
                             </div>
                       </div>
                    ))}
                 </div>
              </section>
            )}

            {/* Books Section */}
            {autoBooks.length > 0 && (
              <section className="animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                 <SectionHeader 
                    title="Kitaplık" 
                    icon={BookOpen} 
                    colorClass="text-blue-400" 
                    gradientClass="bg-gradient-to-br from-blue-500/20 to-indigo-500/10 shadow-blue-500/10"
                 />
                 <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-8">
                    {autoBooks.map((book, index) => (
                       <AnimatedSeedCard 
                          key={book.id || index} 
                          item={book} 
                          index={index + 2} 
                          type="book" 
                          icon={BookOpen}
                          onClick={() => handleCardClick(book, 'book')} 
                       />
                    ))}
                 </div>
              </section>
            )}

            {/* Articles Section */}
            {autoArticles.length > 0 && (
              <section className="animate-fade-in-up" style={{ animationDelay: '300ms' }}>
                 <SectionHeader 
                    title="Seçki Makaleler" 
                    icon={Leaf} 
                    colorClass="text-emerald-400" 
                    gradientClass="bg-gradient-to-br from-emerald-500/20 to-teal-500/10 shadow-emerald-500/10"
                 />
                 <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-8">
                    {autoArticles.map((article, index) => (
                       <AnimatedSeedCard 
                          key={article.id || index} 
                          item={article} 
                          index={index + 3} 
                          type="article" 
                          icon={Leaf}
                          onClick={() => handleCardClick(article, 'article')} 
                       />
                    ))}
                 </div>
              </section>
            )}

            {/* General Music Section (if any left) */}
            {autoMusic.length > 0 && (
              <section className="animate-fade-in-up" style={{ animationDelay: '400ms' }}>
                 <SectionHeader 
                    title="Diğer Frekanslar" 
                    icon={Mic} 
                    colorClass="text-purple-400" 
                    gradientClass="bg-gradient-to-br from-purple-500/20 to-fuchsia-500/10 shadow-purple-500/10"
                 />
                 <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-8">
                    {autoMusic.map((music, index) => (
                       <AnimatedSeedCard 
                          key={music.id || index} 
                          item={music} 
                          index={index + 4} 
                          type="music" 
                          icon={Mic}
                          onClick={() => handleCardClick(music, 'music')} 
                       />
                    ))}
                 </div>
              </section>
            )}

          </div>
      </div>
    </div>
  );
};

export default RecommendationsView;

