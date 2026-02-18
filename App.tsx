
import React, { useState, useEffect } from 'react';
import { TargetGoalCategory, UserProfile, InterviewTurn, EvaluationReport, AppView } from './types';
import Landing from './components/Landing';
import Onboarding from './components/Onboarding';
import InterviewSetup from './components/InterviewSetup';
import InterviewLive from './components/InterviewLive';
import Report from './components/Report';

const STORAGE_KEY = 'sarathi_profile_v1';
const AUTH_KEY = 'sarathi_auth_session';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('LANDING');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [interviewHistory, setInterviewHistory] = useState<InterviewTurn[]>([]);
  const [evaluation, setEvaluation] = useState<EvaluationReport | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Load profile and session on mount
  useEffect(() => {
    const savedAuth = localStorage.getItem(AUTH_KEY);
    const savedProfile = localStorage.getItem(STORAGE_KEY);
    
    if (savedAuth === 'true') {
      setIsAuthenticated(true);
      if (savedProfile) {
        const parsedProfile = JSON.parse(savedProfile);
        setProfile(parsedProfile);
        setView('INTERVIEW_SETUP');
      } else {
        setView('ONBOARDING');
      }
    }
  }, []);

  const handleGoogleLogin = () => {
    setIsLoggingIn(true);
    // Simulate Google OAuth
    setTimeout(() => {
      localStorage.setItem(AUTH_KEY, 'true');
      setIsAuthenticated(true);
      setIsLoggingIn(false);
      
      const savedProfile = localStorage.getItem(STORAGE_KEY);
      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
        setView('INTERVIEW_SETUP');
      } else {
        setView('ONBOARDING');
      }
    }, 1200);
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_KEY);
    setIsAuthenticated(false);
    setProfile(null);
    setView('LANDING');
  };

  const handleOnboardingComplete = (data: UserProfile) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setProfile(data);
    setView('INTERVIEW_SETUP');
  };

  const handleEditProfile = () => setView('ONBOARDING');
  const handleStartInterview = () => setView('INTERVIEW_LIVE');

  const handleInterviewComplete = (history: InterviewTurn[], evalData: EvaluationReport) => {
    setInterviewHistory(history);
    setEvaluation(evalData);
    setView('REPORT');
  };

  const resetSession = () => {
    setView('INTERVIEW_SETUP');
    setInterviewHistory([]);
    setEvaluation(null);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#0f172a] text-slate-200">
      <header className="glass sticky top-0 z-50 px-6 py-4 flex justify-between items-center border-b border-white/5">
        <div 
          className="flex items-center gap-2 cursor-pointer transition-transform active:scale-95" 
          onClick={() => isAuthenticated ? (profile ? setView('INTERVIEW_SETUP') : setView('ONBOARDING')) : setView('LANDING')}
        >
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-blue-500/20">S</div>
          <h1 className="text-xl font-bold tracking-tight text-white">Sarathi AI</h1>
        </div>
        
        <div className="flex items-center gap-4">
          {profile && (
            <div className="text-xs text-slate-400 hidden sm:block bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700">
              User: <span className="text-blue-400 font-bold">{profile.fullName}</span>
            </div>
          )}
          {isAuthenticated && (
            <button 
              onClick={handleLogout}
              className="text-[10px] uppercase tracking-widest font-black bg-slate-900 hover:bg-red-900/20 text-slate-500 hover:text-red-400 px-4 py-2 rounded-lg transition-all border border-slate-800 hover:border-red-500/30"
            >
              Log Out
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col relative overflow-hidden">
        {isLoggingIn && (
          <div className="absolute inset-0 z-[100] bg-[#0f172a]/90 backdrop-blur-xl flex flex-col items-center justify-center space-y-6">
            <div className="w-14 h-14 border-[3px] border-blue-500 border-t-transparent rounded-full animate-spin shadow-[0_0_30px_rgba(59,130,246,0.3)]"></div>
            <div className="text-center">
              <p className="text-white font-bold text-lg">Authenticating Session</p>
              <p className="text-slate-500 text-xs mt-1">Establishing secure connection via Google</p>
            </div>
          </div>
        )}

        {view === 'LANDING' && <Landing onStart={handleGoogleLogin} />}
        {view === 'ONBOARDING' && <Onboarding onComplete={handleOnboardingComplete} initialData={profile || undefined} />}
        {view === 'INTERVIEW_SETUP' && profile && (
          <InterviewSetup profile={profile} onStart={handleStartInterview} onEdit={handleEditProfile} />
        )}
        {view === 'INTERVIEW_LIVE' && profile && (
          <InterviewLive 
            profile={profile} 
            onComplete={handleInterviewComplete} 
          />
        )}
        {view === 'REPORT' && evaluation && profile && (
          <Report 
            profile={profile}
            evaluation={evaluation} 
            onRestart={resetSession} 
          />
        )}
      </main>

      <footer className="py-8 text-center bg-slate-950/50 border-t border-white/5">
        <p className="text-slate-600 text-[10px] uppercase tracking-[0.2em] font-medium">
          Sarathi AI Mentor System • Technical & Spiritual Guidance
        </p>
      </footer>
    </div>
  );
};

export default App;
