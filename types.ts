export enum AppStage {
  SETUP = 'SETUP',
  ANALYZING = 'ANALYZING',
  INTERVIEW = 'INTERVIEW',
  REPORT = 'REPORT'
}

export enum Sender {
  USER = 'USER',
  AI = 'AI'
}

export interface Message {
  id: string;
  sender: Sender;
  text: string;
  timestamp: number;
}

export interface UserData {
  name: string;
  resume: string;
  jobDescription: string;
}

export interface InitialAnalysis {
  matchScore: number;
  keyGaps: string[];
  topicsToCover: string[];
  systemInstruction: string;
}

export interface FeedbackMetrics {
  technicalKnowledge: number;
  communicationClarity: number;
  confidence: number;
  problemSolving: number;
  cultureFit: number;
}

export interface FeedbackReport {
  metrics: FeedbackMetrics;
  strengths: string[];
  improvements: string[];
  hiringVerdict: string;
  detailedFeedback: string;
}