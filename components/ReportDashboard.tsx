import React from 'react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell
} from 'recharts';
import { RefreshCw, CheckCircle, XCircle, AlertTriangle, Download } from 'lucide-react';
import { FeedbackReport, InitialAnalysis } from '../types';

interface Props {
  report: FeedbackReport;
  initialAnalysis: InitialAnalysis;
  onReset: () => void;
}

const ReportDashboard: React.FC<Props> = ({ report, initialAnalysis, onReset }) => {
  
  const radarData = [
    { subject: 'Technical', A: report.metrics.technicalKnowledge, fullMark: 100 },
    { subject: 'Clarity', A: report.metrics.communicationClarity, fullMark: 100 },
    { subject: 'Confidence', A: report.metrics.confidence, fullMark: 100 },
    { subject: 'Problem Solving', A: report.metrics.problemSolving, fullMark: 100 },
    { subject: 'Culture', A: report.metrics.cultureFit, fullMark: 100 },
  ];

  const matchData = [
    { name: 'Resume Match', value: initialAnalysis.matchScore },
    { name: 'Avg Candidate', value: 65 }, // Dummy benchmark
  ];

  const getVerdictColor = (v: string) => {
    if (v.includes('STRONG')) return 'text-emerald-400 border-emerald-500/50 bg-emerald-950/30';
    if (v.includes('NO')) return 'text-red-400 border-red-500/50 bg-red-950/30';
    return 'text-indigo-400 border-indigo-500/50 bg-indigo-950/30';
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-8 pb-20">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Performance Analysis</h1>
          <p className="text-slate-400">Review your interview metrics and AI feedback.</p>
        </div>
        <div className={`px-8 py-4 rounded-xl border border-2 flex flex-col items-center ${getVerdictColor(report.hiringVerdict)}`}>
          <span className="text-xs uppercase tracking-widest opacity-80 font-semibold">AI Verdict</span>
          <span className="text-2xl font-bold">{report.hiringVerdict}</span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Radar Chart: Skills */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
          <h3 className="text-lg font-semibold text-slate-200 mb-4">Skill Competency Map</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Candidate"
                  dataKey="A"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fill="#6366f1"
                  fillOpacity={0.4}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Match Score */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
           <h3 className="text-lg font-semibold text-slate-200 mb-4">Initial ATS Score</h3>
           <div className="h-[300px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={matchData} layout="vertical">
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis dataKey="name" type="category" width={100} tick={{fill: '#94a3b8'}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={40}>
                    {matchData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#06b6d4' : '#334155'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>

      {/* Feedback Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4 text-green-400">
            <CheckCircle size={20} />
            <h3 className="font-bold">Key Strengths</h3>
          </div>
          <ul className="space-y-3">
            {report.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-3 text-slate-300 text-sm bg-slate-950/50 p-3 rounded-lg border border-slate-800/50">
                <span className="mt-1 w-1.5 h-1.5 bg-green-500 rounded-full flex-shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4 text-amber-400">
            <AlertTriangle size={20} />
            <h3 className="font-bold">Areas for Improvement</h3>
          </div>
           <ul className="space-y-3">
            {report.improvements.map((s, i) => (
              <li key={i} className="flex items-start gap-3 text-slate-300 text-sm bg-slate-950/50 p-3 rounded-lg border border-slate-800/50">
                 <span className="mt-1 w-1.5 h-1.5 bg-amber-500 rounded-full flex-shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Detailed Feedback Text */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8">
        <h3 className="text-xl font-bold text-white mb-4 border-b border-slate-800 pb-4">Detailed AI Feedback</h3>
        <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed">
           <p className="whitespace-pre-line">{report.detailedFeedback}</p>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex justify-center gap-4 pt-8">
        <button 
          onClick={onReset}
          className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 rounded-full text-white transition-colors font-medium"
        >
          <RefreshCw size={18} />
          Start New Simulation
        </button>
        <button className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-full text-white transition-colors font-medium">
          <Download size={18} />
          Export Report (PDF)
        </button>
      </div>

    </div>
  );
};

export default ReportDashboard;