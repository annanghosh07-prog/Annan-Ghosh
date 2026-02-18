
import React, { useState, useEffect } from 'react';
import { TargetGoalCategory, UserProfile, EngineeringSpecialization, GovJobCategory } from '../types';

interface Props {
  onComplete: (data: UserProfile) => void;
  initialData?: UserProfile;
}

const Onboarding: React.FC<Props> = ({ onComplete, initialData }) => {
  const [formData, setFormData] = useState<UserProfile>(initialData || {
    fullName: '',
    country: '',
    graduationSubject: '',
    highestQualification: 'Bachelors',
    goalCategory: TargetGoalCategory.ENGINEERING,
    specialization: 'CS'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(formData);
  };

  const engineeringOptions: EngineeringSpecialization[] = ['CS', 'Mechanical', 'Civil', 'Electrical', 'Electronics'];
  const govJobOptions: GovJobCategory[] = ['Banking', 'SSC', 'UPSC', 'Railway'];

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[#0f172a] overflow-y-auto">
      <div className="w-full max-w-xl glass p-10 rounded-[2.5rem] animate-in zoom-in-95 duration-500 shadow-2xl relative">
        <div className="absolute top-0 right-10 w-20 h-20 bg-blue-500/10 blur-3xl rounded-full" />
        
        <h2 className="text-3xl font-black mb-2 text-white">{initialData ? 'Update Profile' : 'Configure Sarathi'}</h2>
        <p className="text-slate-500 mb-10 text-sm">Your mentor uses these details to generate specialized technical logic.</p>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
              <input 
                required
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-white placeholder:text-slate-700"
                placeholder="Ex: John Smith"
                value={formData.fullName}
                onChange={e => setFormData({ ...formData, fullName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Country</label>
              <input 
                required
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-white placeholder:text-slate-700"
                placeholder="Ex: India"
                value={formData.country}
                onChange={e => setFormData({ ...formData, country: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Graduation Major</label>
            <input 
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-white placeholder:text-slate-700"
              placeholder="e.g. Pharmacy, Computer Science"
              value={formData.graduationSubject}
              onChange={e => setFormData({ ...formData, graduationSubject: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Qualification Level</label>
            <select 
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-white appearance-none cursor-pointer"
              value={formData.highestQualification}
              onChange={e => setFormData({ ...formData, highestQualification: e.target.value })}
            >
              <option value="Bachelors">Bachelor's Degree</option>
              <option value="Masters">Master's Degree</option>
              <option value="PhD">Doctorate (PhD)</option>
              <option value="Diploma">Professional Diploma</option>
            </select>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Primary Target Goal</label>
            <div className="grid grid-cols-2 gap-3">
              {Object.values(TargetGoalCategory).map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFormData({ 
                    ...formData, 
                    goalCategory: cat, 
                    specialization: cat === TargetGoalCategory.ENGINEERING ? 'CS' : (cat === TargetGoalCategory.GOV_JOBS ? 'Banking' : '') 
                  })}
                  className={`px-4 py-4 rounded-2xl border text-xs font-bold transition-all ${
                    formData.goalCategory === cat 
                    ? 'bg-blue-600 border-blue-500 text-white shadow-xl shadow-blue-500/20' 
                    : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-600 hover:text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {(formData.goalCategory === TargetGoalCategory.ENGINEERING || formData.goalCategory === TargetGoalCategory.GOV_JOBS) && (
            <div className="space-y-2 animate-in slide-in-from-top-4">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                {formData.goalCategory === TargetGoalCategory.ENGINEERING ? 'Engineering Discipline' : 'Service Domain'}
              </label>
              <select 
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-white appearance-none cursor-pointer"
                value={formData.specialization}
                onChange={e => setFormData({ ...formData, specialization: e.target.value })}
              >
                {formData.goalCategory === TargetGoalCategory.ENGINEERING 
                  ? engineeringOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)
                  : govJobOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)
                }
              </select>
            </div>
          )}

          <button 
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-5 rounded-[1.5rem] shadow-2xl shadow-blue-500/20 transition-all hover:scale-[1.01] active:scale-95 text-sm uppercase tracking-widest"
          >
            {initialData ? 'Sync Profile Update' : 'Initialize Mentor'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;
