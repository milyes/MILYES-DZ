import React, { useState, useEffect } from 'react';
import { Theme } from '../types';
import { Shield, Key, AlertTriangle, Cpu, Lock, Sun, Moon, Activity } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginScreenProps {
  onLogin: () => void;
  theme: Theme;
  toggleTheme: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, theme, toggleTheme }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [typedTitle, setTypedTitle] = useState('');
  
  const isLight = theme === 'light';
  const fullTitle = "Z-CORE // SECURE GATEWAY";

  // Typing effect for title
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setTypedTitle(fullTitle.substring(0, i + 1));
      i++;
      if (i === fullTitle.length) clearInterval(interval);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(false);
    setLoading(true);

    // Simulate network handshake
    setTimeout(() => {
      if (password === 'admin') { // Hardcoded password for demo
        onLogin();
      } else {
        setError(true);
        setLoading(false);
        setPassword('');
      }
    }, 800);
  };

  return (
    <div className={`flex flex-col items-center justify-center h-screen w-full relative overflow-hidden transition-colors duration-500 ${
      isLight ? 'bg-white text-[#2c3e50]' : 'bg-gray-900 text-gray-100'
    }`}>
      
      {/* Background Grid */}
      <div className={`absolute inset-0 pointer-events-none opacity-[0.03] ${
        isLight 
          ? 'bg-[linear-gradient(to_right,#2c3e50_1px,transparent_1px),linear-gradient(to_bottom,#2c3e50_1px,transparent_1px)] bg-[size:40px_40px]' 
          : 'bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:40px_40px]'
      }`} />

      {/* Theme Toggle */}
      <button 
        onClick={toggleTheme}
        className={`absolute top-6 right-6 p-3 rounded-full border transition-all z-50 ${
          isLight 
            ? 'bg-white border-gray-200 text-[#2c3e50] hover:shadow-lg' 
            : 'bg-gray-800 border-gray-700 text-gray-100 hover:bg-gray-700'
        }`}
      >
        {isLight ? <Moon size={20} /> : <Sun size={20} />}
      </button>

      {/* Main Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`relative z-10 w-full max-w-md p-10 rounded border backdrop-blur-sm transition-all duration-300 ${
          isLight 
            ? 'bg-white/90 border-gray-200 shadow-2xl' 
            : 'bg-gray-800/90 border-gray-700 shadow-2xl'
        }`}
      >
        
        {/* Header */}
        <div className="flex flex-col items-center mb-10 space-y-6">
          <div className={`p-5 rounded border-2 ${
            isLight ? 'bg-[#f0f0ff] border-[#c5c5f1] text-[#2c3e50]' : 'bg-gray-700 border-gray-600 text-gray-100'
          }`}>
            <Lock size={40} />
          </div>
          <div className="text-center">
            <h1 className="font-mono text-lg font-bold tracking-[0.2em] uppercase min-h-[1.5em]">
              {typedTitle}<span className="animate-pulse">_</span>
            </h1>
            <p className={`text-[10px] font-mono mt-2 uppercase tracking-[0.3em] ${isLight ? 'text-gray-400' : 'text-gray-500'}`}>
              Protocol d'accès haute fidélité
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-8">
          <div className="space-y-3">
            <label className={`text-[10px] font-bold tracking-[0.2em] uppercase ${isLight ? 'text-gray-500' : 'text-gray-400'}`}>
              Clé d'accès terminal
            </label>
            <div className={`flex items-center border transition-all group ${
              error 
                ? 'border-red-400 bg-red-50' 
                : (isLight 
                    ? 'border-gray-200 bg-gray-50 focus-within:border-[#c5c5f1] focus-within:bg-white' 
                    : 'border-gray-700 bg-gray-900 focus-within:border-gray-500 focus-within:bg-gray-950')
            }`}>
              <div className="p-4">
                <Key size={18} className={error ? 'text-red-500' : (isLight ? 'text-gray-400' : 'text-gray-600')} />
              </div>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Entrez: admin"
                className={`flex-1 bg-transparent border-none outline-none font-mono text-sm p-4 pl-0 ${
                  isLight ? 'text-[#2c3e50] placeholder-gray-300' : 'text-gray-100 placeholder-gray-700'
                }`}
                autoFocus
              />
            </div>
            {error && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-red-600"
              >
                <AlertTriangle size={12} />
                <span>Accès refusé: Séquence invalide.</span>
              </motion.div>
            )}
          </div>

          <button 
            type="submit"
            disabled={loading}
            className={`w-full py-4 px-6 font-bold font-mono text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] ${
              isLight 
                ? 'bg-[#2c3e50] hover:bg-black text-white shadow-lg' 
                : 'bg-white hover:bg-gray-200 text-gray-900 shadow-lg'
            }`}
          >
            {loading ? (
              <>
                <Activity className="animate-spin" size={16} />
                <span>Handshake...</span>
              </>
            ) : (
              <>
                <Shield size={16} />
                <span>Initialiser Z-CORE</span>
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className={`mt-10 pt-6 border-t text-[9px] flex justify-between font-mono uppercase tracking-widest ${
          isLight ? 'border-gray-100 text-gray-300' : 'border-gray-700 text-gray-600'
        }`}>
          <span>Status: {loading ? 'Injection...' : 'En attente'}</span>
          <span>v9.2.0 // H202.Ia</span>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginScreen;
