
import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, CheckCircle, AlertTriangle, MessageSquare, Award, Activity, BookOpen, Play, Pause, Volume2, Calendar, Clock, User } from 'lucide-react';
import { SessionStat } from '../hooks/useInterviewStats';
import { getAudioBlob } from '../utils/storageUtils';

interface Props {
  session: SessionStat;
  onBack: () => void;
}

type Tab = 'analysis' | 'transcript';

const SessionReport: React.FC<Props> = ({ session, onBack }) => {
  const [activeTab, setActiveTab] = useState<Tab>('analysis');
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load audio when component mounts
  useEffect(() => {
    const loadAudio = async () => {
      setIsLoadingAudio(true);
      try {
        const blob = await getAudioBlob(session.id);
        if (blob) {
          const url = URL.createObjectURL(blob);
          setAudioUrl(url);
        }
      } catch (error) {
        console.error("Failed to load audio", error);
      } finally {
        setIsLoadingAudio(false);
      }
    };
    loadAudio();

    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [session.id]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="w-full max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700 pb-24">
      
      {/* Hidden Audio Element */}
      {audioUrl && (
        <audio 
          ref={audioRef} 
          src={audioUrl} 
          onEnded={() => setIsPlaying(false)} 
          onError={() => setIsPlaying(false)}
        />
      )}

      {/* Navigation */}
      <button 
        onClick={onBack}
        className="mb-6 flex items-center text-slate-500 hover:text-indigo-600 transition-colors gap-2 group"
      >
        <div className="p-1 rounded-full bg-slate-100 group-hover:bg-indigo-100 transition-colors">
             <ArrowLeft size={16} />
        </div>
        <span className="font-medium">Back to History</span>
      </button>

      {/* Hero / Header Section */}
      <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100 mb-8 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between gap-8">
            
            {/* Left: Title and Metadata */}
            <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                    <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider">
                        {session.interviewer_type}
                    </span>
                    <span className="text-slate-400 text-sm flex items-center gap-1">
                        <Calendar size={14} /> {session.date}
                    </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-tight">
                    {session.role}
                </h1>
                <div className="flex items-center gap-6 text-slate-500">
                    <div className="flex items-center gap-2">
                        <Clock size={18} />
                        <span>{session.duration_minutes} min duration</span>
                    </div>
                    <div className="flex items-center gap-2">
                         <User size={18} />
                         <span>Practice Interview</span>
                    </div>
                </div>
            </div>

            {/* Right: Audio Player & Score */}
            <div className="flex flex-col items-start md:items-end gap-6">
                {/* Score Badge */}
                <div className="flex items-center gap-4 bg-slate-50 rounded-2xl p-2 pr-6 border border-slate-100">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-xl font-bold text-white shadow-lg ${
                        session.overall_score >= 8 ? 'bg-emerald-500 shadow-emerald-200' :
                        session.overall_score >= 6 ? 'bg-amber-500 shadow-amber-200' : 'bg-rose-500 shadow-rose-200'
                    }`}>
                        {session.overall_score}
                    </div>
                    <div>
                        <div className="text-sm font-bold text-slate-900 uppercase tracking-wide">Overall Score</div>
                        <div className="text-xs text-slate-500">out of 10.0</div>
                    </div>
                </div>

                {/* Play Button */}
                <button 
                    onClick={togglePlay}
                    disabled={!audioUrl || isLoadingAudio}
                    className={`flex items-center gap-3 px-6 py-3 rounded-full font-semibold transition-all shadow-lg hover:scale-105 active:scale-95 ${
                        isPlaying 
                        ? 'bg-slate-900 text-white hover:bg-slate-800' 
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    {isLoadingAudio ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : isPlaying ? (
                        <>
                            <Pause size={20} fill="currentColor" />
                            <span>Pause Session</span>
                        </>
                    ) : (
                        <>
                            <Play size={20} fill="currentColor" />
                            <span>Play Recording</span>
                        </>
                    )}
                </button>
            </div>
        </div>
        
        {/* Decorative bg blob */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-full blur-3xl -z-0 opacity-70 pointer-events-none"></div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100 w-full md:w-fit mb-8 mx-auto md:mx-0">
        <button 
            onClick={() => setActiveTab('analysis')}
            className={`flex-1 md:flex-none px-8 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'analysis' 
                ? 'bg-slate-900 text-white shadow-md' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
        >
            Analysis & Feedback
        </button>
        <button 
            onClick={() => setActiveTab('transcript')}
            className={`flex-1 md:flex-none px-8 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'transcript' 
                ? 'bg-slate-900 text-white shadow-md' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
        >
            Read Transcript
        </button>
      </div>

      {/* Content */}
      {activeTab === 'analysis' ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            
            {/* Scores Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-[24px] p-8 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600"><Activity size={22} /></div>
                        <h3 className="font-bold text-lg text-slate-900">Fluency & Pace</h3>
                    </div>
                    <div className="flex items-end gap-2 mb-3">
                        <span className="text-5xl font-bold text-slate-900 tracking-tight">{session.feedback?.fluency_score || 0}</span>
                        <span className="text-slate-400 mb-1.5 font-medium">/10</span>
                    </div>
                    <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mb-4">
                        <div className="bg-blue-500 h-full rounded-full transition-all duration-1000" style={{ width: `${(session.feedback?.fluency_score || 0) * 10}%` }}></div>
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                        Evaluates how naturally you spoke, your pacing, and the absence of filler words.
                    </p>
                </div>

                <div className="bg-white rounded-[24px] p-8 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-purple-50 p-2.5 rounded-xl text-purple-600"><BookOpen size={22} /></div>
                        <h3 className="font-bold text-lg text-slate-900">Vocabulary & Grammar</h3>
                    </div>
                    <div className="flex items-end gap-2 mb-3">
                        <span className="text-5xl font-bold text-slate-900 tracking-tight">{session.feedback?.vocabulary_score || 0}</span>
                        <span className="text-slate-400 mb-1.5 font-medium">/10</span>
                    </div>
                    <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mb-4">
                        <div className="bg-purple-500 h-full rounded-full transition-all duration-1000" style={{ width: `${(session.feedback?.vocabulary_score || 0) * 10}%` }}></div>
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                        Assesses the variety of words used, professional tone, and grammatical accuracy.
                    </p>
                </div>
            </div>

            {/* General Feedback */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[24px] p-8 text-white shadow-xl shadow-indigo-200">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Award size={24} className="text-yellow-300" /> 
                    Coach's Summary
                </h3>
                <p className="text-indigo-50 text-lg leading-relaxed font-light">
                    "{session.feedback?.overall_comment || "Great effort on this session. Continue practicing to improve your score."}"
                </p>
            </div>

            {/* Strengths & Improvements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-emerald-50/60 rounded-[24px] p-8 border border-emerald-100">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-emerald-100 p-2 rounded-full">
                             <CheckCircle className="text-emerald-600" size={20} />
                        </div>
                        <h3 className="text-lg font-bold text-emerald-900">Top Strengths</h3>
                    </div>
                    <ul className="space-y-4">
                        {session.feedback?.strengths?.map((point, idx) => (
                            <li key={idx} className="flex items-start gap-3 text-slate-700">
                                <span className="mt-2 w-1.5 h-1.5 bg-emerald-500 rounded-full shrink-0"></span>
                                <span className="leading-relaxed">{point}</span>
                            </li>
                        )) || <li className="text-slate-500 italic">No specific strengths recorded.</li>}
                    </ul>
                </div>

                <div className="bg-amber-50/60 rounded-[24px] p-8 border border-amber-100">
                    <div className="flex items-center gap-3 mb-6">
                         <div className="bg-amber-100 p-2 rounded-full">
                            <AlertTriangle className="text-amber-600" size={20} />
                         </div>
                        <h3 className="text-lg font-bold text-amber-900">Focus Areas</h3>
                    </div>
                     <ul className="space-y-4">
                        {session.feedback?.improvements?.map((point, idx) => (
                            <li key={idx} className="flex items-start gap-3 text-slate-700">
                                <span className="mt-2 w-1.5 h-1.5 bg-amber-500 rounded-full shrink-0"></span>
                                <span className="leading-relaxed">{point}</span>
                            </li>
                        )) || <li className="text-slate-500 italic">No specific improvements recorded.</li>}
                    </ul>
                </div>
            </div>
          </div>
      ) : (
          <div className="bg-white rounded-[24px] p-8 md:p-12 border border-slate-100 shadow-sm min-h-[500px] animate-in fade-in slide-in-from-bottom-2 duration-500">
             {session.transcript && session.transcript.length > 0 ? (
                 <div className="max-w-3xl mx-auto space-y-8">
                    <h3 className="text-2xl font-serif font-bold text-slate-900 border-b pb-4 mb-8">Interview Transcript</h3>
                    {session.transcript.map((turn, idx) => (
                        <div key={idx} className="group">
                            <div className="flex items-baseline gap-4 mb-2">
                                <span className={`text-sm font-bold uppercase tracking-wider ${
                                    turn.speaker === 'user' ? 'text-indigo-600' : 'text-slate-900'
                                }`}>
                                    {turn.speaker === 'user' ? 'Candidate (You)' : 'Interviewer'}
                                </span>
                                <span className="text-xs text-slate-400 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                                    {new Date(turn.timestamp).toLocaleTimeString([], {minute:'2-digit', second:'2-digit'})}
                                </span>
                            </div>
                            <p className={`text-lg leading-8 ${
                                turn.speaker === 'user' ? 'text-slate-800' : 'text-slate-600 font-serif italic'
                            }`}>
                                {turn.text}
                            </p>
                        </div>
                    ))}
                    
                    <div className="border-t pt-8 mt-12 text-center text-slate-400 text-sm italic">
                        End of transcript
                    </div>
                 </div>
             ) : (
                 <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                     <BookOpen size={48} className="mb-4 opacity-20" />
                     <p>No transcript available for this session.</p>
                 </div>
             )}
          </div>
      )}
    </div>
  );
};

export default SessionReport;
