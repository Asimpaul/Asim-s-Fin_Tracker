
import React, { useState, useEffect } from 'react';
import { Transaction, Budget, TransactionType, Category } from './types';
import Dashboard from './components/Dashboard';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import AIInsights from './components/AIInsights';
import BudgetManager from './components/BudgetManager';
import CategoryManager from './components/CategoryManager';
import Reports from './components/Reports';
import { getFinancialInsights } from './services/geminiService';

const STORAGE_KEY = 'finvue_data_v2';

const INITIAL_CATEGORIES: Category[] = [
  'Food', 'Transport', 'Housing', 'Entertainment', 'Utilities', 
  'Health', 'Shopping', 'Salary', 'Investments', 'Other'
];

const DEFAULT_BUDGETS: Budget[] = [
  { category: 'Food', limit: 5000 },
  { category: 'Housing', limit: 15000 },
  { category: 'Transport', limit: 3000 },
  { category: 'Entertainment', limit: 2000 },
];

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>(DEFAULT_BUDGETS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'reports' | 'budgets' | 'categories'>('dashboard');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setTransactions(parsed.transactions || []);
        setBudgets(parsed.budgets || DEFAULT_BUDGETS);
        setCategories(parsed.categories || INITIAL_CATEGORIES);
      } catch (e) { console.error(e); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ transactions, budgets, categories }));
  }, [transactions, budgets, categories]);

  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = { ...newTx, id: Math.random().toString(36).substring(2, 9) };
    setTransactions(prev => [transaction, ...prev]);
  };

  const handleDeleteTransaction = (id: string) => setTransactions(prev => prev.filter(t => t.id !== id));
  const handleUpdateBudget = (category: Category, limit: number) => {
    setBudgets(prev => {
      const exists = prev.find(b => b.category === category);
      if (exists) return prev.map(b => b.category === category ? { ...b, limit } : b);
      return [...prev, { category, limit }];
    });
  };
  const handleAddCategory = (name: string) => { if (!categories.includes(name)) setCategories(prev => [...prev, name]); };
  const handleDeleteCategory = (name: string) => { setCategories(prev => prev.filter(c => c !== name)); setBudgets(prev => prev.filter(b => b.category !== name)); };

  const refreshInsights = async () => {
    if (transactions.length === 0) return;
    setLoadingAI(true);
    const insight = await getFinancialInsights(transactions, budgets);
    setAiInsight(insight);
    setLoadingAI(false);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Premium Sidebar */}
      <nav className="w-full md:w-80 bg-slate-900 text-white p-8 flex flex-col sticky top-0 md:h-screen overflow-y-auto">
        <div className="flex items-center gap-4 mb-14">
          <div className="w-12 h-12 bg-gradient-to-tr from-indigo-500 to-indigo-700 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-500/30">
            <i className="fas fa-shield-halved text-2xl"></i>
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight leading-none">FinVue</h1>
            <span className="text-[10px] text-indigo-400 font-black tracking-[0.2em] uppercase">Enterprise AI</span>
          </div>
        </div>

        <div className="flex-1 space-y-4">
          {[
            { id: 'dashboard', icon: 'fa-layer-group', label: 'Overview' },
            { id: 'transactions', icon: 'fa-list-check', label: 'Ledger' },
            { id: 'reports', icon: 'fa-chart-pie', label: 'Analytics' },
            { id: 'budgets', icon: 'fa-piggy-bank', label: 'Planning' },
            { id: 'categories', icon: 'fa-tags', label: 'Settings' }
          ].map((item) => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold transition-all ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 translate-x-1' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'}`}
            >
              <i className={`fas ${item.icon} w-5`}></i>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-auto pt-8 border-t border-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs">
            <i className="fas fa-user"></i>
          </div>
          <div>
             <p className="text-xs font-bold text-slate-300">Asim Tracker</p>
             <p className="text-[10px] font-bold text-slate-600 uppercase">Personal Tier</p>
          </div>
        </div>
      </nav>

      {/* Main Experience */}
      <main className="flex-1 overflow-y-auto p-6 md:p-12 lg:p-16 max-w-7xl mx-auto w-full">
        <header className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-2 tracking-tight">
              {activeTab === 'dashboard' ? 'Dashboard' : activeTab === 'transactions' ? 'Transaction Ledger' : activeTab === 'reports' ? 'Advanced Analytics' : activeTab === 'budgets' ? 'Budget Studio' : 'Control Center'}
            </h2>
            <p className="text-slate-400 font-bold text-lg uppercase tracking-widest text-sm">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
          
          <div className="flex gap-4">
            <button 
              onClick={refreshInsights}
              disabled={loadingAI}
              className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 rounded-2xl shadow-xl hover:shadow-indigo-100 hover:border-indigo-200 transition-all font-black text-sm disabled:opacity-50 group"
            >
              <i className={`fas fa-wand-magic-sparkles transition-transform group-hover:rotate-12 ${loadingAI ? 'animate-pulse text-indigo-500' : 'text-indigo-600'}`}></i>
              <span>Analyze Data</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-12">
            {activeTab === 'dashboard' && (
              <>
                <Dashboard transactions={transactions} budgets={budgets} />
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-black mb-8 text-slate-800">New Entry</h3>
                  <TransactionForm onAdd={handleAddTransaction} categories={categories} />
                </div>
              </>
            )}
            
            {activeTab === 'transactions' && (
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm min-h-[600px]">
                <h3 className="text-xl font-black mb-8">History Repository</h3>
                <TransactionList transactions={transactions} onDelete={handleDeleteTransaction} />
              </div>
            )}

            {activeTab === 'reports' && <Reports transactions={transactions} />}

            {activeTab === 'budgets' && (
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                <h3 className="text-xl font-black mb-8 text-slate-800">Financial Guardrails</h3>
                <BudgetManager budgets={budgets} onUpdate={handleUpdateBudget} categories={categories} />
              </div>
            )}

            {activeTab === 'categories' && (
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                <h3 className="text-xl font-black mb-8 text-slate-800">Schema Management</h3>
                <CategoryManager 
                  categories={categories} onAdd={handleAddCategory} onDelete={handleDeleteCategory}
                  usedCategories={new Set(transactions.map(t => t.category))}
                />
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4 space-y-10">
            <AIInsights insight={aiInsight} loading={loadingAI} onRefresh={refreshInsights} />
            
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-100">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8">Snapshot Summary</h3>
              <div className="space-y-6">
                <div className="flex justify-between items-center group">
                  <span className="text-slate-500 font-bold group-hover:text-slate-800 transition-colors">Balance</span>
                  <span className="font-black text-slate-900 text-2xl">
                    ₹{(transactions.reduce((acc, t) => t.type === TransactionType.INCOME ? acc + t.amount : acc - t.amount, 0)).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-4 bg-emerald-50 rounded-2xl flex justify-between items-center">
                  <span className="text-emerald-700 text-xs font-black uppercase">Flow In</span>
                  <span className="font-black text-emerald-600">
                    +₹{(transactions.filter(t => t.type === TransactionType.INCOME).reduce((acc, t) => acc + t.amount, 0)).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-4 bg-rose-50 rounded-2xl flex justify-between items-center">
                  <span className="text-rose-700 text-xs font-black uppercase">Flow Out</span>
                  <span className="font-black text-rose-600">
                    -₹{(transactions.filter(t => t.type === TransactionType.EXPENSE).reduce((acc, t) => acc + t.amount, 0)).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
