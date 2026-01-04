
import React, { useState } from 'react';
import { TransactionType, Category, Transaction } from '../types';
import { suggestCategory } from '../services/geminiService';

interface TransactionFormProps {
  onAdd: (tx: Omit<Transaction, 'id'>) => void;
  categories: Category[];
}

const TransactionForm: React.FC<TransactionFormProps> = ({ onAdd, categories }) => {
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>(categories[0] || 'Other');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [suggesting, setSuggesting] = useState(false);

  const handleSuggest = async () => {
    if (!note || note.length < 3) return;
    setSuggesting(true);
    const suggested = await suggestCategory(note, categories);
    setCategory(suggested);
    setSuggesting(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;
    onAdd({ type, amount: parseFloat(amount), category, date, note });
    setAmount('');
    setNote('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex p-1.5 bg-slate-100 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => setType(TransactionType.EXPENSE)}
          className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${type === TransactionType.EXPENSE ? 'bg-white shadow-lg text-rose-600' : 'text-slate-500'}`}
        >
          EXPENSE
        </button>
        <button
          type="button"
          onClick={() => setType(TransactionType.INCOME)}
          className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${type === TransactionType.INCOME ? 'bg-white shadow-lg text-emerald-600' : 'text-slate-500'}`}
        >
          INCOME
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Amount</label>
          <div className="relative group">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 font-bold group-focus-within:text-indigo-500 transition-colors">₹</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full pl-10 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 transition-all text-lg font-bold"
              placeholder="0.00"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Note</label>
          <div className="relative group">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 transition-all font-medium"
              placeholder="What was this for?"
            />
            <button 
              type="button"
              onClick={handleSuggest}
              disabled={suggesting || note.length < 3}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all disabled:opacity-30 disabled:hover:bg-indigo-50 disabled:hover:text-indigo-600"
              title="AI Magic Categorization"
            >
              <i className={`fas fa-wand-magic-sparkles ${suggesting ? 'animate-spin' : ''}`}></i>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-100 appearance-none font-bold text-slate-700"
          >
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all font-bold text-slate-700"
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full py-5 bg-slate-900 hover:bg-black text-white font-black text-lg rounded-2xl shadow-2xl shadow-slate-200 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
      >
        <i className="fas fa-check-circle"></i>
        SECURE TRANSACTION
      </button>
    </form>
  );
};

export default TransactionForm;
