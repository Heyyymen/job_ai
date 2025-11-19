import React, { useRef, useEffect, useState } from 'react';
import { Send, Mic, Volume2, StopCircle } from 'lucide-react';
import { Message, Sender } from '../types';

interface Props {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isThinking: boolean;
  onEndInterview: () => void;
}

const ChatInterface: React.FC<Props> = ({ messages, onSendMessage, isThinking, onEndInterview }) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const handleSend = () => {
    if (inputValue.trim() && !isThinking) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-[90vh] w-full max-w-5xl mx-auto bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/90">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <h2 className="font-semibold text-slate-200">Interview Session (Live)</h2>
        </div>
        <button 
          onClick={onEndInterview}
          className="flex items-center gap-2 text-xs font-bold text-red-400 hover:text-red-300 border border-red-900/50 hover:bg-red-900/20 px-3 py-1.5 rounded-lg transition-colors"
        >
          <StopCircle size={14} />
          END SESSION
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === Sender.USER ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] lg:max-w-[70%] p-4 rounded-2xl shadow-lg ${
                msg.sender === Sender.USER
                  ? 'bg-indigo-600 text-white rounded-br-none'
                  : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
              }`}
            >
              <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</div>
              {msg.sender === Sender.AI && (
                <div className="mt-2 flex justify-end opacity-50">
                  <Volume2 size={14} />
                </div>
              )}
            </div>
          </div>
        ))}
        
        {isThinking && (
          <div className="flex justify-start">
             <div className="bg-slate-800 p-4 rounded-2xl rounded-bl-none border border-slate-700 flex items-center gap-2">
                <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms'}}></span>
                <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms'}}></span>
                <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms'}}></span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-900 border-t border-slate-800">
        <div className="relative flex items-center">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your answer..."
            disabled={isThinking}
            className="w-full bg-slate-950 border border-slate-700 text-white placeholder-slate-500 rounded-full py-4 pl-6 pr-32 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all disabled:opacity-50"
          />
          
          <div className="absolute right-2 flex items-center gap-2">
            {/* Mic Button - Visual only for this demo, strictly text input requested by prompt constraints unless full Web Speech implementation */}
            <button className="p-2 text-slate-400 hover:text-white transition-colors" title="Microphone (Demo)">
              <Mic size={20} />
            </button>
            
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isThinking}
              className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full transition-all disabled:opacity-50 disabled:bg-slate-700"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
        <p className="text-center text-xs text-slate-500 mt-3">
          AI may produce inaccurate information. Treat this as a simulation.
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;