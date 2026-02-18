
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { UserProfile, InterviewTurn, EvaluationReport } from '../types';
import { generateQuestion, evaluateInterview, getSpeechBuffer, getRealtimeFeedback } from '../services/geminiService';

interface Props {
  profile: UserProfile;
  onComplete: (history: InterviewTurn[], evaluation: EvaluationReport) => void;
}

interface Observations {
  demeanor: string;
  guidance: string;
  pace: string;
  tone: string;
  clarity: string;
}

type InputMode = 'VOICE' | 'TYPE';

const InterviewLive: React.FC<Props> = ({ profile, onComplete }) => {
  const [inputMode, setInputMode] = useState<InputMode>('VOICE');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<string>('');
  const [transcript, setTranscript] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [history, setHistory] = useState<InterviewTurn[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const [volume, setVolume] = useState(0.8);
  const [isAudioPaused, setIsAudioPaused] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [observations, setObservations] = useState<Observations>({
    demeanor: "Focused & Ready.",
    guidance: "Technical depth is preferred over brevity.",
    pace: "N/A",
    tone: "Waiting...",
    clarity: "Awaiting input."
  });

  const recognitionRef = useRef<any>(null);
  const recordingStartTimeRef = useRef<number | null>(null);
  const lastAnalyzedTranscriptRef = useRef<string>('');
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
    audioCtxRef.current = new AudioContextClass({ sampleRate: 24000 });
    gainNodeRef.current = audioCtxRef.current!.createGain();
    gainNodeRef.current.connect(audioCtxRef.current!.destination);
    gainNodeRef.current.gain.value = volume;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            setTranscript(prev => prev + event.results[i][0].transcript + ' ');
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (!transcript.trim()) return;

    if (inputMode === 'VOICE' && isRecording) {
      const words = transcript.trim().split(/\s+/).length;
      const durationMins = (Date.now() - (recordingStartTimeRef.current || Date.now())) / 60000;
      if (durationMins > 0.1) {
        const wpm = Math.round(words / durationMins);
        setObservations(prev => ({ ...prev, pace: `${wpm} WPM` }));
      }
    }

    const currentLength = transcript.length;
    const lastLength = lastAnalyzedTranscriptRef.current.length;
    if (currentLength - lastLength > 150) { 
      lastAnalyzedTranscriptRef.current = transcript;
      getRealtimeFeedback(transcript).then(feedback => {
        setObservations(prev => ({ ...prev, tone: feedback.tone, clarity: feedback.clarity }));
      });
    }
  }, [transcript, isRecording, inputMode]);

  const toggleAudioPause = async () => {
    if (!audioCtxRef.current) return;
    if (audioCtxRef.current.state === 'running') {
      await audioCtxRef.current.suspend();
      setIsAudioPaused(true);
    } else {
      await audioCtxRef.current.resume();
      setIsAudioPaused(false);
    }
  };

  const fetchNextQuestion = useCallback(async () => {
    setIsLoading(true);
    setIsSpeaking(false);
    try {
      // 1. Generate text first (Using Flash with 0 thinking budget)
      const q = await generateQuestion(profile, history, currentQuestionIndex);
      setCurrentQuestion(q);
      setIsLoading(false); // Show question immediately
      
      // 2. Fetch audio in parallel
      if (audioCtxRef.current) {
        getSpeechBuffer(q, audioCtxRef.current).then(buffer => {
          if (buffer && audioCtxRef.current) {
            if (currentSourceRef.current) try { currentSourceRef.current.stop(); } catch(e) {}
            const source = audioCtxRef.current.createBufferSource();
            source.buffer = buffer;
            source.connect(gainNodeRef.current!);
            source.onended = () => setIsSpeaking(false);
            source.start();
            currentSourceRef.current = source;
            setIsSpeaking(true);
          }
        });
      }
    } catch (err) {
      console.error("Round failed:", err);
      setIsLoading(false);
    }
  }, [profile, history, currentQuestionIndex]);

  useEffect(() => {
    fetchNextQuestion();
  }, [currentQuestionIndex, fetchNextQuestion]);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setTranscript('');
      lastAnalyzedTranscriptRef.current = '';
      recordingStartTimeRef.current = Date.now();
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleNext = async () => {
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }

    const newTurn: InterviewTurn = {
      question: currentQuestion,
      answer: transcript.trim(),
      timestamp: Date.now()
    };
    
    const updatedHistory = [...history, newTurn];
    setHistory(updatedHistory);

    if (currentQuestionIndex === 9) {
      setIsEvaluating(true);
      try {
        const evalData = await evaluateInterview(profile, updatedHistory);
        onComplete(updatedHistory, evalData);
      } catch (err) {
        console.error("Evaluation error:", err);
      }
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setTranscript('');
      lastAnalyzedTranscriptRef.current = '';
    }
  };

  if (isEvaluating) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[#0f172a] text-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-8 mx-auto"></div>
        <h2 className="text-3xl font-bold text-white mb-4">Generating Technical Insights</h2>
        <p className="text-slate-400 max-w-sm mx-auto">Evaluating your domain knowledge and professional delivery...</p>
      </div>
    );
  }

  const wordCount = transcript.trim().split(/\s+/).filter(w => w.length > 0).length;

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 bg-[#0f172a] h-full overflow-hidden">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 h-full">
        
        {/* Mentor Panel */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="glass rounded-[2.5rem] p-8 flex flex-col items-center justify-center text-center relative overflow-hidden flex-1 shadow-2xl">
            <div className={`absolute inset-0 bg-blue-500/5 transition-opacity duration-1000 ${isSpeaking ? 'opacity-100' : 'opacity-0'}`} />
            
            <div className="relative z-10 space-y-6 w-full">
              <div className="relative inline-block">
                <div className={`w-36 h-36 rounded-full border border-slate-700/50 flex items-center justify-center transition-all duration-700 ${isSpeaking ? 'scale-105 bg-blue-900/20' : 'bg-slate-800'}`}>
                  <div className={`w-28 h-28 rounded-full flex items-center justify-center shadow-inner transition-colors duration-500 ${isSpeaking ? 'bg-blue-600 shadow-blue-400' : 'bg-slate-700'}`}>
                    <span className="text-4xl font-black text-white">S</span>
                  </div>
                </div>
                {isSpeaking && <div className="absolute inset-0 -m-4 rounded-full border-2 border-blue-500/20 animate-ping" />}
              </div>
              
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-white">Sarathi</h2>
                <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em]">
                  {isSpeaking ? 'Speaking' : 'Listening...'}
                </p>
              </div>

              <div className="pt-8 space-y-4 w-full">
                <div className="p-4 bg-slate-900/50 rounded-2xl border border-slate-800 text-left">
                  <div className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-1">Clarity Analysis</div>
                  <div className="text-white text-[11px] leading-relaxed opacity-80">{observations.clarity}</div>
                </div>
                <div className="p-4 bg-slate-900/50 rounded-2xl border border-slate-800 text-left">
                  <div className="text-[9px] font-black text-purple-400 uppercase tracking-widest mb-1">Sentiment</div>
                  <div className="text-white text-[11px] leading-relaxed opacity-80">{observations.tone}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interaction Panel */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="glass rounded-[2.5rem] p-8 flex flex-col flex-1 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] pointer-events-none" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div className="px-4 py-2 rounded-2xl bg-slate-800/50 border border-slate-700 text-[10px] font-bold text-slate-400 uppercase tracking-widest self-start">
                PHASE {currentQuestionIndex + 1} OF 10
              </div>

              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                <button 
                  onClick={() => { setInputMode('VOICE'); setTranscript(''); if (isRecording) toggleRecording(); }}
                  className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold transition-all ${inputMode === 'VOICE' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  Voice
                </button>
                <button 
                  onClick={() => { setInputMode('TYPE'); setTranscript(''); if (isRecording) toggleRecording(); }}
                  className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold transition-all ${inputMode === 'TYPE' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  Type
                </button>
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              <div className="mb-10">
                {isLoading ? (
                  <div className="space-y-3">
                    <div className="h-10 bg-slate-800/50 animate-pulse rounded-2xl w-full" />
                    <div className="h-10 bg-slate-800/50 animate-pulse rounded-2xl w-2/3" />
                  </div>
                ) : (
                  <h3 className="text-2xl md:text-3xl font-bold text-white leading-snug animate-in fade-in slide-in-from-left duration-300">
                    "{currentQuestion}"
                  </h3>
                )}
              </div>

              <div className="flex-1 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${isRecording ? 'bg-red-500 animate-ping' : 'bg-blue-500'}`} />
                    {inputMode === 'TYPE' ? 'Editor' : 'Live Transcript'}
                  </span>
                  {inputMode === 'TYPE' && <span className="text-[10px] font-bold text-slate-600">{wordCount} words</span>}
                </div>

                <div className={`flex-1 rounded-[2rem] transition-all border ${inputMode === 'TYPE' ? 'bg-slate-900/40 border-slate-700/50 focus-within:border-blue-500/50' : 'bg-slate-900/20 border-dashed border-slate-800'}`}>
                  {inputMode === 'TYPE' ? (
                    <textarea
                      value={transcript}
                      onChange={(e) => setTranscript(e.target.value)}
                      placeholder="Synthesize your professional response here..."
                      className="w-full h-full bg-transparent p-8 text-white text-lg focus:outline-none resize-none"
                    />
                  ) : (
                    <div className="w-full h-full p-8 flex flex-col items-center justify-center text-center">
                      {transcript ? (
                        <p className="text-slate-300 text-lg italic leading-relaxed max-w-2xl">"{transcript}"</p>
                      ) : (
                        <div className="space-y-4">
                           <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${isRecording ? 'bg-red-500 shadow-lg' : 'bg-slate-800'}`}>
                             <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
                           </div>
                           <p className="text-slate-500 text-sm">{isRecording ? "Capturing voice..." : "Ready for voice input."}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-8 flex items-center gap-4">
                {inputMode === 'VOICE' && (
                  <button 
                    onClick={toggleRecording}
                    className={`flex-1 flex items-center justify-center gap-3 py-5 rounded-2xl font-bold transition-all ${isRecording ? 'bg-red-500 text-white' : 'bg-slate-800 text-slate-300'}`}
                  >
                    {isRecording ? 'Pause Recording' : 'Start Mic Feed'}
                  </button>
                )}
                <button 
                  onClick={handleNext}
                  disabled={isLoading || !transcript.trim()}
                  className={`py-5 rounded-2xl font-bold transition-all px-12 ${inputMode === 'TYPE' ? 'flex-1' : ''} ${!transcript.trim() || isLoading ? 'bg-slate-800 text-slate-600' : 'bg-blue-600 text-white shadow-xl shadow-blue-500/20'}`}
                >
                  {currentQuestionIndex === 9 ? 'Complete Session' : 'Submit Response'}
                </button>
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between px-8 py-4 glass rounded-3xl border-slate-700/30">
            <div className="flex items-center gap-6">
               <button onClick={toggleAudioPause} className="text-slate-400 hover:text-white transition-colors">
                 {isAudioPaused ? '▶' : '||'}
               </button>
               <input 
                 type="range" min="0" max="1" step="0.01" value={volume} 
                 onChange={(e) => setVolume(parseFloat(e.target.value))}
                 className="w-24 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
               />
            </div>
            <div className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Rapid Response Mode</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewLive;
