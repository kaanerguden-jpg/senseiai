import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, User, CheckCircle, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = ({ onBack, onLoginSuccess, onRegisterClick }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      onLoginSuccess();
    } catch (err) {
      console.error(err);
      if (err.message.includes('user-not-found') || err.message.includes('invalid-credential')) {
        setError("E-posta veya şifre hatalı.");
      } else if (err.message.includes('too-many-requests')) {
          setError("Çok fazla başarısız deneme. Lütfen biraz bekle.");
      } else {
        setError("Giriş yapılamadı. Bağlantını kontrol et.");
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-6 relative overflow-hidden">
        {/* Background Decorations */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
             <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[100px] animate-float"></div>
             <div className="absolute top-[20%] -left-[10%] w-[40%] h-[40%] bg-sky-500/10 rounded-full blur-[100px] animate-float" style={{animationDelay: '2s'}}></div>
             <div className="absolute bottom-0 right-0 w-[60%] h-[40%] bg-indigo-500/5 rounded-full blur-[120px]"></div>
        </div>

      <div className="glass w-full max-w-md rounded-[2rem] shadow-2xl p-8 md:p-10 relative z-10 animate-fade-in-up">
        
        <button 
          onClick={onBack}
          className="absolute top-6 left-6 text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="text-center mb-8 mt-4">
           <div className="w-20 h-20 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-2xl mx-auto flex items-center justify-center text-white mb-6 shadow-xl shadow-indigo-500/20 rotate-3 hover:rotate-6 transition-transform duration-300">
             <User size={40} />
           </div>
           <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Tekrar Hoşgeldin</h2>
           <p className="text-slate-500 dark:text-slate-400">Kaldığın yerden devam etmeye hazırsın.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 ml-1">E-posta</label>
            <input 
              type="email" 
              required
              className="w-full px-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 focus:border-accent focus:ring-4 focus:ring-accent/10 outline-none transition-all text-slate-800 dark:text-white placeholder:text-slate-400"
              placeholder="deniz@ornek.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 ml-1">Şifre</label>
            <input 
              type="password" 
              required
              className="w-full px-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 focus:border-accent focus:ring-4 focus:ring-accent/10 outline-none transition-all text-slate-800 dark:text-white placeholder:text-slate-400"
              placeholder="******"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-sm flex items-center gap-3 animate-pulse">
                <AlertCircle size={18} /> {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-accent hover:bg-accent-hover text-white rounded-xl font-bold text-lg shadow-xl shadow-accent/20 transition-all hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 mt-4"
          >
            {loading ? <Loader2 className="animate-spin"/> : 'Giriş Yap'}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 text-center">
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-3">Hesabın yok mu?</p>
            <button 
                onClick={onRegisterClick}
                className="text-accent font-bold hover:text-accent-hover transition-colors flex items-center justify-center gap-2 mx-auto group"
            >
                Hemen bir Sensei hesabı oluştur <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform"/>
            </button>
        </div>

      </div>
    </div>
  );
};

export default Login;
