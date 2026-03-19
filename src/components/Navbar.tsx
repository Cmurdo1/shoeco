import { Link, useLocation } from 'react-router-dom';
import { auth } from '../firebase';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { useAuthState } from 'react-firebase-hooks/auth';
import { Footprints, ShoppingBag, Palette, User, LogOut, LogIn, Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const [user] = useAuthState(auth);
  const location = useLocation();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDark(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
      setIsDark(true);
    }
  };

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleLogout = () => signOut(auth);

  const navItems = [
    { name: 'Studio', path: '/studio', icon: Palette },
    { name: 'Marketplace', path: '/marketplace', icon: ShoppingBag },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#FDFCF9]/80 dark:bg-[#0A0A0A]/80 backdrop-blur-md border-b border-black/10 dark:border-white/10">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex justify-between h-20 items-center">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 bg-black dark:bg-white rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform">
              <Footprints className="text-white dark:text-black w-6 h-6" />
            </div>
            <span className="text-xl font-black tracking-tighter uppercase dark:text-white">SoleCraft</span>
          </Link>

          <div className="hidden md:flex items-center space-x-12">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`text-[10px] font-black uppercase tracking-[0.3em] transition-all hover:text-black dark:hover:text-white ${
                  location.pathname === item.path ? 'text-black dark:text-white' : 'text-zinc-400 dark:text-zinc-500'
                }`}
              >
                <span>{item.name}</span>
              </Link>
            ))}
          </div>

          <div className="flex items-center space-x-6">
            <button
              onClick={toggleTheme}
              className="p-2 text-zinc-400 hover:text-black dark:hover:text-white transition-colors"
              title="Toggle Theme"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            {user ? (
              <div className="flex items-center space-x-6">
                <Link to="/profile" className="flex items-center space-x-3 group">
                  <div className="text-right hidden sm:block">
                    <div className="text-[10px] font-black uppercase tracking-widest leading-none mb-1 dark:text-white">Account</div>
                    <div className="text-xs font-serif italic text-zinc-400 leading-none">{user.displayName?.split(' ')[0]}</div>
                  </div>
                  <img
                    src={user.photoURL || ''}
                    alt={user.displayName || ''}
                    className="w-10 h-10 rounded-full border border-black/10 dark:border-white/10 group-hover:scale-110 transition-transform"
                    referrerPolicy="no-referrer"
                  />
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 text-zinc-300 dark:text-zinc-600 hover:text-black dark:hover:text-white transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="text-[10px] font-black uppercase tracking-[0.2em] bg-black dark:bg-white text-white dark:text-black px-6 py-3 rounded-full hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all active:scale-95"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
