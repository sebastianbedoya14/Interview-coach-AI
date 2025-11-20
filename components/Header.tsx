
import React, { useState } from 'react';
import { User, LogOut, Sparkles } from 'lucide-react';
import { UserProfile } from '../hooks/useAuth';

interface Props {
  user: UserProfile | null;
  onLogout: () => void;
}

const Header: React.FC<Props> = ({ user, onLogout }) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <header className="fixed top-0 w-full flex items-center justify-between px-6 py-4 z-50 pointer-events-none">
      <div className="flex items-center gap-2 pointer-events-auto cursor-pointer">
        <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
            <Sparkles size={18} fill="currentColor" />
        </div>
        <span className="font-semibold text-slate-800 text-lg tracking-tight">AI Interview Coach</span>
      </div>
      
      <div className="flex items-center gap-4 pointer-events-auto relative">
        {user && (
            <div className="relative">
                <button 
                    onClick={() => setShowMenu(!showMenu)}
                    className="flex items-center gap-2 hover:bg-white/50 pl-2 pr-1.5 py-1.5 rounded-full transition-colors duration-200 bg-white/30 backdrop-blur-sm border border-white/20"
                >
                    <span className="text-sm font-medium text-slate-700 hidden sm:block">{user.name}</span>
                    {user.picture ? (
                        <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full object-cover border border-white shadow-sm" />
                    ) : (
                        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white shadow-sm font-bold text-sm border border-white/50">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                    )}
                </button>

                {showMenu && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)}></div>
                        <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-50 animate-in fade-in slide-in-from-top-2">
                            <div className="px-4 py-3 border-b border-slate-100">
                                <p className="text-sm font-medium text-slate-900 truncate">{user.name}</p>
                                <p className="text-xs text-slate-500 truncate">{user.email}</p>
                            </div>
                            <button 
                                onClick={() => {
                                    onLogout();
                                    setShowMenu(false);
                                }}
                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                            >
                                <LogOut size={14} />
                                Sign out
                            </button>
                        </div>
                    </>
                )}
            </div>
        )}
      </div>
    </header>
  );
};

export default Header;
