
import React from 'react';
import { ArrowLeft, BarChart2, Clock, Award, Calendar, Mic, ChevronRight, AlertCircle } from 'lucide-react';
import { StatsResponse, SessionStat } from '../hooks/useInterviewStats';

interface Props {
  stats: StatsResponse | null;
  isLoading: boolean;
  error: string | null;
  onBack: () => void;
  onStartNew: () => void;
  onSessionClick: (sessionId: string) => void;
}

const AnalyticsPanel: React.FC<Props> = ({ stats, isLoading, error, onBack, onStartNew, onSessionClick }) => {
  
  // Loading State
  if (isLoading) {
    return (
      <div className="w-full max-w-4xl mx-auto min-h-[60vh] flex flex-col items-center justify-center animate-in fade-in duration-500">
        <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-6"></div>
        <p className="text-slate-500 font-medium">Analyzing your performance history...</p>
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
        <h3 className="text-xl font-semibold text-slate-900 mb-2">Unable to load stats</h3>
        <p className="text-slate-500 mb-6">{error}</p>
        <button onClick={onBack} className="text-indigo-600 font-medium hover:underline">
            Go back to Dashboard
        </button>
      </div>
    );
  }

  // Wrapper for content
  return (
    <div className="w-full max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button 
            onClick={onBack}
            className="p-2 hover:bg-white/50 rounded-full transition-colors text-slate-600 group"
        >
            <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
        </button>
        <div>
            <h1 className="text-3xl font-bold text-slate-900">Performance Analytics</h1>
            <p className="text-slate-500">Track your progress and fluency over time.</p>
        </div>
      </div>

      {/* Empty State Check */}
      {stats && stats.total_sessions === 0 ? (
         <div className="bg-white/60 backdrop-blur-sm rounded-[32px] p-12 text-center shadow-sm border border-white/50 flex flex-col items-center justify-center min-h-[400px]">
            <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-6">
                <BarChart2 size={40} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">No sessions recorded yet</h2>
            <p className="text-slate-500 max-w-md mb-10 text-lg font-light leading-relaxed">
                Complete your first practice interview to get detailed analytics on your speaking performance, vocabulary, and improvement areas.
            </p>
            <button 
                onClick={onStartNew}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-full font-semibold text-lg transition-all transform hover:scale-105 shadow-lg hover:shadow-indigo-200 flex items-center gap-2"
            >
                <Mic size={20} />
                Start Your First Session
            </button>
         </div>
      ) : (
         <div className="space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard 
                    icon={<Mic size={24} />}
                    label="Total Sessions"
                    value={stats?.total_sessions || 0}
                    color="bg-blue-50 text-blue-600"
                />
                <StatCard 
                    icon={<Clock size={24} />}
                    label="Minutes Practiced"
                    value={stats?.total_minutes_practiced || 0}
                    subValue="mins"
                    color="bg-purple-50 text-purple-600"
                />
                <StatCard 
                    icon={<Award size={24} />}
                    label="Avg. Score"
                    value={stats?.average_overall_score || 0}
                    subValue="/10"
                    color="bg-amber-50 text-amber-600"
                />
            </div>

            {/* Recent History */}
            <div className="bg-white/80 backdrop-blur-md rounded-[24px] p-8 shadow-sm border border-white/50">
                <h3 className="text-xl font-semibold text-slate-900 mb-6">Recent Sessions</h3>
                <div className="space-y-4">
                    {stats?.last_sessions.map((session) => (
                        <div 
                            key={session.id} 
                            onClick={() => onSessionClick(session.id)}
                            className="flex items-center justify-between p-4 hover:bg-white rounded-xl transition-colors border border-transparent hover:border-slate-100 group cursor-pointer"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                    <Calendar size={20} />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">{session.role}</h4>
                                    <p className="text-sm text-slate-500">{session.interviewer_type} • {session.date}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="text-right hidden sm:block">
                                    <div className="text-sm font-medium text-slate-900">{session.duration_minutes} mins</div>
                                    <div className="text-xs text-slate-400">Duration</div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                                        session.overall_score >= 8 ? 'bg-green-100 text-green-700' :
                                        session.overall_score >= 6 ? 'bg-yellow-100 text-yellow-700' :
                                        'bg-red-100 text-red-700'
                                    }`}>
                                        {session.overall_score}
                                    </span>
                                    <ChevronRight size={18} className="text-slate-300 group-hover:text-indigo-400 transition-colors" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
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

export default AnalyticsPanel;
