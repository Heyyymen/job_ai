import React, { useState, useCallback } from 'react';
import { AppStage, UserData, Message, Sender, InitialAnalysis, FeedbackReport } from './types';
import { geminiService, playAudioResponse } from './services/geminiService';
import SetupForm from './components/SetupForm';
import ChatInterface from './components/ChatInterface';
import ReportDashboard from './components/ReportDashboard';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [stage, setStage] = useState<AppStage>(AppStage.SETUP);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [initialAnalysis, setInitialAnalysis] = useState<InitialAnalysis | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [report, setReport] = useState<FeedbackReport | null>(null);

  // Phase 1: Start Analysis
  const handleStart = async (data: UserData) => {
    setUserData(data);
    setStage(AppStage.ANALYZING);
    
    try {
      const analysis = await geminiService.analyzeMatch(data.resume, data.jobDescription);
      setInitialAnalysis(analysis);
      
      // Initialize Chat
      const initialMessage: Message = {
        id: 'init-1',
        sender: Sender.AI,
        text: `Hello ${data.name}, I've reviewed your resume. Based on the job description, you're about a ${analysis.matchScore}% match. Let's discuss some areas where we need more detail. ${analysis.topicsToCover[0]}`,
        timestamp: Date.now()
      };
      setMessages([initialMessage]);
      
      // Attempt to speak the intro (Text-only fallback handled if fails)
      try {
        // We generate audio for the intro separately to create a wow factor on start
        const audioRes = await geminiService.generateInterviewResponse(
          [], 
          "Start the interview now.", 
          `Say exactly this: "${initialMessage.text}"`
        );
        if(audioRes.audioData) await playAudioResponse(audioRes.audioData);
      } catch (e) {
        console.warn("Intro audio failed", e);
      }

      setStage(AppStage.INTERVIEW);
    } catch (error) {
      console.error("Analysis failed", error);
      alert("Failed to analyze resume. Please check your API key or text input.");
      setStage(AppStage.SETUP);
    }
  };

  // Phase 2: Chat Loop
  const handleSendMessage = async (text: string) => {
    if (!userData || !initialAnalysis) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      sender: Sender.USER,
      text: text,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, newMessage]);
    setIsThinking(true);

    try {
      // Transform messages for context
      const history = messages.map(m => ({
        role: m.sender === Sender.USER ? 'user' : 'model',
        content: m.text
      }));

      const response = await geminiService.generateInterviewResponse(
        history,
        text,
        initialAnalysis.systemInstruction + "\n\nIMPORTANT: Keep responses concise (max 3 sentences). Ask follow-up questions."
      );

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: Sender.AI,
        text: response.text,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, aiMessage]);
      if (response.audioData) {
        await playAudioResponse(response.audioData);
      }
    } catch (error) {
      console.error("Chat error", error);
    } finally {
      setIsThinking(false);
    }
  };

  // Phase 3: End & Report
  const handleEndInterview = async () => {
    setStage(AppStage.ANALYZING); // Re-use loading state style or make a new one
    try {
      const history = messages.map(m => ({
        role: m.sender === Sender.USER ? 'user' : 'model',
        content: m.text
      }));
      const reportData = await geminiService.generateReport(history);
      setReport(reportData);
      setStage(AppStage.REPORT);
    } catch (error) {
      console.error("Report generation failed", error);
      setStage(AppStage.INTERVIEW); // Go back if fail
    }
  };

  const handleReset = () => {
    setMessages([]);
    setUserData(null);
    setInitialAnalysis(null);
    setReport(null);
    setStage(AppStage.SETUP);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans selection:bg-indigo-500/30">
      
      {/* Main Content Area */}
      <div className="relative z-10 min-h-screen flex flex-col">
        
        {/* Background Decoration */}
        <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-900/20 rounded-full blur-[120px] animate-pulse-slow" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-900/20 rounded-full blur-[120px] animate-pulse-slow" style={{animationDelay: '1.5s'}} />
        </div>

        {/* Navbar */}
        <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-cyan-400 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              IF
            </div>
            <span>InterviewForge</span>
          </div>
          <div className="text-sm text-slate-500">
            Powered by Gemini 2.5
          </div>
        </nav>

        {/* Stage Manager */}
        <main className="flex-1 flex flex-col items-center justify-center p-4">
          
          {stage === AppStage.SETUP && (
            <SetupForm onStart={handleStart} isLoading={false} />
          )}

          {stage === AppStage.ANALYZING && (
            <div className="text-center space-y-4">
              <div className="relative">
                <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 animate-pulse"></div>
                <Loader2 className="w-16 h-16 text-indigo-400 animate-spin relative z-10" />
              </div>
              <h2 className="text-2xl font-light text-slate-300">
                {messages.length > 0 ? "Generating Performance Report..." : "Analyzing Profile & Role..."}
              </h2>
              <p className="text-slate-500 animate-pulse">Synthesizing insights from Gemini...</p>
            </div>
          )}

          {stage === AppStage.INTERVIEW && (
            <ChatInterface 
              messages={messages} 
              onSendMessage={handleSendMessage} 
              isThinking={isThinking}
              onEndInterview={handleEndInterview}
            />
          )}

          {stage === AppStage.REPORT && report && initialAnalysis && (
            <ReportDashboard 
              report={report} 
              initialAnalysis={initialAnalysis}
              onReset={handleReset}
            />
          )}

        </main>
      </div>
    </div>
  );
};

export default App;