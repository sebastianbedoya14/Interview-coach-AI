
import { useState, useCallback, useEffect } from 'react';
import { TranscriptItem } from './useLiveSession';

export interface SessionFeedback {
  strengths: string[];
  improvements: string[];
  fluency_score: number;
  vocabulary_score: number;
  overall_comment: string;
}

export type SessionStat = {
  id: string;
  date: string;
  role: string;
  interviewer_type: string;
  duration_minutes: number;
  overall_score: number;
  transcript?: TranscriptItem[];
  feedback?: SessionFeedback;
};

export type StatsResponse = {
  total_sessions: number;
  total_minutes_practiced: number;
  average_overall_score: number;
  last_sessions: SessionStat[];
};

const STORAGE_KEY = 'ai_interview_sessions';

export const useInterviewStats = () => {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [sessions, setSessions] = useState<SessionStat[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSessions = useCallback(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored) as SessionStat[];
      }
    } catch (e) {
      console.error("Failed to parse sessions", e);
    }
    return [];
  }, []);

  const calculateStats = (sessionList: SessionStat[]): StatsResponse => {
    if (sessionList.length === 0) {
      return {
        total_sessions: 0,
        total_minutes_practiced: 0,
        average_overall_score: 0,
        last_sessions: []
      };
    }

    const totalMinutes = sessionList.reduce((acc, curr) => acc + curr.duration_minutes, 0);
    const totalScore = sessionList.reduce((acc, curr) => acc + curr.overall_score, 0);
    
    return {
      total_sessions: sessionList.length,
      total_minutes_practiced: Math.round(totalMinutes),
      average_overall_score: Number((totalScore / sessionList.length).toFixed(1)),
      last_sessions: sessionList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    };
  };

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Simulate network delay for realism
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const currentSessions = loadSessions();
      setSessions(currentSessions);
      setStats(calculateStats(currentSessions));
    } catch (err) {
      setError('Failed to load analytics.');
    } finally {
      setIsLoading(false);
    }
  }, [loadSessions]);

  const addSession = useCallback((newSession: Omit<SessionStat, 'id'> & { id?: string }) => {
    const sessionWithId: SessionStat = {
      ...newSession,
      id: newSession.id || Date.now().toString(),
    };
    
    const currentSessions = loadSessions();
    const updatedSessions = [sessionWithId, ...currentSessions];
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSessions));
    setSessions(updatedSessions);
    setStats(calculateStats(updatedSessions));
  }, [loadSessions]);

  const getSessionById = useCallback((id: string): SessionStat | undefined => {
    return loadSessions().find(s => s.id === id);
  }, [loadSessions]);

  // Initial load
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, sessions, isLoading, error, fetchStats, addSession, getSessionById };
};
