
import React from 'react';
import { ArrowLeft, Clock, Calendar, User, Star, ChevronRight, Mic, Award, AlertCircle, BarChart2 } from 'lucide-react';
import { SessionStat, StatsResponse } from '../hooks/useInterviewStats';

interface Props {
  sessions: SessionStat[];
  stats: StatsResponse | null;
  isLoading: boolean;
  error: string | null;
  onBack: () => void;
  onSessionClick: (sessionId: string) => void;
}

const SessionHistory: React.FC<Props> = ({ sessions, stats, isLoading, error, onBack, onSessionClick }) => {

  // Loading State
  if (isLoading) {
    return (
      <div className="w-full max-w-4xl mx-auto min-h-[60vh] flex flex-col items-center justify-center animate-in fade-in duration-500">
        <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-6"></div>
        <p className="text-slate-500 font-medium">Loading your history...</p>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="w-full max-w-4xl mx-auto min-h-[60vh] flex flex-col items-center justify-center animate-in fade-in">
        <div className="p-4 bg-red-50 rounded-full mb-4 text-red-500">
            <AlertCircle size={32} />
        </div>
        <h3 className="text-xl font-semibold text-slate-900 mb-2">Unable to load history</h3>
        <p className="text-slate-500 mb-6">{error}</p>
        <button onClick={onBack} className="text-indigo-600 font-medium hover:underline">
            Go back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700 pb-20">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button 
            onClick={onBack}
            className="p-2 hover:bg-white/50 rounded-full transition-colors text-slate-600 group"
        >
            <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
        </button>
        <div>
            <h1 className="text-3xl font-bold text-slate-900">Your Progress</h1>
            <p className="text-slate-500">Review your stats and past interview sessions.</p>
        </div>
      </div>

      {/* Analytics Summary Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <StatCard 
                icon={<Mic size={24} />}
                label="Total Sessions"
                value={stats.total_sessions}
                color="bg-blue-50 text-blue-600"
            />
            <StatCard 
                icon={<Clock size={24} />}
                label="Minutes Practiced"
                value={stats.total_minutes_practiced}
                subValue="mins"
                color="bg-purple-50 text-purple-600"
            />
            <StatCard 
                icon={<Award size={24} />}
                label="Avg. Score"
                value={stats.average_overall_score}
                subValue="/10"
                color="bg-amber-50 text-amber-600"
            />
        </div>
      )}

      <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
        <Calendar size={20} className="text-indigo-600"/>
        Session History
      </h2>

      {sessions.length === 0 ? (
        <div className="bg-white/60 backdrop-blur-sm rounded-[32px] p-12 text-center shadow-sm border border-white/50 flex flex-col items-center justify-center min-h-[300px]">
           <div className="w-20 h-20 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-6">
               <Clock size={32} />
           </div>
           <h2 className="text-xl font-semibold text-slate-900 mb-2">No history yet</h2>
           <p className="text-slate-500">Your completed interview sessions will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => (
            <div 
                key={session.id} 
                onClick={() => onSessionClick(session.id)}
                className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-all border border-slate-100 group cursor-pointer transform hover:-translate-y-1"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                
                {/* Left: Info */}
                <div className="flex items-start gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                    <User size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{session.role}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 mt-2">
                      <span className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md"><Calendar size={14} /> {session.date}</span>
                      <span className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md"><Clock size={14} /> {session.duration_minutes} mins</span>
                      <span className="text-slate-400">|</span>
                      <span className="font-medium text-slate-600">{session.interviewer_type}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Score & CTA */}
                <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto border-t md:border-none pt-4 md:pt-0 pl-2">
                   
                   {/* Score */}
                   <div className="flex flex-col items-end min-w-[60px]">
                      <div className={`flex items-center gap-1.5 font-bold text-xl ${
                          session.overall_score >= 8 ? 'text-emerald-600' : 
                          session.overall_score >= 6 ? 'text-amber-500' : 'text-rose-500'
                      }`}>
                        <Star size={18} fill="currentColor" />
                        {session.overall_score}
                      </div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Score</span>
                   </div>

                   {/* Arrow CTA */}
                   <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all">
                        <ChevronRight size={20} />
                   </div>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const StatCard: React.FC<{icon: React.ReactNode, label: string, value: number, subValue?: string, color: string}> = ({ icon, label, value, subValue, color }) => (
    <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-white/60 flex items-center gap-5 transition-transform hover:scale-[1.02]">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color}`}>
            {icon}
        </div>
        <div>
            <div className="text-3xl font-bold text-slate-900">
                {value}<span className="text-lg text-slate-400 font-medium ml-1">{subValue}</span>
            </div>
            <div className="text-slate-500 text-sm font-medium">{label}</div>
        </div>
    </div>
);

export default SessionHistory;
