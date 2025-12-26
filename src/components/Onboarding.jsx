import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, Check, Sparkles, User, Target, Compass, ShieldOff, BrainCircuit, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

const steps = [
  { id: 1, title: 'Hesap Oluştur', icon: <User size={20} /> },
  { id: 2, title: 'Kariyer & Hedefler', icon: <Target size={20} /> },
  { id: 3, title: 'İlgi Grafiği', icon: <Compass size={20} /> },
  { id: 4, title: 'Dijital Diyet', icon: <ShieldOff size={20} /> },
  { id: 5, title: 'Öğrenme Stili', icon: <BrainCircuit size={20} /> },
];

const Onboarding = ({ onComplete, onBack }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '',
    career: '', goals: [],
    interests: [],
    digitalDiet: [],
    learningStyle: ''
  });

  const { signup } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleNext = async () => {
    if (currentStep < steps.length) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Final Step: Create User and Save Data
      setError('');
      setLoading(true);

      try {
        // 15 seconds timeout to prevent infinite hanging
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error("Zaman aşımı: Firebase bağlantısı kurulamadı. Lütfen konsoldan Firestore ve Auth ayarlarını kontrol et.")), 15000)
        );

        const registrationPromise = async () => {
          const userCredential = await signup(formData.email, formData.password);
          const user = userCredential.user;

          // Save profile to Firestore
          await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            name: formData.name,
            email: formData.email,
            career: formData.career,
            goals: formData.goals,
            interests: formData.interests,
            digitalDiet: formData.digitalDiet,
            learningStyle: formData.learningStyle,
            createdAt: serverTimestamp()
          });
        };

        await Promise.race([registrationPromise(), timeoutPromise]);

        onComplete(formData);
      } catch (err) {
        console.error(err);
        let msg = err.message;
        if (msg.includes('email-already-in-use')) {
          msg = "Bu e-posta adresi zaten kullanımda. Giriş yapmayı dene.";
        } else if (msg.includes('Zaman aşımı')) {
          msg = "İşlem çok uzun sürdü. Muhtemelen Firebase tarafında 'Firestore Database' oluşturulmadı veya 'Email/Password' girişi açılmadı.";
        }
        setError(msg);
        setLoading(false);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    } else if (onBack) {
      onBack();
    }
  };

  const getAINote = () => {
    switch(currentStep) {
      case 1: return "Merhaba! Seni tanımak için sabırsızlanıyorum. İsmine nasıl hitap etmemi istersin?";
      case 2: return "Harika. Hedeflerini bilmek, senin için en doğru içerikleri filtrelememi sağlayacak.";
      case 3: return "Merak duygun çok değerli. Hangi konular seni heyecanlandırır?";
      case 4: return "Zihnini korumak önemli. Hangi gürültüleri filtrelememi istersin?";
      case 5: return "Son adım. Bilgiyi en iyi nasıl sindirirsin?";
      default: return "";
    }
  };

  // Helper for toggle selection
  const toggleSelection = (field, value) => {
    setFormData(prev => {
      const list = prev[field];
      if (list.includes(value)) {
        return { ...prev, [field]: list.filter(item => item !== value) };
      } else {
        return { ...prev, [field]: [...list, value] };
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-6 relative overflow-hidden bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0f172a]">
      {/* Background Decorations - Deep Cosmos Theme */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
             <div className="absolute top-[10%] left-[20%] w-[30%] h-[30%] bg-indigo-600/20 rounded-full blur-[120px] animate-float"></div>
             <div className="absolute bottom-[20%] right-[10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px] animate-float" style={{animationDelay: '2s'}}></div>
             <div className="absolute top-[40%] left-[50%] w-[20%] h-[20%] bg-emerald-500/10 rounded-full blur-[100px] animate-float" style={{animationDelay: '4s'}}></div>
      </div>

      <div className="w-full max-w-6xl grid md:grid-cols-[1fr_350px] gap-8 relative z-10">
        
        {/* Main Content Card */}
        {/* Main Content Card - Ultra Glassmorphism */}
        <div className="glass-dark rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col min-h-[650px] backdrop-blur-2xl border border-white/10 relative z-20">
          
          {/* Progress Bar */}
          <div className="p-8 border-b border-slate-100 dark:border-slate-800">
            <div className="flex justify-between mb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Adım {currentStep}/{steps.length}</span>
              <span className="text-xs font-bold text-accent">{Math.round((currentStep / steps.length) * 100)}% Tamamlandı</span>
            </div>
            <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-accent transition-all duration-700 ease-out shadow-[0_0_15px_rgba(79,70,229,0.5)]"
                style={{ width: `${(currentStep / steps.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Form Area */}
          <div className="flex-1 p-8 md:p-12 overflow-y-auto">
            <div className="max-w-xl mx-auto">
              <div className="mb-8 flex items-center gap-4 text-accent animate-fade-in">
                <div className="p-3 bg-accent/10 rounded-xl">
                  {steps[currentStep-1].icon}
                </div>
                <h2 className="text-3xl font-bold text-white">{steps[currentStep-1].title}</h2>
              </div>

              {/* Step 1: Account */}
              {currentStep === 1 && (
                <div className="space-y-5 animate-fade-in">
                  <div>
                    <label className="block text-sm font-bold text-slate-300 mb-2">Ad Soyad</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3.5 rounded-2xl border border-white/10 bg-white/5 focus:border-accent focus:ring-4 focus:ring-accent/20 outline-none transition-all placeholder:text-slate-400 text-white"
                      placeholder="Örn: Deniz Yılmaz"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-300 mb-2">E-posta</label>
                    <input 
                      type="email" 
                      className="w-full px-4 py-3.5 rounded-2xl border border-white/10 bg-white/5 focus:border-accent focus:ring-4 focus:ring-accent/20 outline-none transition-all placeholder:text-slate-400 text-white"
                      placeholder="deniz@ornek.com"
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-300 mb-2">Şifre</label>
                    <input 
                      type="password" 
                      className="w-full px-4 py-3.5 rounded-2xl border border-white/10 bg-white/5 focus:border-accent focus:ring-4 focus:ring-accent/20 outline-none transition-all placeholder:text-slate-400 text-white"
                      placeholder="******"
                      value={formData.password}
                      onChange={e => setFormData({...formData, password: e.target.value})}
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Career & Goals */}
              {currentStep === 2 && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <label className="block text-sm font-bold text-slate-300 mb-4">Mesleğin / Alanın</label>
                    <div className="flex flex-wrap gap-3">
                      {['Yazılım', 'Tasarım', 'Pazarlama', 'Yöneticilik', 'Öğrenci', 'Akademisyen', 'Girişimci'].map(item => (
                        <button
                          key={item}
                          onClick={() => setFormData({...formData, career: item})}
                          className={`px-5 py-2.5 rounded-full border text-sm font-bold transition-all ${formData.career === item ? 'bg-accent text-white border-accent shadow-lg shadow-accent/25' : 'bg-white/5 border-white/10 text-slate-300 hover:border-accent/50 hover:bg-white/10'}`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-300 mb-4">Büyük Hedeflerin (Çoklu Seçim)</label>
                    <div className="flex flex-wrap gap-3">
                      {['Yazılım Öğrenmek', 'Liderlik Geliştirmek', 'Finansal Özgürlük', 'Kendi İşini Kurmak', 'Spora Başlamak', 'Dil Öğrenmek'].map(item => (
                        <button
                          key={item}
                          onClick={() => toggleSelection('goals', item)}
                          className={`px-5 py-2.5 rounded-full border text-sm font-bold transition-all ${formData.goals.includes(item) ? 'bg-accent text-white border-accent shadow-lg shadow-accent/25' : 'bg-white/5 border-white/10 text-slate-300 hover:border-accent/50 hover:bg-white/10'}`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Interest Graph */}
              {currentStep === 3 && (
                <div className="space-y-8 animate-fade-in">
                  <p className="text-slate-400 text-lg">Sadece hobi değil, entelektüel merak alanlarını seç.</p>
                  <div className="flex flex-wrap gap-3">
                    {['Felsefe', 'Uzay Bilimi', 'Psikoloji', 'Yapay Zeka', 'Tarih', 'Sinema', 'Minimalizm', 'Ekonomi', 'Yoga', 'Edebiyat', 'Bilim Kurgu', 'Biyoloji', 'Sanat Tarihi'].map(item => (
                      <button
                        key={item}
                        onClick={() => toggleSelection('interests', item)}
                        className={`px-6 py-3 rounded-2xl border text-sm font-bold transition-all flex items-center gap-2 ${formData.interests.includes(item) ? 'bg-accent text-white border-accent shadow-lg shadow-accent/25' : 'bg-white/5 border-white/10 text-slate-300 hover:scale-105 active:scale-95 hover:bg-white/10'}`}
                      >
                         {formData.interests.includes(item) && <Check size={16} strokeWidth={3} />}
                         {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4: Digital Diet */}
              {currentStep === 4 && (
                <div className="space-y-8 animate-fade-in">
                  <p className="text-slate-500 dark:text-slate-400 text-lg">Hangi içeriklerden yoruldun? Bunları senin için filtreleyeceğim.</p>
                  <div className="grid grid-cols-1 gap-4">
                    {['Toksik Siyaset & Tartışmalar', 'Boş Magazin & Dedikodu', 'Felaket Haberleri', 'Clickbait İçerikler', 'Sürekli Satış Odaklı Reklamlar'].map(item => (
                      <button
                        key={item}
                        onClick={() => toggleSelection('digitalDiet', item)}
                        className={`p-5 rounded-2xl border text-left text-base font-bold transition-all flex justify-between items-center ${formData.digitalDiet.includes(item) ? 'bg-rose-500/20 border-rose-500/50 text-rose-300' : 'bg-white/5 border-white/10 text-slate-300 hover:border-rose-400/30 hover:bg-rose-900/10'}`}
                      >
                        <span>{item}</span>
                        {formData.digitalDiet.includes(item) && <ShieldOff size={20} />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 5: Learning Style */}
              {currentStep === 5 && (
                 <div className="space-y-8 animate-fade-in">
                 <p className="text-slate-500 dark:text-slate-400 text-lg">İçerikleri nasıl tüketmeyi seversin?</p>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                   {[
                     { id: 'visual', label: 'Görsel', desc: 'Video, İnfografik' },
                     { id: 'auditory', label: 'İşitsel', desc: 'Podcast, Sesli Kitap' },
                     { id: 'text', label: 'Okuyarak', desc: 'Makale, Kitap, Blog' }
                   ].map(item => (
                     <button
                       key={item.id}
                       onClick={() => setFormData({...formData, learningStyle: item.id})}
                       className={`p-6 rounded-[2rem] border transition-all text-center flex flex-col items-center justify-center gap-3 h-48 ${formData.learningStyle === item.id ? 'bg-accent text-white border-accent shadow-xl shadow-accent/20 scale-105' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-accent/50 hover:shadow-lg'}`}
                     >
                       <span className="font-bold text-xl">{item.label}</span>
                       <span className={`text-sm ${formData.learningStyle === item.id ? 'text-indigo-100' : 'text-slate-400'}`}>{item.desc}</span>
                     </button>
                   ))}
                 </div>
               </div>
              )}

            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-8 border-t border-white/10 bg-black/20 flex justify-between items-center">
            <button 
              onClick={handleBack}
              className="flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-colors text-slate-400 hover:text-white hover:bg-white/10"
            >
              <ArrowLeft size={18} /> Geri
            </button>
            
            {error && <p className="text-rose-500 text-sm mr-4 font-bold">{error}</p>}
            <button 
              onClick={handleNext}
              disabled={loading}
              className="group relative flex items-center gap-2 px-10 py-4 bg-accent hover:bg-accent-hover text-white rounded-2xl font-bold shadow-xl shadow-accent/25 transition-all hover:translate-x-1 hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="animate-spin" size={20}/> : (currentStep === steps.length ? 'Profilini Oluştur' : 'Devam Et')}
              {!loading && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </div>
        </div>

        {/* AI Sidebar Note */}
        <div className="hidden md:flex flex-col justify-center animate-fade-in-slow">
          <div className="bg-gradient-to-br from-indigo-600 via-purple-700 to-indigo-900 text-white p-8 rounded-[2.5rem] relative overflow-hidden shadow-2xl shadow-indigo-500/40 min-h-[400px] flex flex-col justify-center border border-white/10">
             <div className="absolute top-0 right-0 p-4 opacity-20 rotate-12">
               <Sparkles size={120} />
             </div>
             <div className="absolute bottom-0 left-0 p-4 opacity-20 -rotate-12 translate-y-10 -translate-x-10">
               <BrainCircuit size={150} />
             </div>
             
             <div className="relative z-10">
               <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6 border border-white/20 shadow-inner">
                 <Sparkles size={28} className="text-white" />
               </div>
               <h3 className="text-2xl font-bold mb-4">Sensei Asistan</h3>
               <p className="text-white/90 leading-relaxed text-lg font-medium">
                 "{getAINote()}"
               </p>
               
               {/* Context dependent decorations */}
               {currentStep === 2 && (
                 <div className="mt-8 flex flex-wrap gap-2 opacity-80">
                    <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-lg text-xs font-bold border border-white/10">Kariyer</span>
                    <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-lg text-xs font-bold border border-white/10">Gelişim</span>
                 </div>
               )}
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Onboarding;
