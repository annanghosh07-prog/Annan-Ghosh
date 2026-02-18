
import React from 'react';
import { UserProfile, EvaluationReport } from '../types';

interface Props {
  profile: UserProfile;
  evaluation: EvaluationReport;
  onRestart: () => void;
}

const Report: React.FC<Props> = ({ profile, evaluation, onRestart }) => {
  return (
    <div className="flex-1 flex flex-col p-6 bg-[#0f172a] h-full overflow-auto pb-20">
      <div className="max-w-6xl mx-auto w-full space-y-8 animate-in fade-in duration-700">
        
        {/* Top Header & Score */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2">
            <h2 className="text-4xl font-bold text-white mb-2">Performance Dashboard</h2>
            <p className="text-slate-400">Analysis for <span className="text-white font-medium">{profile.fullName}</span>'s session in {profile.goalCategory}.</p>
          </div>
          <div className="glass p-8 rounded-3xl text-center border-blue-500/20 shadow-xl shadow-blue-500/5">
            <div className="text-xs font-bold text-slate-500 uppercase mb-2">Overall Score</div>
            <div className="text-6xl font-black text-blue-500">{evaluation.overallScore}<span className="text-2xl text-slate-600">/100</span></div>
          </div>
        </div>

        {/* Soft Skills & Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass p-6 rounded-2xl">
            <div className="text-xs font-bold text-slate-500 uppercase mb-3">Confidence</div>
            <div className="text-white font-semibold">{evaluation.softSkills.confidence}</div>
          </div>
          <div className="glass p-6 rounded-2xl">
            <div className="text-xs font-bold text-slate-500 uppercase mb-3">Speaking Pace</div>
            <div className="text-white font-semibold">{evaluation.softSkills.pace}</div>
          </div>
          <div className="glass p-6 rounded-2xl">
            <div className="text-xs font-bold text-slate-500 uppercase mb-3">Filler Words</div>
            <div className="text-white font-semibold">{evaluation.softSkills.fillerWords}</div>
          </div>
        </div>

        {/* Critique Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass p-8 rounded-3xl border-red-500/10">
            <h3 className="text-xl font-bold text-red-400 mb-6 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
              What You Did Wrong
            </h3>
            <ul className="space-y-4">
              {evaluation.critique.whatYouDidWrong.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-300 text-sm leading-relaxed">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="glass p-8 rounded-3xl border-green-500/10">
            <h3 className="text-xl font-bold text-green-400 mb-6 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              How To Improve
            </h3>
            <ul className="space-y-4">
              {evaluation.critique.howToImprove.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-300 text-sm leading-relaxed">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="glass rounded-3xl overflow-hidden">
          <div className="p-8 border-b border-slate-700">
            <h3 className="text-xl font-bold text-white">Full Interview Breakdown</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-800/50 text-[10px] uppercase font-bold text-slate-500 tracking-widest border-b border-slate-700">
                  <th className="px-8 py-4 w-1/4">Question</th>
                  <th className="px-8 py-4 w-1/3">Your Response</th>
                  <th className="px-8 py-4 w-1/3">Expert Model Answer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {evaluation.comparison.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-800/20 transition-colors">
                    <td className="px-8 py-6 text-sm text-white font-medium">{row.question}</td>
                    <td className="px-8 py-6 text-sm text-slate-400 italic">"{row.userAnswer || 'No response provided'}"</td>
                    <td className="px-8 py-6 text-sm text-blue-400/80 leading-relaxed font-light">{row.expertAnswer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="pt-10 flex justify-center">
          <button 
            onClick={onRestart}
            className="px-12 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-all"
          >
            Start New Session
          </button>
        </div>
      </div>
    </div>
  );
};

export default Report;
