import React, { useState } from 'react';
import { Briefcase, FileText, Play, Sparkles } from 'lucide-react';
import { UserData } from '../types';

interface Props {
  onStart: (data: UserData) => void;
  isLoading: boolean;
}

const SetupForm: React.FC<Props> = ({ onStart, isLoading }) => {
  const [name, setName] = useState('Alex Dev');
  const [resume, setResume] = useState('Senior Frontend Engineer with 5 years experience in React, TypeScript, and Node.js. Passionate about UI/UX and performance optimization.');
  const [jobDesc, setJobDesc] = useState('We are looking for a Full Stack Developer to join our team. Must have strong React skills, experience with cloud services, and ability to lead technical projects.');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart({ name, resume, jobDescription: jobDesc });
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="text-center mb-10">
        <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 mb-4">
          InterviewForge
        </h1>
        <p className="text-slate-400 text-lg">
          AI-Powered Interview Simulation & Resume Analysis
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Resume */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl hover:border-indigo-500/30 transition-colors">
          <div className="flex items-center gap-2 mb-4 text-indigo-400">
            <FileText size={20} />
            <h2 className="font-semibold text-lg">Your Profile</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-slate-500 mb-1">Candidate Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="John Doe"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-slate-500 mb-1">Paste Resume Text</label>
              <textarea 
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                className="w-full h-64 bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="Paste your resume content here..."
                required
              />
            </div>
          </div>
        </div>

        {/* Right Column: Job Description */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl hover:border-cyan-500/30 transition-colors">
          <div className="flex items-center gap-2 mb-4 text-cyan-400">
            <Briefcase size={20} />
            <h2 className="font-semibold text-lg">Target Role</h2>
          </div>
          
          <div className="space-y-4">
            <div>
               <label className="block text-sm text-slate-500 mb-1">Job Description</label>
               <textarea 
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                className="w-full h-[330px] bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
                placeholder="Paste the job description here..."
                required
              />
            </div>
          </div>
        </div>

        {/* Action Area */}
        <div className="lg:col-span-2 flex justify-center mt-6">
          <button
            type="submit"
            disabled={isLoading}
            className={`group relative flex items-center gap-3 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 rounded-full text-white font-bold text-lg transition-all shadow-lg shadow-indigo-500/25 ${isLoading ? 'opacity-75 cursor-wait' : ''}`}
          >
            {isLoading ? (
              <>
                <Sparkles className="animate-spin" />
                Analyzing Profile...
              </>
            ) : (
              <>
                Start Simulation
                <Play className="fill-current" size={18} />
              </>
            )}
            {/* Glow Effect */}
            <div className="absolute inset-0 rounded-full ring-2 ring-white/20 group-hover:scale-105 transition-transform" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default SetupForm;