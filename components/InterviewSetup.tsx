
import React, { useEffect, useRef, useState } from 'react';
import { UserProfile } from '../types';

interface Props {
  profile: UserProfile;
  onStart: () => void;
  onEdit: () => void;
}

const InterviewSetup: React.FC<Props> = ({ profile, onStart, onEdit }) => {
  const streamRef = useRef<MediaStream | null>(null);
  const [micActive, setMicActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requesting, setRequesting] = useState(false);

  const enableMic = async () => {
    setError(null);
    setRequesting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { echoCancellation: true, noiseSuppression: true } 
      });
      streamRef.current = stream;
      setMicActive(true);
    } catch (err: any) {
      setError("Microphone access denied. You can still use typing mode.");
    } finally {
      setRequesting(false);
    }
  };

  useEffect(() => {
    return () => streamRef.current?.getTracks().forEach(track => track.stop());
  }, []);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[#0f172a] overflow-y-auto">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="space-y-8">
          <div className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-[0.2em]">
            Mentorship Protocol
          </div>
          <h2 className="text-5xl font-black text-white leading-tight">Prepare for<br/><span className="text-blue-600">Discourse.</span></h2>
          
          <div className="glass p-6 rounded-[2rem] border-white/5 space-y-4">
             <p className="text-slate-300 text-sm leading-relaxed">
              Candidate <span className="text-blue-400 font-bold">{profile.fullName}</span> from <span className="text-white">{profile.country}</span> is cleared for technical assessment in <span className="text-blue-400 font-bold">{profile.goalCategory}</span>.
            </p>
            <button 
              onClick={onEdit}
              className="text-[10px] font-black text-slate-500 hover:text-blue-400 uppercase tracking-widest transition-colors flex items-center gap-2"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
              Modify Career Profile
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800">
                <div className="text-blue-500 font-black text-[10px] uppercase mb-1">Logic Pattern</div>
                <p className="text-slate-500 text-[11px] leading-relaxed">Questions will adapt to your background in {profile.graduationSubject}.</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800">
                <div className="text-purple-500 font-black text-[10px] uppercase mb-1">Audio Relay</div>
                <p className="text-slate-500 text-[11px] leading-relaxed">High-fidelity voice synthesis active for mentor dialogue.</p>
            </div>
          </div>

          <div className="pt-4 space-y-4">
            <button 
              onClick={onStart}
              className="w-full py-6 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-[1.5rem] transition-all shadow-2xl shadow-blue-600/30 text-sm uppercase tracking-widest active:scale-95"
            >
              Initiate Session
            </button>
            
            <div className="flex flex-col items-center gap-3">
              {!micActive && !error && (
                <button 
                  onClick={enableMic}
                  className="text-slate-600 text-[10px] uppercase font-bold tracking-widest hover:text-slate-400 transition-colors"
                >
                  {requesting ? 'Initializing Audio...' : 'Optional: Calibrate Microphone'}
                </button>
              )}
              {micActive && <span className="text-green-500 text-[10px] font-black uppercase tracking-widest">Mic Verified</span>}
              {error && <span className="text-red-500/70 text-[10px] font-black uppercase tracking-widest">Mic Unavailable</span>}
            </div>
          </div>
        </div>

        <div className="relative group flex justify-center">
          <div className="w-full max-w-sm aspect-square bg-slate-900 rounded-[4rem] overflow-hidden border-[16px] border-slate-800 shadow-2xl flex flex-col items-center justify-center p-12 text-center relative group-hover:border-slate-700/50 transition-colors">
            <div className="relative mb-10">
              <div className="w-36 h-36 rounded-full bg-blue-600/5 border border-blue-500/20 flex items-center justify-center">
                <div className="w-24 h-24 rounded-full bg-blue-600 flex items-center justify-center shadow-2xl shadow-blue-500/40">
                  <span className="text-4xl font-black text-white">S</span>
                </div>
              </div>
              <div className="absolute inset-0 w-36 h-36 rounded-full border border-blue-500/10 animate-ping" />
            </div>
            <div>
              <h3 className="text-white text-xl font-black uppercase tracking-widest">Mentor Sarathi</h3>
              <p className="text-slate-600 text-[11px] mt-4 font-bold uppercase tracking-widest leading-loose">
                "Profile analysis complete.<br/>Integrity checks verified.<br/>Standing by for session start."
              </p>
            </div>
          </div>
          <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />
        </div>
      </div>
    </div>
  );
};

export default InterviewSetup;
