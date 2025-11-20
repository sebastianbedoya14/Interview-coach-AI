
import React, { useState } from 'react';
import { ArrowLeft, Briefcase, Check, Layers, Target, Clock } from 'lucide-react';
import { InterviewConfig } from '../hooks/useLiveSession';

interface Props {
  onStart: (config: InterviewConfig) => void;
  onBack: () => void;
}

const INDUSTRIES = ['Technology', 'Finance', 'Healthcare', 'Marketing', 'Sales', 'Education'];
const DIFFICULTIES = ['Junior', 'Mid-Level', 'Senior', 'Executive'];
const DURATIONS = [5, 10, 15, 30];

const InterviewCustomization: React.FC<Props> = ({ onStart, onBack }) => {
  const [industry, setIndustry] = useState('Technology');
  const [role, setRole] = useState('');
  const [difficulty, setDifficulty] = useState('Mid-Level');
  const [duration, setDuration] = useState(15);

  const handleStart = () => {
    onStart({ 
        industry, 
        role: role || 'General Role', 
        difficulty,
        durationMinutes: duration
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700 pb-24">
      <button 
        onClick={onBack}
        className="mb-8 flex items-center text-slate-500 hover:text-indigo-600 transition-colors gap-2 group"
      >
        <div className="p-1 rounded-full bg-slate-100 group-hover:bg-indigo-100 transition-colors">
             <ArrowLeft size={16} />
        </div>
        <span className="font-medium">Back to Dashboard</span>
      </button>

      <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Customize Your Session</h1>
      <p className="text-slate-600 mb-10 text-lg font-light">Select the parameters for your mock interview to make it as realistic as possible.</p>

      <div className="bg-white rounded-[24px] p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white/60">
        
        {/* Job Role */}
        <div className="mb-8">
          <label className="block text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider flex items-center gap-2">
            <Briefcase size={14} className="text-indigo-500" /> Target Role
          </label>
          <input 
            type="text" 
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Product Manager, Software Engineer"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:font-light"
          />
        </div>

        {/* Industry */}
        <div className="mb-8">
          <label className="block text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider flex items-center gap-2">
            <Layers size={14} className="text-indigo-500" /> Industry
          </label>
          <div className="flex flex-wrap gap-3">
            {INDUSTRIES.map((ind) => (
              <button
                key={ind}
                onClick={() => setIndustry(ind)}
                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                  industry === ind 
                    ? 'bg-indigo-600 text-white shadow-md transform scale-105' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>

        {/* Duration */}
        <div className="mb-8">
          <label className="block text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider flex items-center gap-2">
            <Clock size={14} className="text-indigo-500" /> Duration (Minutes)
          </label>
          <div className="flex flex-wrap gap-3">
            {DURATIONS.map((mins) => (
              <button
                key={mins}
                onClick={() => setDuration(mins)}
                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                  duration === mins 
                    ? 'bg-indigo-600 text-white shadow-md transform scale-105' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty */}
        <div className="mb-10">
          <label className="block text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider flex items-center gap-2">
            <Target size={14} className="text-indigo-500" /> Difficulty Level
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {DIFFICULTIES.map((diff) => (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={`relative px-4 py-4 rounded-xl text-sm font-medium transition-all border ${
                  difficulty === diff 
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm' 
                    : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-200'
                }`}
              >
                {diff}
                {difficulty === diff && (
                  <div className="absolute top-2 right-2 text-indigo-500">
                    <Check size={14} />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleStart}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-medium py-4 rounded-xl shadow-lg hover:shadow-indigo-200 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
        >
          Start Customized Interview
        </button>

      </div>
    </div>
  );
};

export default InterviewCustomization;
