import React, { useState } from 'react';
import { askAiCoach } from '../services/geminiService';

interface AiCoachModalProps {
  isOpen: boolean;
  onClose: () => void;
  context: string;
}

const AiCoachModal: React.FC<AiCoachModalProps> = ({ isOpen, onClose, context }) => {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setResponse(null);
    const answer = await askAiCoach(context, question);
    setResponse(answer);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-surface border border-slate-700 w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
            AI Form Coach
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        {!response ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-slate-300 text-sm">
              Ask about your form, alternatives, or cues for the current exercise: <br/>
              <span className="text-xs italic text-slate-500">{context.slice(0, 50)}...</span>
            </p>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., My lower back hurts on this row..."
              className="w-full bg-black/50 border border-slate-600 rounded-lg p-3 text-white focus:outline-none focus:border-primary h-24 resize-none"
            />
            <button 
              type="submit" 
              disabled={loading || !question.trim()}
              className="w-full py-3 bg-gradient-to-r from-primary to-yellow-600 text-black font-bold rounded-lg hover:brightness-110 disabled:opacity-50 flex justify-center items-center"
            >
              {loading ? (
                <span className="animate-spin h-5 w-5 border-2 border-black border-t-transparent rounded-full mr-2"></span>
              ) : "Ask Coach"}
            </button>
          </form>
        ) : (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-slate-800 p-4 rounded-lg border-l-4 border-primary">
              <p className="text-white leading-relaxed">{response}</p>
            </div>
            <button 
              onClick={() => { setResponse(null); setQuestion(''); }}
              className="w-full py-2 bg-slate-700 text-white font-medium rounded-lg hover:bg-slate-600"
            >
              Ask Another Question
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AiCoachModal;
