
import React, { useState, useRef, useCallback } from 'react';
import { Mic, Clock, ArrowRight, SlidersHorizontal, BarChart2 } from 'lucide-react';
import Header from './components/Header';
import ActionCard from './components/ActionCard';
import VoiceSessionOverlay from './components/VoiceSessionOverlay';
import InterviewCustomization from './components/InterviewCustomization';
import SessionHistory from './components/SessionHistory';
import SessionReport from './components/SessionReport';
import LoginScreen from './components/LoginScreen';
import { useLiveSession, InterviewConfig, TranscriptItem } from './hooks/useLiveSession';
import { useInterviewStats, SessionFeedback } from './hooks/useInterviewStats';
import { saveAudioBlob } from './utils/storageUtils';
import { useAuth } from './hooks/useAuth';

type View = 'dashboard' | 'customization' | 'history' | 'report';

const App: React.FC = () => {
  const [view, setView] = useState<View>('dashboard');
  const [activeSession, setActiveSession] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  
  // Auth Hook
  const { user, isLoading: isAuthLoading, logout, initGoogleAuth, loginAsGuest } = useAuth();

  // References for session tracking
  const sessionStartTimeRef = useRef<number>(0);
  const currentConfigRef = useRef<InterviewConfig | undefined>(undefined);
  const [sessionStartTime, setSessionStartTime] = useState<number>(0);
  
  // Stats Hook
  const { stats, sessions, isLoading: statsLoading, error: statsError, fetchStats, addSession, getSessionById } = useInterviewStats();

  // Helper to generate realistic-looking mock feedback based on score
  const generateMockFeedback = (score: number): SessionFeedback => {
    if (score >= 8) {
      return {
        fluency_score: Number((score - 0.5).toFixed(1)),
        vocabulary_score: Number((score + 0.2).toFixed(1)),
        strengths: ["Excellent pacing and confidence.", "Used industry-specific terminology effectively.", "Clear and concise answers."],
        improvements: ["Could expand slightly more on complex technical questions.", "Watch out for minor filler words in transition."],
        overall_comment: "Outstanding performance. You demonstrated strong domain knowledge and communicated clearly. You are very close to being ready for a senior role."
      };
    } else if (score >= 6) {
      return {
        fluency_score: Number((score + 0.5).toFixed(1)),
        vocabulary_score: Number((score - 0.5).toFixed(1)),
        strengths: ["Good general communication style.", "Understood the core of the questions.", "Friendly and professional tone."],
        improvements: ["Structure your answers using the STAR method.", "Avoid repeating the question before answering.", "Work on reducing pauses between sentences."],
        overall_comment: "Solid effort. You have the basics down, but need to polish your answer structure to sound more authoritative."
      };
    } else {
      return {
        fluency_score: Number((score + 1).toFixed(1)),
        vocabulary_score: Number((score).toFixed(1)),
        strengths: ["Polite and enthusiastic.", "Clear voice projection."],
        improvements: ["Frequent hesitations disrupted the flow.", "Need to be more direct in your answers.", "Practice specific scenarios to build confidence."],
        overall_comment: "A good starting point. Focus on building confidence and reducing hesitation. Practice common questions to improve your fluidity."
      };
    }
  };

  // Callback to handle recording completion
  const handleRecordingComplete = useCallback(async (audioBlob: Blob, transcript: TranscriptItem[]) => {
    console.log("Session recording complete, size:", audioBlob.size);
    console.log("Transcript length:", transcript.length);
    
    // Calculate session details
    const durationMs = Date.now() - sessionStartTimeRef.current;
    const durationMinutes = Math.max(1, Math.round(durationMs / 60000)); 
    
    // Generate mock score
    const mockScore = Number((Math.random() * (9.5 - 6.0) + 6.0).toFixed(1));
    
    const role = currentConfigRef.current?.role || 'General Practice';
    const difficulty = currentConfigRef.current?.difficulty || 'Standard';
    const sessionDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    
    const sessionId = Date.now().toString();

    // 1. Save Audio to IDB
    try {
        await saveAudioBlob(sessionId, audioBlob);
    } catch (e) {
        console.error("Failed to save audio", e);
    }

    // 2. Generate Mock Feedback based on the score
    const feedback = generateMockFeedback(mockScore);

    // 3. Save Metadata to LocalStorage
    const newSessionData = {
      id: sessionId,
      date: sessionDate,
      role: role,
      interviewer_type: difficulty,
      duration_minutes: durationMinutes,
      overall_score: mockScore,
      transcript: transcript,
      feedback: feedback
    };

    addSession(newSessionData);
    
    // 4. Navigate to Report View
    setSelectedSessionId(sessionId);
    setView('report');

  }, [addSession]);

  // Live Session Hook
  const { connect, disconnect, isConnected, isSpeaking, volume, error } = useLiveSession({
    onSessionEnd: handleRecordingComplete
  });

  const handleStartSession = async (config?: InterviewConfig) => {
    // Default to 15 minutes if not specified (Quick Start)
    const finalConfig = {
        ...config,
        durationMinutes: config?.durationMinutes || 15
    };
    currentConfigRef.current = finalConfig;
    
    const now = Date.now();
    sessionStartTimeRef.current = now;
    setSessionStartTime(now);
    
    setActiveSession(true);
    await connect(finalConfig);
  };

  const handleEndSession = () => {
    disconnect(); 
    setActiveSession(false);
  };

  const handleShowHistory = () => {
    setView('history');
    fetchStats(); 
  };

  const handleSessionClick = (id: string) => {
    setSelectedSessionId(id);
    setView('report');
  };

  const renderContent = () => {
    switch (view) {
      case 'report':
        const session = getSessionById(selectedSessionId || '');
        if (!session) {
            // Fallback if not found
            return (
                <div className="text-center mt-20">
                    <p>Session not found.</p>
                    <button onClick={() => setView('history')} className="text-indigo-600 mt-4">Back to History</button>
                </div>
            );
        }
        return (
            <SessionReport 
                session={session} 
                onBack={() => setView('history')} 
            />
        );

      case 'customization':
        return (
          <InterviewCustomization 
            onBack={() => setView('dashboard')}
            onStart={(config) => {
              setView('dashboard'); 
              handleStartSession(config);
            }}
          />
        );

      case 'history':
        return (
          <SessionHistory 
            sessions={sessions}
            stats={stats}
            isLoading={statsLoading}
            error={statsError}
            onBack={() => setView('dashboard')}
            onSessionClick={handleSessionClick}
          />
        );

      case 'dashboard':
      default:
        return (
          <>
            <div className="text-center mb-16 max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-700">
              <h2 className="text-indigo-600 font-medium mb-3 tracking-wide text-sm uppercase">AI Interview Coach</h2>
              <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight tracking-tight">
                Hi {user?.name?.split(' ')[0] || 'there'}, ready to ace<br/> your next interview?
              </h1>
              <p className="text-lg md:text-xl text-slate-600 font-light">
                Choose a practice mode below or start a voice session immediately.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mb-20 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-150">
              <ActionCard 
                icon={<Mic size={24} />}
                title="Simulate Interview"
                description="Quick start: Practice generic English conversation with AI in real-time."
                onClick={() => handleStartSession()}
              />
               <ActionCard 
                icon={<SlidersHorizontal size={24} />}
                title="Customize Session"
                description="Choose industry, job role, duration, and difficulty for a tailored practice session."
                onClick={() => setView('customization')}
              />
              <ActionCard 
                icon={<BarChart2 size={24} />}
                title="Review Progress"
                description="View your performance stats, listen to past recordings, and see feedback."
                onClick={handleShowHistory}
              />
            </div>

            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-2xl px-6 z-40 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
              <div className="bg-white/80 backdrop-blur-lg rounded-[40px] p-2 pr-3 shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-white/50 flex items-center gap-3 transition-all hover:shadow-[0_12px_40px_rgba(0,0,0,0.15)] group">
                
                <button 
                    onClick={() => handleStartSession()}
                    className="w-12 h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-105 shrink-0"
                    aria-label="Start voice session"
                >
                    <Mic size={20} />
                </button>
                
                <input 
                  type="text" 
                  placeholder="Ask anything or say 'Start interview'..."
                  className="flex-1 bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 text-lg h-12 px-2"
                />
                
                <button 
                    className="w-10 h-10 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full flex items-center justify-center transition-colors shrink-0"
                    aria-label="Send message"
                >
                    <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </>
        );
    }
  };

  if (isAuthLoading) {
      return <div className="min-h-screen w-full flex items-center justify-center bg-indigo-50"></div>;
  }

  if (!user) {
      return <LoginScreen onInitAuth={initGoogleAuth} onGuestLogin={loginAsGuest} />;
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#E8E3FF] to-[#FFE9E9] text-[#1C1C1E] selection:bg-indigo-200 selection:text-indigo-900 font-sans overflow-x-hidden">
      
      <Header user={user} onLogout={logout} />

      <main className="relative w-full max-w-7xl mx-auto px-6 pt-32 pb-24 flex flex-col items-center min-h-[90vh] justify-center">
        {renderContent()}
      </main>

      <VoiceSessionOverlay 
        isOpen={activeSession}
        onClose={handleEndSession}
        isSpeaking={isSpeaking}
        volume={volume}
        error={error}
        sessionStartTime={sessionStartTime}
        totalDurationMinutes={currentConfigRef.current?.durationMinutes || 15}
      />

    </div>
  );
};

export default App;
