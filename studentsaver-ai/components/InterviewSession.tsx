
import React, { useState, useEffect, useCallback } from 'react';
import { FinancialGoal, Expense } from '../types';
import { generateInterviewQuestion } from '../services/geminiService';

interface InterviewSessionProps {
  goal: FinancialGoal;
  expenses: Expense[];
  onComplete: (answer: string) => void;
  onBack: () => void;
}

const InterviewSession: React.FC<InterviewSessionProps> = ({ goal, expenses, onComplete, onBack }) => {
  const [question, setQuestion] = useState<string>('');
  const [answer, setAnswer] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRegenerating, setIsRegenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestion = useCallback(async (isRetry = false) => {
    if (isRetry) setError(null);
    
    const loadingSetter = isRetry ? setIsLoading : (question ? setIsRegenerating : setIsLoading);
    loadingSetter(true);

    try {
      const q = await generateInterviewQuestion(goal, expenses);
      setQuestion(q);
    } catch (err) {
      console.error("Interview Question Error:", err);
      setError("We couldn't reach the AI advisor. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
      setIsRegenerating(false);
    }
  }, [goal, expenses, question]);

  useEffect(() => {
    fetchQuestion();
  }, []); // Only on mount

  const handleRegenerate = () => {
    fetchQuestion();
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center animate-fadeIn" role="status" aria-label="Loading AI Advisor">
        <div className="relative w-20 h-20 mx-auto mb-8">
          <div className="absolute inset-0 bg-indigo-100 rounded-full animate-ping opacity-25"></div>
          <div className="relative w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-xl shadow-indigo-100">
            <i className="fas fa-brain text-3xl animate-pulse" aria-hidden="true"></i>
          </div>
        </div>
        <h3 className="text-2xl font-bold text-slate-800 mb-2">Analyzing Your Profile</h3>
        <p className="text-slate-600 font-medium max-w-xs mx-auto">Our AI is crafting a specific question to better understand your student lifestyle in Ghana...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border-2 border-red-50 p-10 text-center animate-fadeIn" role="alert">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6" aria-hidden="true">
          <i className="fas fa-wifi text-2xl"></i>
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">Connection Issue</h3>
        <p className="text-slate-600 mb-8 font-medium">{error}</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button 
            onClick={() => fetchQuestion(true)} 
            className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <i className="fas fa-sync" aria-hidden="true"></i> Retry
          </button>
          <button 
            onClick={onBack} 
            className="px-8 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-all focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <section className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-10 animate-slideUp" aria-labelledby="interview-title">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100" aria-hidden="true">
            <i className="fas fa-robot text-xl"></i>
          </div>
          <div>
            <h2 id="interview-title" className="text-xl font-bold text-slate-800 leading-tight">AI Advisor Insight</h2>
            <p className="text-sm text-slate-600 font-bold uppercase tracking-wider">Personal Interview</p>
          </div>
        </div>
        <button 
          onClick={handleRegenerate}
          disabled={isRegenerating}
          className={`p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ${isRegenerating ? 'animate-spin' : ''}`}
          aria-label="Regenerate interview question"
        >
          <i className="fas fa-sync-alt" aria-hidden="true"></i>
        </button>
      </div>

      <div className={`relative transition-all duration-300 ${isRegenerating ? 'opacity-50 scale-[0.98]' : 'opacity-100 scale-100'}`}>
        <div className="bg-gradient-to-br from-indigo-50/50 to-white border-2 border-indigo-100 rounded-2xl p-6 mb-8 relative shadow-sm">
          <div className="absolute -top-3 left-8 w-6 h-6 bg-indigo-50 border-t-2 border-l-2 border-indigo-100 rotate-45" aria-hidden="true"></div>
          <p className="text-lg md:text-xl text-slate-800 font-semibold italic leading-relaxed" aria-live="polite">
            "{question}"
          </p>
          {isRegenerating && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[1px] rounded-2xl" role="status">
              <p className="text-indigo-600 font-bold flex items-center gap-2">
                <i className="fas fa-circle-notch animate-spin" aria-hidden="true"></i> Refreshing...
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mb-8">
        <div className="flex justify-between items-end mb-2">
          <label htmlFor="user-answer" className="text-sm font-bold text-slate-700 uppercase tracking-wider">Your Response</label>
          <span 
            id="char-counter"
            className={`text-xs font-bold ${answer.length < 10 ? 'text-slate-500' : 'text-indigo-600'}`}
            aria-live="polite"
          >
            {answer.length} characters
          </span>
        </div>
        <textarea 
          id="user-answer"
          className="w-full p-6 rounded-2xl border-2 border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-500 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none min-h-[160px] transition-all font-medium text-lg shadow-inner focus-visible:ring-offset-2"
          placeholder="Tell us about your spending habits, part-time work, or any recurring costs like mobile bundles and hostel fees..."
          value={answer}
          onChange={e => setAnswer(e.target.value)}
          aria-describedby="char-counter char-help"
        ></textarea>
        <p id="char-help" className="mt-3 text-xs text-slate-500 flex items-center gap-2 font-medium">
          <i className="fas fa-info-circle text-indigo-500" aria-hidden="true"></i> 
          More details help the AI create a more accurate savings strategy for you.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <button 
          onClick={onBack}
          className="order-2 sm:order-1 flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-4 rounded-2xl transition-all border border-slate-200 focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
        >
          Go Back
        </button>
        <button 
          onClick={() => onComplete(answer)}
          disabled={!answer.trim() || answer.length < 5 || isRegenerating}
          className={`order-1 sm:order-2 flex-[2] text-white font-bold py-4 rounded-2xl shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 focus:ring-2 focus:ring-offset-2 ${
            answer.trim().length >= 5 && !isRegenerating
              ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200 focus:ring-indigo-500' 
              : 'bg-slate-300 cursor-not-allowed shadow-none'
          }`}
        >
          {isRegenerating ? 'Waiting for AI...' : 'Generate My Budget Strategy'} 
          {!isRegenerating && <i className="fas fa-rocket ml-1" aria-hidden="true"></i>}
        </button>
      </div>
    </section>
  );
};

export default InterviewSession;
