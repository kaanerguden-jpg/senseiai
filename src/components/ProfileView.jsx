import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { doc, updateDoc, collection, onSnapshot } from 'firebase/firestore';
import { 
  User, Edit2, Save, X, Settings, Shield, Bell, 
  TrendingUp, LogOut, Award, Target, Brain, 
  Check, ArrowRight, Mail, Lock, Hash 
} from 'lucide-react';

const ProfileView = ({ 
  userData, 
  setUserData, 
  currentUser, 
  activeSettingsModal, 
  setActiveSettingsModal, 
  onLogout 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(userData || {});
  const [readingStats, setReadingStats] = useState({ totalRead: 0, weeklyProgress: 0, weeklyTarget: 1 });
  const { resetPassword } = useAuth();
  
  // Settings States
  const [theme, setTheme] = useState(userData?.settings?.theme || 'Sistem'); 
  
  // 1. Sync & Fetch Data
  useEffect(() => {
    if(userData) {
       setEditForm(userData);
       if (userData.settings?.theme) {
          setTheme(userData.settings.theme);
          const root = document.documentElement;
          if (userData.settings.theme === 'Karanlık') {
             root.classList.add('dark');
          } else {
             root.classList.remove('dark');
          }
       }
    }
  }, [userData]);

  // 2. Fetch Real Stats from Garden Subcollection
  useEffect(() => {
    if (!currentUser) return;

    const gardenRef = collection(db, "users", currentUser.uid, "garden");
    // Fetch all for total count and weekly progress
    const unsubscribe = onSnapshot(gardenRef, (snapshot) => {
        const items = snapshot.docs.map(doc => ({ ...doc.data(), createdAt: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate() : new Date(doc.data().createdAt) }));
        
        // Total Read
        const total = items.length;

        // Weekly Progress
        const now = new Date();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay() + 1));
        startOfWeek.setHours(0, 0, 0, 0);

        const thisWeekItems = items.filter(item => item.createdAt >= startOfWeek);
        const weeklyCount = thisWeekItems.length;
        const weeklyTarget = 5; // Static target or dynamic based on user preference
        // const progress = Math.min(100, Math.round((weeklyCount / weeklyTarget) * 100));

        setReadingStats({
            totalRead: total,
            weeklyProgress: weeklyCount, 
            weeklyTarget: weeklyTarget
        });
    });

    return () => unsubscribe();
  }, [currentUser]);


  const handleSaveProfile = async () => {
     if (!currentUser) return;
     try {
       const userRef = doc(db, "users", currentUser.uid);
       const updatedData = {
          name: editForm.name,
          email: editForm.email, 
          career: editForm.career,
          interests: editForm.interests 
       };

       await updateDoc(userRef, updatedData);
       
       // Update State & LocalStorage
       const newUserData = {...userData, ...updatedData};
       setUserData(newUserData);
       localStorage.setItem('sensei_user_data', JSON.stringify(newUserData));
       
       setIsEditing(false);
     } catch (error) {
       console.error("Error updating profile:", error);
       alert("Profil güncellenirken bir hata oluştu.");
     }
  };

  const handleThemeChange = async (newTheme, saveToDb = true) => {
      setTheme(newTheme);
      const root = document.documentElement;
      
      if (newTheme === 'Karanlık') {
         root.classList.add('dark');
      } else {
         root.classList.remove('dark');
      }

      if (saveToDb && currentUser) {
         try {
           const userRef = doc(db, "users", currentUser.uid);
           const newSettings = {...userData?.settings, theme: newTheme};
           
           await updateDoc(userRef, { "settings.theme": newTheme });
           
           const newUserData = {...userData, settings: newSettings};
           setUserData(newUserData);
           localStorage.setItem('sensei_user_data', JSON.stringify(newUserData));

         } catch (error) {
           console.error("Error saving theme:", error);
         }
      }
  };

  const handlePasswordReset = async () => {
     if (!currentUser?.email) return;
     try {
       await resetPassword(currentUser.email);
       alert(`Şifre sıfırlama bağlantısı ${currentUser.email} adresine gönderildi.`);
     } catch (error) {
       console.error("Password reset error:", error);
       alert("Şifre sıfırlama işlemi başarısız: " + error.message);
     }
  };
  
  const togglePrivacy = async () => {
     const currentPrivacy = userData?.settings?.privacyPublic || false;
     const newPrivacy = !currentPrivacy;
     
     if (currentUser) {
         try {
            const userRef = doc(db, "users", currentUser.uid);
            await updateDoc(userRef, { "settings.privacyPublic": newPrivacy });
            
            const newUserData = {...userData, settings: {...userData?.settings, privacyPublic: newPrivacy}};
            setUserData(newUserData);
            localStorage.setItem('sensei_user_data', JSON.stringify(newUserData));
         } catch (err) {
             console.error(err);
         }
     }
  };


  const toggleInterest = (interest) => {
     const current = editForm.interests || [];
     if (current.includes(interest)) {
       setEditForm({...editForm, interests: current.filter(i => i !== interest)});
     } else {
       setEditForm({...editForm, interests: [...current, interest]});
     }
  };

  // Settings Modal Content
  const renderSettingsContent = () => {
    switch(activeSettingsModal) {
      case 'Bildirim Tercihleri':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl transition-colors">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">E-posta Bildirimleri</span>
              <div className="w-10 h-6 bg-accent rounded-full relative cursor-pointer"><div className="w-4 h-4 bg-white rounded-full absolute top-1 right-1 shadow-sm"></div></div>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl transition-colors">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Uygulama İçi Bildirimler</span>
              <div className="w-10 h-6 bg-accent rounded-full relative cursor-pointer"><div className="w-4 h-4 bg-white rounded-full absolute top-1 right-1 shadow-sm"></div></div>
            </div>
          </div>
        );
      case 'Gizlilik ve Güvenlik':
        return (
           <div className="space-y-4">
             <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Hesap verilerin uçtan uca şifrelenmektedir.</p>
             <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl transition-colors">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Profilim Herkese Açık</span>
              <div onClick={togglePrivacy} className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${userData?.settings?.privacyPublic ? 'bg-accent' : 'bg-slate-200 dark:bg-slate-600'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow-sm transition-all ${userData?.settings?.privacyPublic ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>
            <button onClick={handlePasswordReset} className="w-full py-3 text-rose-500 text-sm font-medium border border-rose-100 dark:border-rose-900/30 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/10 transition-colors">Şifre Değiştir (E-posta ile)</button>
            
            <button onClick={onLogout} className="w-full py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-sm font-bold rounded-xl hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20 dark:hover:text-rose-400 transition-colors flex items-center justify-center gap-2">
              <LogOut size={16} /> Çıkış Yap
            </button>
           </div>
        );
      case 'Görünüm (Tema)':
        return (
           <div className="grid grid-cols-3 gap-3">
             {['Sistem', 'Aydınlık', 'Karanlık'].map(item => (
               <button 
                  key={item} 
                  onClick={() => handleThemeChange(item)}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${theme === item ? 'border-accent bg-accent/5 text-accent dark:bg-accent/10' : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
               >
                  <div className={`w-8 h-8 rounded-full border ${item === 'Karanlık' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}></div>
                  <span className="text-xs font-bold">{item}</span>
               </button>
             ))}
           </div>
        );
       case 'Abonelik Durumu':
        return (
           <div className="text-center">
             <div className="inline-flex p-4 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mb-4"><Award size={32}/></div>
             <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Kaşif Planı (Ücretsiz)</h3>
             <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Şu an temel özelliklere erişimin var. Sensei AI Pro ile sınırları kaldır.</p>
             <button className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-600 text-white rounded-xl font-bold shadow-lg shadow-amber-500/20 hover:scale-[1.02] transition-transform">
               Pro'ya Yükselt (₺49/ay)
             </button>
           </div>
        );
      default: return null;
    }
  };

  return (
  <div className="animate-fade-in space-y-8 relative pb-20">

    {/* PROFILE EDIT MODAL */}
    {isEditing && (
       <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[60] flex items-center justify-center p-4 animate-fade-in" onClick={() => setIsEditing(false)}>
           <div 
             className="w-full max-w-2xl bg-white dark:bg-[#111] rounded-[2rem] shadow-2xl overflow-hidden animate-scale-up border border-slate-100 dark:border-white/10"
             onClick={(e) => e.stopPropagation()}
           >
              {/* Modal Header */}
              <div className="px-8 py-6 border-b border-slate-100 dark:border-white/5 flex justify-between items-center bg-gradient-to-r from-slate-50 to-white dark:from-[#151515] dark:to-[#111]">
                 <div>
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white">Profili Düzenle</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Kimlik bilgilerini ve tercihlerini güncelle</p>
                 </div>
                 <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full text-slate-500 transition-colors">
                    <X size={24} />
                 </button>
              </div>

              {/* Modal Content */}
              <div className="p-8 max-h-[70vh] overflow-y-auto custom-scrollbar space-y-8">
                  
                  {/* Identity Section */}
                  <div className="space-y-4">
                     <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><User size={16}/> Kimlik Bilgileri</h3>
                     <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                           <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Ad Soyad</label>
                           <div className="relative">
                              <input 
                                value={editForm.name} 
                                onChange={e => setEditForm({...editForm, name: e.target.value})}
                                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none text-slate-800 dark:text-white transition-all font-medium"
                              />
                              <User size={18} className="absolute left-3 top-3.5 text-slate-400" />
                           </div>
                        </div>
                        <div className="space-y-2">
                           <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Unvan</label>
                           <div className="relative">
                              <input 
                                value={editForm.career} 
                                onChange={e => setEditForm({...editForm, career: e.target.value})}
                                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none text-slate-800 dark:text-white transition-all font-medium"
                              />
                              <Award size={18} className="absolute left-3 top-3.5 text-slate-400" />
                           </div>
                        </div>
                     </div>
                     <div className="space-y-2">
                           <label className="text-xs font-bold text-slate-600 dark:text-slate-300">E-posta</label>
                           <div className="relative opacity-70 cursor-not-allowed">
                              <input 
                                value={editForm.email || userData?.email || currentUser?.email} 
                                disabled
                                className="w-full pl-10 pr-4 py-3 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-500 dark:text-slate-400 font-medium"
                              />
                              <Mail size={18} className="absolute left-3 top-3.5 text-slate-400" />
                              <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400 bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded">Değiştirilemez</span>
                           </div>
                     </div>
                  </div>

                  {/* Security Section (Partial) */}
                  <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-white/5">
                     <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><Lock size={16}/> Güvenlik</h3>
                     <button onClick={handlePasswordReset} className="text-sm font-bold text-rose-500 hover:text-rose-600 hover:underline">
                        Şifremi Sıfırla / Değiştir
                     </button>
                  </div>
                  
                  {/* Interests Section */}
                  <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-white/5">
                     <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><Hash size={16}/> İlgi Alanları</h3>
                     <div className="flex flex-wrap gap-2">
                        {['Felsefe', 'Uzay Bilimi', 'Psikoloji', 'Yapay Zeka', 'Tarih', 'Ekonomi', 'Yoga', 'Edebiyat', 'Sinema', 'Teknoloji', 'Sağlık', 'Meditasyon'].map(item => (
                          <button 
                            key={item}
                            onClick={() => toggleInterest(item)}
                            className={`px-4 py-2 text-sm font-bold rounded-xl border transition-all ${editForm.interests?.includes(item) ? 'bg-accent text-white border-accent shadow-lg shadow-accent/20' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                          >
                            {editForm.interests?.includes(item) && <Check size={14} className="inline mr-1" />}
                            {item}
                          </button>
                        ))}
                     </div>
                  </div>

              </div>

              {/* Modal Footer */}
              <div className="p-6 bg-slate-50 dark:bg-[#151515] border-t border-slate-100 dark:border-white/5 flex justify-end gap-3">
                 <button 
                    onClick={() => setIsEditing(false)} 
                    className="px-6 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                 >
                    İptal
                 </button>
                 <button 
                    onClick={handleSaveProfile}
                    className="px-8 py-3 rounded-xl bg-accent text-white font-bold shadow-lg shadow-accent/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2"
                 >
                    <Save size={18} /> Değişiklikleri Kaydet
                 </button>
              </div>
           </div>
       </div>
    )}

    {/* Settings Details Modal Overlay - Existing */}
    {activeSettingsModal && (
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[55] flex items-center justify-center p-4 animate-fade-in" onClick={() => setActiveSettingsModal(null)}>
        <div 
          className="glass w-full max-w-sm rounded-3xl p-6 shadow-2xl scale-100 animate-scale-in relative"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">{activeSettingsModal}</h3>
            <button onClick={() => setActiveSettingsModal(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500 transition-colors"><X size={20}/></button>
          </div>
          {renderSettingsContent()}
        </div>
      </div>
    )}

    {/* 1. HERO SECTION (Premium/Glassmorphism) */}
    <div className={`relative overflow-hidden rounded-[2.5rem] p-8 md:p-10 transition-all duration-500 ${activeSettingsModal || isEditing ? 'blur-sm grayscale' : ''}`}>
      {/* Background Gradient & Blur */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-white/40 dark:from-indigo-900/40 dark:via-slate-900/60 dark:to-slate-900/80 backdrop-blur-xl border border-white/20 dark:border-white/5 shadow-2xl"></div>
      
      <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 md:gap-12">
        {/* Avatar with Glowing Ring */}
        <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-tr from-accent via-indigo-500 to-purple-500 rounded-full blur opacity-70 group-hover:opacity-100 transition-all duration-500"></div>
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-white dark:bg-slate-900 p-1 relative z-10">
                <div className="w-full h-full rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                    <User size={64} className="text-slate-300 dark:text-slate-600" />
                </div>
                {/* Edit Icon Overlay (Desktop) */}
                <button 
                  onClick={() => setIsEditing(true)}
                  className="absolute bottom-0 right-0 w-10 h-10 md:w-12 md:h-12 bg-white dark:bg-slate-800 rounded-full shadow-lg border-2 border-indigo-100 dark:border-slate-700 flex items-center justify-center text-accent hover:scale-110 active:scale-95 transition-all z-20"
                >
                  <Edit2 size={20} />
                </button>
            </div>
        </div>

        <div className="flex-1 text-center md:text-left">
           
             <>
               <h1 className="text-4xl md:text-5xl font-black text-slate-800 dark:text-white tracking-tight mb-2">
                 {userData?.name || 'Kullanıcı'}
               </h1>
               <p className="text-lg text-slate-500 dark:text-slate-300 font-medium mb-6 flex items-center justify-center md:justify-start gap-2">
                 <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                 {userData?.career || 'Aktif Kaşif'}
               </p>
               
               {/* Badges - Icon Heavy */}
               <div className="flex flex-wrap justify-center md:justify-start gap-4">
                 <div className="flex items-center gap-2 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 border border-amber-200/50 dark:border-amber-700/30 px-4 py-2 rounded-2xl">
                    <div className="p-1.5 bg-amber-500 text-white rounded-full shadow-lg shadow-amber-500/30">
                        <Award size={16} fill="currentColor" />
                    </div>
                    <span className="font-bold text-amber-800 dark:text-amber-200 text-sm">Level 3</span>
                 </div>
                 
                 <div className="flex items-center gap-2 bg-gradient-to-r from-indigo-100 to-blue-100 dark:from-indigo-900/30 dark:to-blue-900/30 border border-indigo-200/50 dark:border-indigo-700/30 px-4 py-2 rounded-2xl">
                    <div className="p-1.5 bg-indigo-500 text-white rounded-full shadow-lg shadow-indigo-500/30">
                        <Target size={16} />
                    </div>
                    <span className="font-bold text-indigo-800 dark:text-indigo-200 text-sm">12 Rozet</span>
                 </div>
               </div>
               
               {/* Interests Preview */}
               <div className="mt-6 flex flex-wrap justify-center md:justify-start gap-2 max-w-2xl">
                  {userData?.interests?.slice(0, 5).map(i => (
                     <span key={i} className="px-3 py-1 bg-white/40 dark:bg-white/5 border border-white/20 text-slate-600 dark:text-slate-400 text-xs font-semibold rounded-lg">#{i}</span>
                  ))}
                  {userData?.interests?.length > 5 && <span className="px-3 py-1 text-slate-500 text-xs">+{userData.interests.length - 5} daha</span>}
               </div>

             </>
        </div>
      </div>
    </div>

    {/* 2. MAIN CONTENT GRID */}
    <div className={`grid md:grid-cols-2 gap-6 transition-all duration-500 ${activeSettingsModal || isEditing ? 'blur-sm grayscale' : ''}`}>
      
      {/* LEFT COLUMN: HERO STAT CARDS */}
      <div className="grid grid-cols-2 gap-4 md:gap-6">
          {/* Card 1: Time (Connected to Data) */}
          <div className="relative overflow-hidden rounded-[2.5rem] p-6 bg-gradient-to-br from-slate-800 to-slate-900 text-white shadow-2xl group hover:scale-[1.02] transition-transform">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
             <div className="relative z-10 flex flex-col h-full justify-between">
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mb-4 backdrop-blur-md">
                   <div className="w-8 h-8 rounded-full border-2 border-white/50 border-t-white flex items-center justify-center">
                      <div className="w-0.5 h-3 bg-white rounded-full animate-[spin_3s_linear_infinite]"></div>
                   </div>
                </div>
                <div>
                   <h3 className="text-3xl md:text-4xl font-black mb-1">{readingStats.totalRead}</h3>
                   <p className="text-white/60 text-xs font-bold uppercase tracking-wider">Kütüphanem</p>
                </div>
             </div>
          </div>

          {/* Card 2: Goals (Connected to Data) */}
          <div className="relative overflow-hidden rounded-[2.5rem] p-6 bg-gradient-to-br from-emerald-800 to-emerald-950 text-white shadow-2xl group hover:scale-[1.02] transition-transform">
             <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-400/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
             <div className="relative z-10 flex flex-col h-full justify-between">
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mb-4 backdrop-blur-md">
                   <Target size={32} className="text-emerald-300" />
                </div>
                <div>
                   <h3 className="text-3xl md:text-4xl font-black mb-1">{readingStats.weeklyProgress} / {readingStats.weeklyTarget}</h3>
                   <p className="text-emerald-200/60 text-xs font-bold uppercase tracking-wider">Haftalık Hedef</p>
                </div>
             </div>
          </div>

          {/* Learning Style Analysis Card (Enhanced Design) */}
          <div className="col-span-2 relative overflow-hidden rounded-[2.5rem] p-1 bg-gradient-to-br from-violet-500 via-fuchsia-500 to-indigo-500 shadow-xl group hover:shadow-violet-500/20 transition-all">
             <div className="absolute inset-0 bg-white dark:bg-slate-900 rounded-[2.4rem] m-[2px]"></div>
             <div className="relative z-10 p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                   <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 dark:from-violet-900/30 dark:to-fuchsia-900/30 text-violet-600 dark:text-violet-300 flex items-center justify-center shadow-inner">
                      <Brain size={32} />
                   </div>
                   <div>
                      <h4 className="text-xl font-bold text-slate-800 dark:text-white mb-1">Öğrenme Stili Analizi</h4>
                      <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Yapay zeka analizine göre öğrenme profilin.</p>
                      <div className="mt-2 flex gap-2">
                           <span className="px-2 py-0.5 bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-300 text-xs font-bold rounded">Görsel %65</span>
                           <span className="px-2 py-0.5 bg-fuchsia-50 dark:bg-fuchsia-900/20 text-fuchsia-600 dark:text-fuchsia-300 text-xs font-bold rounded">İşitsel %35</span>
                      </div>
                   </div>
                </div>
                <button className="w-full md:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 hover:scale-105 active:scale-95 transition-all">
                   Tekrar Analiz Et
                </button>
             </div>
          </div>
      </div>

      {/* RIGHT COLUMN: QUICK SETTINGS GRID (2x2) - Visual Polish */}
      <div className="grid grid-cols-2 gap-4 md:gap-6">
         {[
            { label: 'Bildirimler', sub:'Tüm kanallar', icon: <Bell size={32} />, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-900/20', modal: 'Bildirim Tercihleri' },
            { label: 'Gizlilik', sub:'Hesap güvenliği', icon: <Shield size={32} />, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20', modal: 'Gizlilik ve Güvenlik' },
            { label: 'Görünüm', sub:'Tema & Renk', icon: <Settings size={32} />, color: 'text-indigo-600 dark:text-indigo-300', bg: 'bg-indigo-50 dark:bg-indigo-900/20', modal: 'Görünüm (Tema)' },
            { label: 'Abonelik', sub:'Kaşif Planı', icon: <Award size={32} />, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20', modal: 'Abonelik Durumu' },
         ].map((item, i) => (
            <button 
               key={i}
               onClick={() => setActiveSettingsModal(item.modal)}
               className="relative overflow-hidden group bg-white dark:bg-slate-800 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-xl transition-all duration-300 flex flex-col items-start justify-between aspect-video md:aspect-square"
            >  
               <div className="w-full flex justify-between items-start">
                  <div className={`w-14 h-14 rounded-2xl ${item.bg} flex items-center justify-center transition-transform group-hover:scale-110 duration-500`}>
                     <div className={`${item.color}`}>{item.icon}</div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center group-hover:bg-slate-100 dark:group-hover:bg-slate-700 transition-colors">
                     <ArrowRight size={14} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-white" />
                  </div>
               </div>
               
               <div className="text-left mt-4">
                  <span className="block font-bold text-slate-800 dark:text-slate-200 text-lg group-hover:text-accent transition-colors">
                     {item.label}
                  </span>
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">{item.sub}</span>
               </div>
            </button>
         ))}
      </div>

    </div>
  </div>
  );
};

export default ProfileView;
