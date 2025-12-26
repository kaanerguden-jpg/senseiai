import React, { useState } from 'react';
import { Youtube, Book, FileText, Music, Search, X, Plus, ExternalLink, Loader2 } from 'lucide-react';
import { searchYoutube } from '../services/youtubeService';
import { fetchBooks, fetchArticles, fetchMusic } from '../services/apiServices';

const ContentSearchModal = ({ isOpen, onClose, onSave, addingItems = {} }) => {
  const [activeTab, setActiveTab] = useState('youtube'); // youtube, book, article, music
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  if (!isOpen) return null;

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setResults([]);

    try {
        let data = [];
        if (activeTab === 'youtube') {
            data = await searchYoutube(query);
        } else if (activeTab === 'book') {
            data = await fetchBooks(query);
        } else if (activeTab === 'article') {
            data = await fetchArticles(query);
        } else if (activeTab === 'music') {
            data = await fetchMusic(query);
        }
        setResults(data);
    } catch (error) {
        console.error("Search failed", error);
    } finally {
        setIsSearching(false);
    }
  };

  const tabs = [
    { id: 'youtube', icon: <Youtube size={24} />, label: 'YouTube', color: 'text-red-500', bg: 'bg-red-500' },
    { id: 'book', icon: <Book size={24} />, label: 'Kitap', color: 'text-blue-500', bg: 'bg-blue-500' },
    { id: 'article', icon: <FileText size={24} />, label: 'Makale', color: 'text-emerald-500', bg: 'bg-emerald-500' },
    { id: 'music', icon: <Music size={24} />, label: 'Müzik', color: 'text-purple-500', bg: 'bg-purple-500' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
        <div 
          className="relative w-full max-w-2xl bg-white dark:bg-[#0F0F0F] rounded-[2rem] shadow-2xl overflow-hidden animate-scale-up border border-neutral-200 dark:border-white/10"
          onClick={e => e.stopPropagation()}
        >
            
            {/* Header */}
            <div className="p-8 pb-0 flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Kendine Özgü İçerik Bul</h2>
                    <p className="text-slate-500 dark:text-slate-400">Merak ettiğin konuları araştır ve bahçene ekle.</p>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-full text-slate-400 transition-colors">
                    <X size={24} />
                </button>
            </div>

            {/* Tabs */}
            <div className="px-8 mt-8 flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id); setResults([]); setQuery(''); }}
                        className={`
                            flex flex-col items-center justify-center gap-3 w-32 h-32 rounded-2xl border-2 transition-all duration-300
                            ${activeTab === tab.id 
                                ? `border-${tab.color.split('-')[1]}-500 bg-${tab.color.split('-')[1]}-50 dark:bg-${tab.color.split('-')[1]}-900/20 scale-105 shadow-lg` 
                                : 'border-slate-100 dark:border-neutral-800 hover:border-slate-200 dark:hover:border-neutral-700 hover:bg-slate-50 dark:hover:bg-neutral-800'}
                        `}
                    >
                        <div className={`p-3 rounded-full ${activeTab === tab.id ? tab.bg + ' text-white' : 'bg-slate-100 dark:bg-neutral-800 text-slate-400'}`}>
                            {tab.icon}
                        </div>
                        <span className={`font-bold ${activeTab === tab.id ? 'text-slate-800 dark:text-white' : 'text-slate-400'}`}>
                            {tab.label}
                        </span>
                    </button>
                ))}
            </div>

            {/* Search Bar */}
            <div className="px-8 mt-6">
                <form onSubmit={handleSearch} className="relative group">
                   <div className={`absolute inset-y-0 left-4 flex items-center pointer-events-none transition-colors ${isSearching ? 'text-accent' : 'text-slate-400'}`}>
                        {isSearching ? <Loader2 size={20} className="animate-spin"/> : <Search size={20} />}
                   </div>
                   <input 
                     autoFocus
                     type="text"
                     value={query}
                     onChange={(e) => setQuery(e.target.value)}
                     placeholder={`${tabs.find(t => t.id === activeTab)?.label} ara...`}
                     className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 dark:bg-neutral-800 border-2 border-slate-100 dark:border-neutral-700 focus:border-accent focus:bg-white dark:focus:bg-neutral-900 outline-none transition-all text-lg font-medium text-slate-800 dark:text-white"
                   />
                   <button 
                     type="submit"
                     disabled={!query.trim() || isSearching}
                     className="absolute right-3 top-2.5 bottom-2.5 px-6 bg-accent text-white rounded-xl font-bold hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                   >
                     Bul
                   </button>
                </form>
            </div>

            {/* Results Grid */}
            <div className="flex-1 overflow-y-auto p-8 pt-6">
                {results.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {results.map((item, index) => (
                            <div key={item.id || index} className="group bg-white dark:bg-neutral-800 border border-slate-100 dark:border-neutral-700 rounded-2xl p-3 flex gap-3 hover:border-accent/40 hover:shadow-lg transition-all">
                                <div className="w-20 h-20 rounded-xl bg-slate-100 dark:bg-neutral-900 flex-shrink-0 overflow-hidden relative">
                                    {item.image ? (
                                        <img src={item.image} alt={item.title} className="w-full h-full object-cover" onError={e => e.target.style.display='none'}/>
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                                            {activeTab === 'youtube' && <Youtube size={24}/>}
                                            {activeTab === 'book' && <Book size={24}/>}
                                            {activeTab === 'article' && <FileText size={24}/>}
                                            {activeTab === 'music' && <Music size={24}/>}
                                        </div>
                                    )}
                                </div>
                                
                                <div className="flex-1 min-w-0 flex flex-col">
                                    <h4 className="font-bold text-slate-800 dark:text-white text-sm line-clamp-2 mb-1" title={item.title}>{item.title}</h4>
                                    <p className="text-xs text-slate-500 mb-2 line-clamp-1">{item.author || item.description}</p>
                                    
                                    <div className="mt-auto flex justify-between items-center">
                                        {item.link && (
                                            <a href={item.link || item.videoUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold text-slate-400 hover:text-accent flex items-center gap-1">
                                                <ExternalLink size={10}/> Kaynak
                                            </a>
                                        )}
                                        <button 
                                            onClick={() => onSave(item, activeTab)}
                                            disabled={addingItems[item.id || index]}
                                            className="px-3 py-1.5 bg-slate-100 dark:bg-neutral-700 hover:bg-accent hover:text-white text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                                        >
                                            {addingItems[item.id || index] ? <Loader2 size={12} className="animate-spin"/> : <Plus size={12}/>} 
                                            {addingItems[item.id || index] ? '...' : 'Ekle'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    !isSearching && query && (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400">
                            <Search size={48} className="mb-4 opacity-20"/>
                            <p>Sonuç bulunamadı.</p>
                        </div>
                    )
                )}
                
                {!query && !isSearching && (
                    <div className="flex flex-col items-center justify-center h-full text-slate-300">
                        <div className="w-16 h-16 bg-slate-50 dark:bg-neutral-800 rounded-full flex items-center justify-center mb-4">
                            {activeTab === 'youtube' && <Youtube size={32} className="text-red-200"/>}
                            {activeTab === 'book' && <Book size={32} className="text-blue-200"/>}
                            {activeTab === 'article' && <FileText size={32} className="text-emerald-200"/>}
                            {activeTab === 'music' && <Music size={32} className="text-purple-200"/>}
                        </div>
                        <p>Arama yapmak için yukarıya yazın.</p>
                    </div>
                )}
            </div>

        </div>
    </div>
  );
};

export default ContentSearchModal;
