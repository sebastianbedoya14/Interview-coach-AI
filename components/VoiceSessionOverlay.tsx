
import React, { useState, useEffect } from 'react';
import { Mic, MicOff, X, BarChart2, Clock } from 'lucide-react';

interface VoiceSessionOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  isSpeaking: boolean; // AI is speaking
  volume: number; // User volume for visualizer
  error: string | null;
  sessionStartTime: number;
  totalDurationMinutes: number;
}

const VoiceSessionOverlay: React.FC<VoiceSessionOverlayProps> = ({ 
  isOpen, 
  onClose, 
  isSpeaking, 
  volume,
  error,
  sessionStartTime,
  totalDurationMinutes
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!isOpen || !sessionStartTime) {
        setElapsedSeconds(0);
        return;
    }

    const interval = setInterval(() => {
        const seconds = Math.floor((Date.now() - sessionStartTime) / 1000);
        setElapsedSeconds(seconds);
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, sessionStartTime]);

  if (!isOpen) return null;

  // Calculate Progress
  const totalSeconds = totalDurationMinutes * 60;
  const progressPercentage = Math.min(100, (elapsedSeconds / totalSeconds) * 100);
  
  // Format Time mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Create a dynamic visualizer ring scale based on volume
  const ringScale = 1 + Math.min(volume * 2, 0.5);
  const ringOpacity = Math.min(volume * 2, 0.6);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-md transition-opacity duration-500 animate-in fade-in">
        <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors z-20"
        >
            <X size={24} />
        </button>

        <div className="flex flex-col items-center justify-center text-center max-w-md px-4 w-full">
            
            {/* Progress Bar */}
            <div className="w-full max-w-xs mb-8">
                <div className="flex justify-between text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">
                    <span>Session Progress</span>
                    <span>{formatTime(elapsedSeconds)} / {totalDurationMinutes}:00</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-indigo-500 transition-all duration-1000 ease-linear"
                        style={{ width: `${progressPercentage}%` }}
                    />
                </div>
            </div>

            {/* Status Pill */}
            <div className="mb-12 px-4 py-1.5 bg-white border border-indigo-100 rounded-full shadow-sm flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${error ? 'bg-red-500' : 'bg-green-500 animate-pulse'}`}></div>
                <span className="text-xs font-medium text-indigo-900 uppercase tracking-wider">
                    {error ? 'Error' : (isSpeaking ? 'Coach is speaking...' : 'Listening...')}
                </span>
            </div>

            {/* Main Visualizer */}
            <div className="relative w-48 h-48 flex items-center justify-center mb-12">
                {/* Glowing Rings for User Audio */}
                <div 
                    className="absolute inset-0 rounded-full bg-indigo-500 blur-2xl transition-all duration-100 ease-out"
                    style={{ 
                        transform: `scale(${ringScale})`, 
                        opacity: ringOpacity 
                    }}
                />
                <div 
                    className="absolute inset-0 rounded-full border-2 border-indigo-200 transition-all duration-100 ease-out"
                    style={{ transform: `scale(${ringScale + 0.1})` }}
                />
                
                {/* AI Speaking Waveform Animation (Simplified as pulsing center) */}
                <div 
                  className={`relative w-32 h-32 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full shadow-2xl flex items-center justify-center text-white transition-transform duration-300 ${isSpeaking ? 'scale-110' : 'scale-100'}`}
                >
                    {isSpeaking ? (
                        <div className="flex items-center gap-1">
                           <span className="block w-1.5 h-8 bg-white/80 rounded-full animate-[bounce_1s_infinite_0ms]"></span>
                           <span className="block w-1.5 h-12 bg-white/80 rounded-full animate-[bounce_1s_infinite_100ms]"></span>
                           <span className="block w-1.5 h-8 bg-white/80 rounded-full animate-[bounce_1s_infinite_200ms]"></span>
                        </div>
                    ) : (
                        <Mic size={48} />
                    )}
                </div>
            </div>

            <h2 className="text-3xl font-semibold text-slate-900 mb-4">
                {isSpeaking ? "Listening..." : "Go ahead, I'm listening"}
            </h2>
            <p className="text-slate-500 font-light text-lg mb-8">
                {error || "Speak naturally. Tap the close button to end the session."}
            </p>

            <div className="flex gap-4">
                 {/* Optional Controls */}
                 <button 
                    onClick={onClose}
                    className="px-8 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-medium transition-colors flex items-center gap-2"
                 >
                    <MicOff size={18} />
                    End Session
                 </button>
            </div>
        </div>
    </div>
  );
};

export default VoiceSessionOverlay;
