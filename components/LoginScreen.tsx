
import React, { useEffect } from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';

interface Props {
  onInitAuth: (elementId: string) => void;
  onGuestLogin: () => void;
}

const LoginScreen: React.FC<Props> = ({ onInitAuth, onGuestLogin }) => {
  
  useEffect(() => {
    // Initialize the auth button when component mounts
    // If a Client ID exists, this will replace the button content with the Google Iframe
    onInitAuth("google-sign-in-btn");
  }, [onInitAuth]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex flex-col items-center justify-center px-6 relative overflow-hidden">
      
      {/* Decorative Elements */}
      <div className="absolute top-20 left-20 w-64 h-64 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
      <div className="absolute top-20 right-20 w-64 h-64 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-40 w-64 h-64 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

      <div className="max-w-md w-full bg-white/70 backdrop-blur-2xl rounded-[32px] shadow-[0_8px_40px_rgba(0,0,0,0.08)] border border-white/50 p-10 relative z-10 text-center animate-in fade-in zoom-in duration-500">
        
        <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-lg transform rotate-3">
                <Sparkles size={32} fill="currentColor" />
            </div>
        </div>

        <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">
          AI Interview Coach
        </h1>
        <p className="text-slate-500 mb-10 text-lg font-light leading-relaxed">
          Master your English interviews with real-time AI feedback and practice.
        </p>

        <div className="space-y-4 mb-10 text-left bg-white/60 rounded-2xl p-6 border border-white">
            <FeatureItem text="Real-time voice conversations" />
            <FeatureItem text="Instant pronunciation feedback" />
            <FeatureItem text="Personalized improvement plans" />
        </div>

        <div className="relative">
            <div id="google-sign-in-btn" className="h-12 flex items-center justify-center w-full">
                 {/* Fallback/Guest button. If Google SDK initializes, this is replaced. */}
                 <button 
                    onClick={onGuestLogin}
                    className="flex items-center justify-center gap-3 w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-medium py-3 px-4 rounded-full transition-all shadow-sm hover:shadow-md group"
                 >
                    <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
                    <span>Sign in with Google</span>
                 </button>
            </div>
        </div>

        <p className="mt-8 text-xs text-slate-400">
            By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
};

const FeatureItem: React.FC<{text: string}> = ({ text }) => (
    <div className="flex items-center gap-3 text-slate-600">
        <CheckCircle2 size={18} className="text-indigo-500 shrink-0" />
        <span className="text-sm font-medium">{text}</span>
    </div>
);

export default LoginScreen;
