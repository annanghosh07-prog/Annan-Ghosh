
import React from 'react';

interface Props {
  onStart: () => void;
}

const Landing: React.FC<Props> = ({ onStart }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 text-center py-20 bg-gradient-to-b from-[#0f172a] to-[#1e293b]">
      <div className="max-w-4xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <div className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-4">
          The Ultimate Interview Mentor
        </div>
        <h2 className="text-5xl md:text-7xl font-bold tracking-tight text-white leading-tight">
          Master Your Next <span className="text-blue-500">Interview</span> with AI-Driven Guidance.
        </h2>
        <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
          Sarathi AI combines deep technical evaluation with spiritual discipline to help you land your dream role. Sign in with Google to begin your personalized mentorship.
        </p>
        <div className="pt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={onStart}
            className="flex items-center gap-3 px-8 py-4 bg-white hover:bg-slate-100 text-slate-900 font-bold rounded-xl transition-all hover:scale-105 shadow-xl shadow-white/5"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            Sign in with Google
          </button>
          <button className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl transition-all border border-slate-700">
            Learn the Method
          </button>
        </div>

        <div className="pt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          {[
            { title: "Dynamic Logic", desc: "Questions evolve based on your technical background and specific career goals." },
            { title: "Real-time TTS", desc: "Interact with a disciplined, life-like AI mentor who speaks with authority." },
            { title: "Deep Analytics", desc: "Get a post-interview breakdown of soft skills, accuracy, and model answers." }
          ].map((feature, i) => (
            <div key={i} className="glass p-6 rounded-2xl border border-slate-700/50">
              <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Landing;
