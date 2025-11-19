import { GoogleGenAI, Type, Modality } from "@google/genai";
import { InitialAnalysis, FeedbackReport } from "../types";

// Helper to decode and play audio
const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

const decodeAudioData = async (base64String: string) => {
  const binaryString = atob(base64String);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return await audioContext.decodeAudioData(bytes.buffer);
};

export const playAudioResponse = async (base64Audio: string) => {
  try {
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }
    const buffer = await decodeAudioData(base64Audio);
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    source.start(0);
  } catch (error) {
    console.error("Error playing audio:", error);
  }
};

class GeminiService {
  private ai: GoogleGenAI;
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.API_KEY || '';
    this.ai = new GoogleGenAI({ apiKey: this.apiKey });
  }

  // Step 1: Analyze Resume vs Job Description
  async analyzeMatch(resume: string, jobDesc: string): Promise<InitialAnalysis> {
    const model = this.ai.models;
    
    const prompt = `
      Role: Expert Technical Recruiter.
      Task: Analyze the following RESUME against the JOB DESCRIPTION.
      
      RESUME:
      ${resume}
      
      JOB DESCRIPTION:
      ${jobDesc}
      
      Output a JSON object containing:
      - matchScore (number 0-100)
      - keyGaps (array of strings, missing skills)
      - topicsToCover (array of strings, interview questions to ask)
      - systemInstruction (a paragraph instructing the AI interviewer on persona and focus areas based on gaps)
    `;

    const response = await model.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchScore: { type: Type.NUMBER },
            keyGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            topicsToCover: { type: Type.ARRAY, items: { type: Type.STRING } },
            systemInstruction: { type: Type.STRING },
          },
          required: ['matchScore', 'keyGaps', 'topicsToCover', 'systemInstruction']
        }
      }
    });

    if (!response.text) throw new Error("No response from Gemini");
    return JSON.parse(response.text) as InitialAnalysis;
  }

  // Step 2: Generate Interview Response (Text + Audio)
  async generateInterviewResponse(
    history: { role: string, content: string }[], 
    userMessage: string,
    systemInstruction: string
  ): Promise<{ text: string, audioData?: string }> {
    
    // Convert history format for Gemini
    // Note: In a real chat object we'd maintain state, but for stateless requests:
    const contents = [
      ...history.map(h => ({
        role: h.role,
        parts: [{ text: h.content }]
      })),
      {
        role: 'user',
        parts: [{ text: userMessage }]
      }
    ];

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        responseModalities: [Modality.AUDIO], // Requesting Audio directly
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Fenrir' },
          },
        },
      },
    });

    const candidate = response.candidates?.[0];
    const audioPart = candidate?.content?.parts?.[0];
    
    // The model returns audio. Unlike text models, we don't get a separate text field easily
    // if we only request AUDIO modality. 
    // However, for a CV project, we want to show the text too.
    // To get both text AND audio efficiently without 2 calls, we can use the standard flash model for text
    // and a separate call for TTS, OR just use the standard text model and skip TTS if quota is an issue.
    // BUT, the prompt requirements ask for world-class. Let's do a parallel fetch or just use the TTS model 
    // and acknowledge that getting the TRANSCRIPT from the TTS model is not standard yet in the simple generateContent.
    
    // Correction: The Guide says "Transform text input into... audio".
    // If we want conversational text + audio, we typically make a text generation call first, then TTS the result.
    // Let's switch strategy for reliability: 
    // 1. Call gemini-2.5-flash for the textual reply (intelligence).
    // 2. Call gemini-2.5-flash-preview-tts to speak that specific text.
    
    // 1. Get Text Logic
    const textResponse = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: { systemInstruction }
    });
    
    const replyText = textResponse.text || "I didn't catch that.";

    // 2. Get Audio for that text
    const ttsResponse = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: { parts: [{ text: replyText }] },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const audioData = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    return {
      text: replyText,
      audioData: audioData
    };
  }

  // Step 3: Generate Final Feedback Report
  async generateReport(conversationHistory: { role: string, content: string }[]): Promise<FeedbackReport> {
    const historyText = conversationHistory.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
    
    const prompt = `
      Analyze the following interview transcript. Provide a structured evaluation.
      TRANSCRIPT:
      ${historyText}
      
      Output JSON with:
      - metrics (object with numbers 0-100 for technicalKnowledge, communicationClarity, confidence, problemSolving, cultureFit)
      - strengths (array of strings)
      - improvements (array of strings)
      - hiringVerdict (string: "HIRE", "NO HIRE", or "STRONG HIRE")
      - detailedFeedback (string, markdown allowed)
    `;

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            metrics: {
                type: Type.OBJECT,
                properties: {
                    technicalKnowledge: {type: Type.NUMBER},
                    communicationClarity: {type: Type.NUMBER},
                    confidence: {type: Type.NUMBER},
                    problemSolving: {type: Type.NUMBER},
                    cultureFit: {type: Type.NUMBER}
                }
            },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
            hiringVerdict: { type: Type.STRING },
            detailedFeedback: { type: Type.STRING },
          }
        }
      }
    });

    if (!response.text) throw new Error("Failed to generate report");
    return JSON.parse(response.text) as FeedbackReport;
  }
}

export const geminiService = new GeminiService();