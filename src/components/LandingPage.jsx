import React from 'react';
import { Sparkles, Brain, Sprout, ArrowRight, XCircle, CheckCircle, ChevronRight, Play } from 'lucide-react';
import DynamicBackground from './DynamicBackground';
import PromoVideoModal from './PromoVideoModal';

const LandingPage = ({ onLoginClick, onRegisterClick }) => {
  const [isPromoModalOpen, setIsPromoModalOpen] = React.useState(false);

  return (
    <div className="min-h-screen text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-white relative overflow-hidden bg-slate-900">
      {/* Video Background Layer */}
      <div className="absolute inset-0 z-0">
        {/* Fallback Gradient / Mobile Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 z-0"></div>
        
        {/* Video Element - Hidden on mobile/low-res if needed via 'hidden md:block' or just allow playsinline */}
        <video 
           autoPlay 
           loop 
           muted 
           playsInline
           poster="https://images.pexels.com/photos/373543/pexels-photo-373543.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
           className="absolute inset-0 w-full h-full object-cover opacity-60 hidden md:block" // Hidden on mobile as per request
        >
            <source src="https://videos.pexels.com/video-files/3129671/3129671-uhd_2560_1440_30fps.mp4" type="video/mp4" />
            Tarayıcınız video etiketini desteklemiyor.
        </video>
        
        {/* Overlay with Backdrop Blur */}
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] z-10"></div>
        
        {/* Purple/Neon Glow Overlay for Aesthetics */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-indigo-900/20 z-10 mix-blend-overlay"></div>
      </div>
      
      {/* Navigation - Glassmorphism */}
      <nav className="fixed w-full top-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <img src="/sensei_logo.jpg" alt="Sensei AI Logo" className="w-10 h-10 rounded-xl shadow-lg border border-white/10" />
                <span className="text-xl font-bold tracking-tight text-text-main">Sensei AI</span>
            </div>
          <button 
            onClick={onLoginClick}
            className="px-6 py-2.5 rounded-full text-sm font-semibold text-text-main hover:bg-highlight transition-all duration-300"
          >
            Giriş Yap
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-48 pb-32 px-6 max-w-7xl mx-auto relative z-10">
        <div className="text-center max-w-5xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/50 backdrop-blur-md border border-white/40 text-accent text-xs font-bold uppercase tracking-widest mb-10 shadow-sm">
                <Sparkles size={14} /> Yeni Nesil Yaşam Asistanı
            </div>
            
            <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-8 leading-[1.1] text-white">
                Aradığını Değil,<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-400 relative">
                    İhtiyacın Olanı
                    <svg className="absolute w-full h-3 -bottom-1 left-0 text-indigo-500/50" viewBox="0 0 100 10" preserveAspectRatio="none">
                        <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
                    </svg>
                </span> Bul.
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto mb-16 leading-relaxed">
                Algoritmik gürültüyü sustur. Sensei AI, seni pasif bir tüketiciden aktif bir <span className="text-indigo-400 font-semibold">yaşam küratörüne</span> dönüştürür.
            </p>
            
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 animate-fade-in-up" style={{animationDelay: '0.3s'}}>
                <button 
                    onClick={onRegisterClick}
                    className="group relative inline-flex items-center gap-3 px-10 py-5 bg-accent hover:bg-accent-hover text-white text-lg font-bold rounded-2xl transition-all duration-300 shadow-xl shadow-accent/20 hover:shadow-accent/40 hover:-translate-y-1 overflow-hidden"
                >
                    <span className="relative z-10">Hemen Başla (Ücretsiz)</span>
                    <ArrowRight className="group-hover:translate-x-1 transition-transform relative z-10" />
                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                </button>
                <button 
                   onClick={() => setIsPromoModalOpen(true)}
                   className="inline-flex items-center gap-3 px-10 py-5 bg-slate-900 border border-indigo-500/50 text-indigo-400 font-bold rounded-2xl hover:bg-slate-800 transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_40px_rgba(99,102,241,0.6)] group"
                >
                   <div className="p-1 rounded-full bg-indigo-500/20 group-hover:bg-indigo-500 text-indigo-400 group-hover:text-white transition-colors">
                      <Play size={20} fill="currentColor" />
                   </div>
                   <span>Sensei AI'nın Vizyonunu Keşfet</span>
                </button>
            </div>
        </div>
      </section>

      {/* Philosophy Section - Glass Cards */}
      <section className="py-32 px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            
            {/* The Problem */}
            {/* The Problem */}
            <div className="p-10 rounded-[2.5rem] bg-slate-900/40 border border-white/10 backdrop-blur-md hover:bg-slate-900/60 transition-all duration-500 group/problem">
              <div className="flex items-center gap-4 mb-8 text-rose-400/80 group-hover/problem:text-rose-400 transition-colors">
                <div className="p-3 bg-rose-500/10 rounded-2xl border border-rose-500/20"><XCircle size={32} /></div>
                <h3 className="text-2xl font-bold text-slate-200">Eski Düzen</h3>
              </div>
              <ul className="space-y-6">
                {['Dikkatini dağıtan bildirimler', 'Sonsuz kaydırma döngüsünde kayboluş', 'Pasif izleyici rolü'].map((item, i) => (
                    <li key={i} className="flex items-center gap-4 text-slate-400 font-medium text-lg group-hover/problem:text-slate-300 transition-colors">
                        <span className="w-2 h-2 rounded-full bg-rose-500/40" /> {item}
                    </li>
                ))}
              </ul>
            </div>

            {/* The Solution */}
            {/* The Solution */}
            <div className="p-12 rounded-[2.5rem] bg-gradient-to-br from-indigo-900/40 to-slate-900/40 backdrop-blur-xl border border-indigo-500/30 hover:shadow-[0_0_30px_rgba(99,102,241,0.2)] transition-all duration-500 relative group overflow-hidden">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl group-hover:bg-indigo-500/30 transition-colors"></div>
              
              <div className="flex items-center gap-4 mb-8 text-indigo-400 relative z-10">
                 <div className="p-3 bg-indigo-500/20 rounded-2xl border border-indigo-500/30"><CheckCircle size={32} /></div>
                <h3 className="text-2xl font-bold text-white">Sensei AI Yöntemi</h3>
              </div>
              <ul className="space-y-6 relative z-10">
                {['Sana değer katan içerik kürasyonu', 'İlgi alanlarına özel "Bilgi Bahçeleri"', 'Aktif öğrenme ve sentezleme'].map((item, i) => (
                    <li key={i} className="flex items-center gap-4 text-slate-200 font-semibold text-lg">
                         <span className="w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.5)]" /> {item}
                    </li>
                ))}
              </ul>
            </div>

          </div>
        </div>
      </section>

      {/* How It Works - Steps */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-24">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Potansiyelini Açığa Çıkar</h2>
          <p className="text-xl text-neutral-500 max-w-2xl mx-auto">Seni tanımak, beslemek ve geliştirmek için tasarlanmış 3 aşamalı akış.</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
            {[
                { icon: Brain, title: "1. Derin Tanışma", desc: "Sadece demografik değil, entelektüel merakını ve öğrenme stilini analiz eden özel bir seans." },
                { icon: Sparkles, title: "2. Proaktif Keşif", desc: "Gürültüyü filtreler ve hedeflerine hizmet eden en kaliteli içerikleri senin için bulur." },
                { icon: Sprout, title: "3. Bilgi Bahçeleri", desc: "Öğrendiklerini kategorize eder ve kendi dijital kütüphaneni oluşturmana yardımcı olur." }
            ].map((step, i) => (
                <div key={i} className="group relative p-8 rounded-3xl bg-white border border-neutral-100 hover:border-accent/30 shadow-lg shadow-neutral-100 hover:shadow-xl hover:shadow-accent/5 transition-all duration-300 top-0 hover:-top-2">
                    <div className="w-16 h-16 bg-highlight rounded-2xl flex items-center justify-center mb-8 text-accent group-hover:scale-110 transition-transform duration-300">
                        <step.icon size={32} />
                    </div>
                    <h3 className="text-xl font-bold mb-4 text-text-main">{step.title}</h3>
                    <p className="text-neutral-500 leading-relaxed">
                        {step.desc}
                    </p>
                    
                    <div className="mt-8 flex items-center text-accent font-bold text-sm opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-10px] group-hover:translate-x-0 transition-transform">
                        Detaylı İncele <ChevronRight size={16} />
                    </div>
                </div>
            ))}
        </div>
      </section>



      {/* Testimonials Section (Social Proof) */}
      <section className="py-24 px-6 relative z-10 bg-slate-900/50 backdrop-blur-sm border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Sensei ile Dönüşenler</h2>
            <p className="text-slate-400">Farklı disiplinlerden öncülerin deneyimleri.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: "Can Y.", title: "Yazılım Geliştirici", quote: "Bilgi kirliliğinden kurtulup sadece mesleki gelişimime odaklanmamı sağladı. Bahçe sistemi tam bir oyun değiştirici." },
              { name: "Elif K.", title: "Girişimci", quote: "Pazar trendlerini takip etmek hiç bu kadar verimli olmamıştı. Her sabah hazır bir özetle güne başlamak harika." },
              { name: "Mert A.", title: "Tıp Öğrencisi", quote: "Derslerim ve ilgi alanlarım arasında kaybolmadan, merak ettiğim her şeyi derinlemesine öğrenebiliyorum." }
            ].map((t, i) => (
              <div key={i} className="p-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors backdrop-blur-md">
                <div className="flex gap-1 mb-4">
                  {[1,2,3,4,5].map(star => <div key={star} className="w-4 h-4 bg-amber-400 rounded-full shadow-[0_0_10px_rgba(251,191,36,0.5)]"></div>)}
                </div>
                <p className="text-slate-300 mb-6 italic">"{t.quote}"</p>
                <div>
                  <div className="font-bold text-white">{t.name}</div>
                  <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">{t.title}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-32 px-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
             <span className="text-accent font-bold tracking-widest text-xs uppercase mb-2 block">Yatırım</span>
             <h2 className="text-4xl md:text-5xl font-bold mb-4">Potansiyeline Yatırım Yap</h2>
             <p className="text-slate-400 max-w-xl mx-auto">Kişisel gelişim yolculuğunda sana en uygun paketi seç.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 items-center max-w-5xl mx-auto">
             {/* Free Tier */}
             <div className="p-8 rounded-3xl bg-slate-900/50 border border-white/10 text-slate-400 hover:border-white/20 transition-all">
                <h3 className="text-xl font-bold text-white mb-2">Başlangıç</h3>
                <div className="text-4xl font-bold text-white mb-6">₺0<span className="text-sm font-medium text-slate-500">/ay</span></div>
                <ul className="space-y-4 mb-8 text-sm">
                   <li className="flex items-center gap-2"><CheckCircle size={16} className="text-slate-500"/> Günlük 3 İçerik Analizi</li>
                   <li className="flex items-center gap-2"><CheckCircle size={16} className="text-slate-500"/> Temel Bahçe Görünümü</li>
                   <li className="flex items-center gap-2"><CheckCircle size={16} className="text-slate-500"/> Standart Keşif</li>
                </ul>
                <button onClick={onRegisterClick} className="w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 font-bold transition-colors">Ücretsiz Dene</button>
             </div>

             {/* Pro Tier (Highlighted) */}
             <div className="p-8 rounded-3xl bg-gradient-to-b from-indigo-900/80 to-slate-900/90 border border-indigo-500 shadow-[0_0_50px_rgba(79,70,229,0.2)] relative transform md:-translate-y-4">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-accent text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg">Önerilen</div>
                <h3 className="text-xl font-bold text-white mb-2">Sensei Pro</h3>
                <div className="text-5xl font-bold text-white mb-6">₺199<span className="text-sm font-medium text-indigo-300">/ay</span></div>
                <p className="text-indigo-200 text-sm mb-8">Sınırları kaldır ve zihnini maksimum performansa ulaştır.</p>
                <ul className="space-y-4 mb-8 text-sm text-indigo-100">
                   <li className="flex items-center gap-2"><CheckCircle size={16} className="text-accent"/> Sınırsız Yapay Zeka Analizi</li>
                   <li className="flex items-center gap-2"><CheckCircle size={16} className="text-accent"/> Gelişmiş Bahçe & İstatistikler</li>
                   <li className="flex items-center gap-2"><CheckCircle size={16} className="text-accent"/> Kişiselleştirilmiş Günlük Sentez</li>
                   <li className="flex items-center gap-2"><CheckCircle size={16} className="text-accent"/> Reklamsız Deneyim</li>
                </ul>
                <button onClick={onRegisterClick} className="w-full py-4 rounded-xl bg-accent hover:bg-accent-hover text-white font-bold shadow-lg shadow-accent/25 transition-all">Pro'ya Geç</button>
             </div>

             {/* Enterprise Tier */}
             <div className="p-8 rounded-3xl bg-slate-900/50 border border-white/10 text-slate-400 hover:border-white/20 transition-all">
                <h3 className="text-xl font-bold text-white mb-2">Takım</h3>
                <div className="text-4xl font-bold text-white mb-6">Özel<span className="text-sm font-medium text-slate-500">/yıllık</span></div>
                <ul className="space-y-4 mb-8 text-sm">
                   <li className="flex items-center gap-2"><CheckCircle size={16} className="text-slate-500"/> Tüm Pro Özellikleri</li>
                   <li className="flex items-center gap-2"><CheckCircle size={16} className="text-slate-500"/> Takım Analitiği</li>
                   <li className="flex items-center gap-2"><CheckCircle size={16} className="text-slate-500"/> Özel API Erişimi</li>
                </ul>
                <button className="w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 font-bold transition-colors">İletişime Geç</button>
             </div>
          </div>
        </div>
      </section>

      {/* Fat Footer (Site Map) */}
      <footer className="py-20 border-t border-white/5 bg-black/40 backdrop-blur-xl relative z-20">
        <div className="max-w-7xl mx-auto px-6">
           <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-16">
              
              {/* Brand Col */}
              <div className="col-span-2 md:col-span-1">
                  <div className="flex items-center gap-2 mb-6">
                      <img src="/sensei_logo.jpg" alt="Sensei AI" className="w-8 h-8 rounded-lg shadow-md" />
                      <span className="font-bold text-xl text-white">Sensei AI</span>
                  </div>
                  <p className="text-slate-500 text-sm leading-relaxed mb-6">
                      Dijital çağın gürültüsünde kaybolma. Kendi bilgi bahçeni inşa et ve zihnini özgürleştir.
                  </p>
                  <div className="flex gap-4">
                     {/* Social Placeholders */}
                     <div className="w-8 h-8 rounded bg-white/5 hover:bg-white/10 cursor-pointer transition-colors"></div>
                     <div className="w-8 h-8 rounded bg-white/5 hover:bg-white/10 cursor-pointer transition-colors"></div>
                     <div className="w-8 h-8 rounded bg-white/5 hover:bg-white/10 cursor-pointer transition-colors"></div>
                  </div>
              </div>

              {/* Links Col 1 */}
              <div>
                  <h4 className="font-bold text-white mb-6">Ürün</h4>
                  <ul className="space-y-4 text-sm text-slate-500">
                      <li><a href="#" className="hover:text-white transition-colors">Özellikler</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Fiyatlandırma</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Yol Haritası</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">SSS</a></li>
                  </ul>
              </div>

               {/* Links Col 2 */}
               <div>
                  <h4 className="font-bold text-white mb-6">Şirket</h4>
                  <ul className="space-y-4 text-sm text-slate-500">
                      <li><a href="#" className="hover:text-white transition-colors">Hakkımızda</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Kariyer</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">İletişim</a></li>
                  </ul>
              </div>

               {/* Newsletter Col */}
               <div className="col-span-2 md:col-span-1">
                   <h4 className="font-bold text-white mb-6">Bülten</h4>
                   <p className="text-slate-500 text-sm mb-4">Haftalık gelişim ipuçları için abone ol.</p>
                   <div className="flex gap-2">
                       <input type="email" placeholder="E-posta adresin" className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white w-full focus:outline-none focus:border-indigo-500 transition-colors" />
                       <button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2 text-sm font-bold transition-colors"><ArrowRight size={16}/></button>
                   </div>
               </div>

           </div>
           
           <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-600 font-medium">
               <span>&copy; {new Date().getFullYear()} Sensei AI Inc. Tüm hakları saklıdır.</span>
               <div className="flex gap-6">
                   <a href="#" className="hover:text-slate-400 transition-colors">Gizlilik Politikası</a>
                   <a href="#" className="hover:text-slate-400 transition-colors">Kullanım Şartları</a>
               </div>
           </div>
        </div>
      </footer>
      <PromoVideoModal 
        isOpen={isPromoModalOpen} 
        onClose={() => setIsPromoModalOpen(false)} 
      />
    </div>
  );
};

export default LandingPage;
