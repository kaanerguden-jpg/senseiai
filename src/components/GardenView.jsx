import React, { useEffect, useState } from 'react';
import { Folder, Clock, CheckCircle, ArrowRight, Trash2, Brain, Leaf, Droplets, Sprout, CloudRain, Plus, Wind, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import ArticleDetail from './ArticleDetail';
import { analyzeContent } from '../services/geminiService';

const GardenView = ({ onAddNew }) => {
  const { currentUser } = useAuth();
  const [gardenItems, setGardenItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [activeTab, setActiveTab] = useState('to-do'); // 'to-do' (Seeds), 'in-progress' (Saplings), 'done' (Harvest)
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    const q = query(
      collection(db, "users", currentUser.uid, "garden"),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setGardenItems(items);
      setLoading(false);
      if (selectedItem) {
          const updated = items.find(i => i.id === selectedItem.id);
          if(updated) setSelectedItem(updated);
      }
    });
    return () => unsubscribe();
  }, [currentUser, selectedItem?.id]);

  const handleSynthesize = async (item) => {
      if(!currentUser) return;
      setIsSynthesizing(true);
      try {
          const analysis = await analyzeContent(item.title, item.description || '', item.category || 'Genel');
          const gardenRef = doc(db, "users", currentUser.uid, "garden", item.id);
          await updateDoc(gardenRef, { analysisResult: analysis });
          alert("Analiz güncellendi!");
      } catch (error) {
          console.error("Analysis failed", error);
          alert("Analiz hatası: " + error.message);
      } finally {
          setIsSynthesizing(false);
      }
  };

  const handleUpdateStatus = async (item, newStatus) => {
      if(!currentUser) return;
      try {
          const gardenRef = doc(db, "users", currentUser.uid, "garden", item.id);
          await updateDoc(gardenRef, { status: newStatus });
          setSelectedItem(null); 
      } catch (error) {
          console.error("Update failed", error);
          alert("Güncelleme başarısız.");
      }
  };

  const handleDelete = async (itemId) => {
      if(!currentUser) return;
      try {
          const gardenRef = doc(db, "users", currentUser.uid, "garden", itemId);
          await deleteDoc(gardenRef);
          setSelectedItem(null);
      } catch (error) {
           console.error("Delete failed", error);
           alert("Silme başarısız.");
      }
  };

  const formatDate = (timestamp) => {
      if (!timestamp) return 'Bugün';
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      if (isNaN(date.getTime())) return 'Tarih Yok';
      return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
  };

  const tabs = [
    { id: 'to-do', title: 'Tohumlar', icon: Sprout, color: 'text-emerald-400', glow: 'shadow-[0_0_20px_rgba(52,211,153,0.4)]', bg: 'bg-emerald-500/10' },
    { id: 'in-progress', title: 'Filizler', icon: Droplets, color: 'text-cyan-400', glow: 'shadow-[0_0_20px_rgba(34,211,238,0.4)]', bg: 'bg-cyan-500/10' },
    { id: 'done', title: 'Hasat', icon: CheckCircle, color: 'text-amber-400', glow: 'shadow-[0_0_20px_rgba(251,191,36,0.4)]', bg: 'bg-amber-500/10' }
  ];

  const getNextStatus = (currentStatus) => {
    if (!currentStatus || currentStatus === 'to-do') return 'in-progress';
    if (currentStatus === 'in-progress') return 'done';
    return null;
  };

  // Calculate generic progress based on status if numerical progress isn't available
  const getProgress = (item) => {
      if (item.progress !== undefined) return item.progress;
      if (item.status === 'done') return 100;
      if (item.status === 'in-progress') return 50;
      return 10;
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-full text-emerald-400/50">
        <Sprout size={48} className="animate-bounce mb-4"/>
        <p className="animate-pulse">Dijital Ekosistem Yükleniyor...</p>
    </div>
  );


  const filteredItems = gardenItems
    .filter(item => (item.status || 'to-do') === activeTab)
    .filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase()) || (item.category && item.category.toLowerCase().includes(searchQuery.toLowerCase())));

  return (
    <div className="relative h-full flex flex-col overflow-hidden rounded-[3rem]">
      {/* 1. Background: Digital Ecosystem (Dynamic Canvas) */}
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-950 via-[#0a0f1c] to-[#050505] z-0">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5"></div>
      </div>
      
      {/* Floating Lights (Aurora Effect) - Set z-index low */}
      <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[120px] animate-pulse-slow z-[0] pointer-events-none mix-blend-screen"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[700px] h-[700px] bg-purple-600/10 rounded-full blur-[140px] animate-pulse-slower z-[0] pointer-events-none mix-blend-screen"></div>
      
      {/* Header Section */}
      <header className="relative z-20 px-6 py-8 shrink-0 flex flex-col xl:flex-row items-center justify-between gap-6">
        <div className="text-center xl:text-left">
           <div className="flex items-center justify-center xl:justify-start gap-3 mb-2 group">
                <div className="p-3 bg-gradient-to-br from-emerald-500/20 to-teal-500/10 rounded-2xl backdrop-blur-md border border-emerald-500/20 shadow-lg shadow-emerald-500/10 group-hover:scale-105 transition-transform duration-500">
                    <Leaf className="text-emerald-400" size={28} />
                </div>
                <div>
                   <h1 className="text-3xl lg:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 to-teal-100 tracking-tight">
                       Sanal Arboretum
                   </h1>
                </div>
           </div>
           <p className="text-emerald-100/40 font-medium ml-1 text-sm tracking-wide">Bilgi tohumlarını ek, besle ve hasat et.</p>
        </div>

        <div className="flex flex-col md:flex-row flex-wrap items-center gap-4 w-full xl:w-auto justify-center xl:justify-end">
             {/* 5. Search Bar */}
            <div className="relative group w-full md:w-auto">
                <input 
                    type="text" 
                    placeholder="Bahçede ara..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-11 pr-4 py-3 w-full md:w-64 bg-white/5 border border-white/10 rounded-2xl text-emerald-100 placeholder-emerald-100/30 focus:outline-none focus:bg-white/10 focus:border-emerald-500/30 transition-all backdrop-blur-sm"
                />
                <Sparkles size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500/50 group-hover:text-emerald-400 transition-colors" />
            </div>

            {/* 6. Navigation Tabs (Wrapped) */}
            <div className="flex flex-wrap items-center justify-center gap-2 bg-black/20 backdrop-blur-2xl p-1.5 rounded-2xl border border-white/5 shadow-inner max-w-full">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`relative px-4 py-2.5 rounded-xl font-bold text-sm transition-all duration-500 flex items-center gap-2 overflow-hidden shrink-0
                            ${activeTab === tab.id ? 'bg-white/10 text-white shadow-lg scale-105' : 'text-slate-500 hover:text-emerald-200 hover:bg-white/5'}
                        `}
                    >
                        <tab.icon size={16} className={`transition-all duration-300 ${activeTab === tab.id ? tab.color + ' drop-shadow-md' : ''}`} />
                        <span className="relative z-10 whitespace-nowrap">{tab.title}</span>
                         {/* Selected Indicator Glow */}
                         {activeTab === tab.id && (
                            <div className={`absolute inset-0 opacity-20 bg-gradient-to-r from-transparent via-white to-transparent animate-shimmer pointer-events-none`}></div>
                        )}
                    </button>
                ))}
            </div>
        </div>
      </header>

      {/* Garden Grid */}
      <div className="relative z-10 flex-1 overflow-y-auto px-6 pb-8 custom-scrollbar">
        {filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6 pb-20">
                {filteredItems.map((item, index) => {
                    const progress = getProgress(item);
                    return (
                        <div 
                            key={item.id}
                            onClick={() => setSelectedItem(item)}
                            style={{ animationDelay: `${index * 50}ms` }}
                            className="group relative h-[340px] bg-emerald-900/10 backdrop-blur-sm border border-emerald-500/10 rounded-[2.5rem] rounded-tr-[5rem] p-6 cursor-pointer transition-all duration-500 ease-out hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(16,185,129,0.2)] flex flex-col animate-fade-in-up overflow-hidden"
                        >
                            {/* Shine Effect */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-0"></div>
                            
                            {/* Top Meta (Category & Icon) */}
                            <div className="flex justify-between items-start mb-4 relative z-20">
                                <span className="px-3 py-1.5 bg-black/20 border border-emerald-500/20 rounded-full text-[10px] font-bold uppercase tracking-widest text-emerald-400 group-hover:bg-emerald-500 group-hover:text-black transition-colors shadow-sm backdrop-blur-md">
                                    {item.category || 'Tohum'}
                                </span>
                                <div className={`w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-emerald-200 group-hover:scale-110 group-hover:border-emerald-500/30 transition-all duration-500 shadow-lg ${item.format === 'video' ? 'group-hover:text-cyan-300' : 'group-hover:text-amber-300'}`}>
                                    {item.format === 'video' ? <Wind size={18}/> : item.format === 'book' ? <Folder size={18}/> : <Leaf size={18}/>}
                                </div>
                            </div>

                            {/* Main Content */}
                            <div className="relative z-20 flex-1 flex flex-col">
                                <h3 className="text-lg font-bold text-slate-100 leading-snug mb-2 line-clamp-2 group-hover:text-white transition-colors duration-300">
                                    {item.title}
                                </h3>
                                <p className="text-emerald-100/50 text-xs line-clamp-3 font-medium leading-relaxed group-hover:text-emerald-100/70 transition-colors mb-4">
                                    {item.description || 'Henüz bir açıklama eklenmedi.'}
                                </p>
                                
                                {/* Action Button (Always Visible & Accessible) */}
                                <div className="mt-auto">
                                   <div className="flex items-center gap-2 mb-3">
                                        <button className="relative z-30 px-4 py-2 bg-white/5 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-emerald-300 text-xs font-bold transition-all w-full flex items-center justify-center gap-2 group/btn">
                                            <span>İncele</span>
                                            <ArrowRight size={12} className="group-hover/btn:translate-x-1 transition-transform"/>
                                        </button>
                                   </div>
                                </div>
                            </div>

                            {/* 4. Living Progress Bar (Vine at Bottom) */}
                            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-emerald-950/50 z-20">
                                <div 
                                    style={{ width: `${progress}%` }} 
                                    className="h-full bg-gradient-to-r from-emerald-800 via-emerald-500 to-teal-400 rounded-r-full transition-all duration-[1500ms] shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                                >
                                     {/* Glowing Bud */}
                                    <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2 h-2 bg-emerald-200 rounded-full shadow-[0_0_8px_rgba(167,243,208,0.8)] animate-pulse"></div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center py-32 opacity-60 animate-fade-in">
                <div className="relative mb-8">
                     <div className="w-40 h-40 bg-emerald-500/5 rounded-full blur-3xl absolute inset-0 animate-pulse"></div>
                     <Sprout size={64} className="text-emerald-500/30 relative z-10 animate-float" />
                </div>
                <h3 className="text-2xl font-bold text-emerald-100/80 mb-3 tracking-tight">Ekosistem Sessiz</h3>
                <p className="text-emerald-100/40 max-w-sm text-center text-lg">Bu alanda henüz bir yaşam belirtisi yok. Yeni bir tohum ekerek döngüyü başlat.</p>
            </div>
        )}
      </div>

      {/* New Seed FAB (Pulsing Heart of Garden) */}
      <button 
        onClick={() => onAddNew && onAddNew()}
        className="absolute bottom-8 right-8 p-5 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-full shadow-[0_0_40px_rgba(16,185,129,0.5)] hover:scale-110 hover:shadow-[0_0_60px_rgba(16,185,129,0.7)] active:scale-95 transition-all z-20 group border-4 border-emerald-900/50"
      >
        <Plus size={32} strokeWidth={3} className="group-hover:rotate-90 transition-transform duration-500"/>
        <div className="absolute inset-0 rounded-full border border-white/20 animate-ping opacity-20"></div>
      </button>

      {/* Detail Modal (Preserved & Enhanced) */}
      {selectedItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <div className="absolute inset-0 bg-[#050505]/90 backdrop-blur-xl animate-fade-in" onClick={() => setSelectedItem(null)}></div>
             <div className="bg-[#0a0f1c] rounded-[3rem] p-2 w-full max-w-5xl h-[90vh] shadow-2xl border border-white/10 relative overflow-hidden flex flex-col animate-scale-up z-10">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none"></div>
                <div className="overflow-y-auto h-full p-6 md:p-10 scrollbar-hide relative z-10">
                  <ArticleDetail
                    article={selectedItem}
                    onBack={() => setSelectedItem(null)} // Close modal
                    onSynthesize={handleSynthesize} 
                    isInGarden={true}
                    onUpdateStatus={(item, status) => handleUpdateStatus(item, status)}
                    onDelete={(id) => handleDelete(id)}
                    isSynthesizing={isSynthesizing}
                  />
                </div>
            </div>
          </div>
      )}
    </div>
  );
};

export default GardenView;
