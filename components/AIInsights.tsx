
import React from 'react';

interface AIInsightsProps {
  insight: string | null;
  loading: boolean;
  onRefresh: () => void;
}

const AIInsights: React.FC<AIInsightsProps> = ({ insight, loading, onRefresh }) => {
  return (
    <div className="bg-gradient-to-br from-slate-900 to-indigo-950 p-8 rounded-[2rem] relative overflow-hidden text-white shadow-2xl shadow-indigo-100">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500 rounded-full blur-[80px] opacity-20"></div>
      
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/50">
            <i className="fas fa-brain text-xl"></i>
          </div>
          <div>
            <h3 className="font-black text-lg tracking-tight">FinVue Brain</h3>
            <span className="text-xs text-indigo-300 font-bold uppercase tracking-widest">Active Intelligence</span>
          </div>
        </div>
        <button 
          onClick={onRefresh}
          disabled={loading}
          className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center hover:bg-indigo-500 transition-all disabled:opacity-20"
        >
          <i className={`fas fa-sync-alt ${loading ? 'animate-spin' : ''}`}></i>
        </button>
      </div>

      <div className="relative min-h-[120px]">
        {loading ? (
          <div className="space-y-4">
            <div className="h-4 bg-indigo-400/20 rounded-full w-full animate-pulse"></div>
            <div className="h-4 bg-indigo-400/20 rounded-full w-[90%] animate-pulse"></div>
            <div className="h-4 bg-indigo-400/20 rounded-full w-[80%] animate-pulse"></div>
          </div>
        ) : insight ? (
          <div className="space-y-4">
            <div className="prose prose-invert prose-indigo max-w-none text-indigo-100 font-medium leading-relaxed italic border-l-4 border-indigo-500 pl-6">
              {insight}
            </div>
            <div className="flex items-center gap-2 pt-4">
               <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase">Personalized</span>
               <span className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase">Live Analysis</span>
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="text-indigo-300/60 text-sm font-bold mb-6">"Feed me data, and I'll optimize your future."</p>
            <button 
              onClick={onRefresh}
              className="px-8 py-3 bg-indigo-600 rounded-2xl font-black text-sm hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-500/40"
            >
              UNLOCK AI POWER
            </button>
          </div>
        )}
      </div>

      <div className="mt-8 pt-6 border-t border-indigo-900/50 flex items-center justify-between text-[10px] text-indigo-500 font-black uppercase tracking-widest">
        <span>Model: Gemini 3 Flash</span>
        <div className="flex gap-1">
          <div className="w-1 h-1 bg-emerald-500 rounded-full"></div>
          <div className="w-1 h-1 bg-emerald-500 rounded-full animate-ping"></div>
        </div>
      </div>
    </div>
  );
};

export default AIInsights;
