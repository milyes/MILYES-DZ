import React, { useState, useEffect, useCallback } from 'react';
import ProfileDashboard from './components/ProfileDashboard';
import LoginScreen from './components/LoginScreen';
import { Theme } from './types';
import { Terminal, Shield, Zap, LogOut, Activity } from 'lucide-react';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [theme, setTheme] = useState<Theme>('light');
  const [showTerminal, setShowTerminal] = useState(false);

  // Check auth on mount
  useEffect(() => {
    const token = localStorage.getItem('milyes_auth_token');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light-mode');
    } else {
      root.classList.remove('light-mode');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  const handleLogin = () => {
    localStorage.setItem('milyes_auth_token', 'neo_dz_secure_token_' + Date.now());
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('milyes_auth_token');
    setIsAuthenticated(false);
  };

  // Render Login Screen if not authenticated
  if (!isAuthenticated) {
    return (
      <LoginScreen 
        onLogin={handleLogin} 
        theme={theme} 
        toggleTheme={toggleTheme} 
      />
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'light' ? 'bg-white text-[#2c3e50]' : 'bg-gray-900 text-gray-100'
    }`}>
      {/* Top Bar for System Controls */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3">
        <button 
          onClick={toggleTheme}
          className="p-3 rounded-full bg-[#2c3e50] text-white shadow-xl hover:scale-110 transition-transform"
          title={theme === 'light' ? "Mode Sombre" : "Mode Clair"}
        >
          {theme === 'light' ? <Zap size={20} /> : <Activity size={20} />}
        </button>
        <button 
          onClick={handleLogout}
          className="p-3 rounded-full bg-red-600 text-white shadow-xl hover:scale-110 transition-transform"
          title="Déconnexion"
        >
          <LogOut size={20} />
        </button>
      </div>

      <ProfileDashboard />
    </div>
  );
};

export default App;
