import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Users, Shirt, Trophy, Download, LogIn, LogOut } from 'lucide-react';
import { clsx } from 'clsx';
import { useStore } from '../store/useStore';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import AdminLoginModal from './AdminLoginModal';

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const { isAdmin } = useStore();

  useEffect(() => {
    const handler = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const navItems = [
    { name: 'Início', path: '/', icon: Home },
    { name: 'Jogadores', path: '/players', icon: Users },
    { name: 'Escalação', path: '/lineup', icon: Shirt },
    { name: 'Camp.', path: '/championship', icon: Trophy },
    { name: 'Instalar', path: '/install', icon: Download },
  ];

  return (
    <div className="min-h-screen bg-dark-bg text-gray-900 flex flex-col">
      {/* Header */}
      <header className="bg-black p-4 shadow-md flex items-center justify-between sticky top-0 z-50 text-white relative border-b border-gray-800">
        <h1 className="text-2xl font-display italic tracking-wider flex items-center gap-2 uppercase">
          <span className="text-yellow-accent">⚽</span> JUVENTUDE F.C
        </h1>
        <div className="flex items-center gap-2">
          {isAdmin ? (
            <button 
              onClick={() => signOut(auth)} 
              className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
              title="Sair (Admin)"
            >
              <LogOut size={20} className="text-white" />
            </button>
          ) : (
            <button 
              onClick={() => setShowLogin(true)} 
              className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
              title="Acesso Admin"
            >
              <LogIn size={20} className="text-white" />
            </button>
          )}
          {deferredPrompt && (
            <button 
              onClick={handleInstall} 
              className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
              title="Instalar App"
            >
              <Download size={20} className="text-white" />
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 pb-24 overflow-y-auto">
        {children}
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around items-center p-2 z-50 md:hidden pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={clsx(
                'flex flex-col items-center justify-center p-2 rounded-lg transition-colors w-16',
                isActive ? 'text-black' : 'text-gray-400 hover:text-black'
              )}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] mt-1 font-bold uppercase tracking-widest">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sidebar (Desktop) - Hidden on Mobile */}
      <nav className="hidden md:flex fixed left-0 top-[68px] bottom-0 w-64 bg-white border-r border-gray-200 flex-col p-4 shadow-lg justify-between">
        <div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={clsx(
                  'flex items-center gap-3 p-3 rounded-xl transition-all mb-2 uppercase tracking-widest text-sm font-bold',
                  isActive ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-100 hover:text-black'
                )}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
        
        <div className="pt-4 border-t border-gray-200">
          {isAdmin ? (
            <button 
              onClick={() => signOut(auth)} 
              className="flex items-center gap-3 p-3 w-full rounded-xl transition-all text-red-600 hover:bg-red-50"
            >
              <LogOut size={20} />
              <span className="font-medium">Sair (Admin)</span>
            </button>
          ) : (
            <button 
              onClick={() => setShowLogin(true)} 
              className="flex items-center gap-3 p-3 w-full rounded-xl transition-all text-gray-600 hover:bg-gray-50"
            >
              <LogIn size={20} />
              <span className="font-medium">Acesso Admin</span>
            </button>
          )}
        </div>
      </nav>

      {showLogin && <AdminLoginModal onClose={() => setShowLogin(false)} />}
    </div>
  );
}
