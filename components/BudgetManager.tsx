
import React, { useState } from 'react';
import { Budget, Category } from '../types';

interface BudgetManagerProps {
  budgets: Budget[];
  categories: Category[];
  onUpdate: (category: Category, limit: number) => void;
}

const BudgetManager: React.FC<BudgetManagerProps> = ({ budgets, categories, onUpdate }) => {
  const [editing, setEditing] = useState<Category | null>(null);
  const [tempVal, setTempVal] = useState('');

  const handleSave = (cat: Category) => {
    const val = parseFloat(tempVal);
    if (!isNaN(val)) {
      onUpdate(cat, val);
    }
    setEditing(null);
  };

  // Filter out income-like categories for budgeting if you want, or just show all
  const budgetableCategories = categories.filter(c => c !== 'Salary');

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {budgetableCategories.map((cat) => {
        const budget = budgets.find(b => b.category === cat);
        const limit = budget?.limit || 0;
        
        return (
          <div key={cat} className="p-4 rounded-xl bg-slate-50 border border-slate-100 group">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-semibold text-slate-700">{cat}</span>
              {editing === cat ? (
                <div className="flex items-center gap-2">
                  <input
                    autoFocus
                    type="number"
                    value={tempVal}
                    onChange={(e) => setTempVal(e.target.value)}
                    className="w-20 px-2 py-1 text-xs border border-indigo-300 rounded focus:outline-none"
                    placeholder="Limit"
                  />
                  <button onClick={() => handleSave(cat)} className="text-emerald-500 hover:text-emerald-600">
                    <i className="fas fa-check"></i>
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => { setEditing(cat); setTempVal(limit.toString()); }}
                  className="text-slate-400 hover:text-indigo-600 transition-colors text-xs"
                >
                  <i className="fas fa-pen mr-1"></i> Edit
                </button>
              )}
            </div>
            
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-slate-800">₹{limit.toLocaleString('en-IN')}</span>
              <span className="text-slate-400 text-xs">/ month</span>
            </div>

            <div className="mt-4 w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
               <div className="bg-indigo-400 h-full w-[0%] rounded-full opacity-30"></div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default BudgetManager;
