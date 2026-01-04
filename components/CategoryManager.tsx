
import React, { useState } from 'react';
import { Category } from '../types';

interface CategoryManagerProps {
  categories: Category[];
  onAdd: (name: string) => void;
  onDelete: (name: string) => void;
  usedCategories: Set<string>;
}

const CategoryManager: React.FC<CategoryManagerProps> = ({ categories, onAdd, onDelete, usedCategories }) => {
  const [newCat, setNewCat] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCat.trim()) {
      onAdd(newCat.trim());
      setNewCat('');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          placeholder="New category name..."
          className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-all shadow-sm"
        >
          Add
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {categories.map((cat) => (
          <div 
            key={cat} 
            className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl shadow-sm hover:border-indigo-200 transition-all group"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-400"></div>
              <span className="text-slate-700 font-medium">{cat}</span>
            </div>
            
            <button
              onClick={() => onDelete(cat)}
              className={`p-1.5 rounded-lg transition-all ${
                usedCategories.has(cat) 
                  ? 'text-slate-200 cursor-not-allowed' 
                  : 'text-slate-300 hover:text-rose-500 hover:bg-rose-50'
              }`}
              title={usedCategories.has(cat) ? "Category in use" : "Delete category"}
              disabled={usedCategories.has(cat)}
            >
              <i className="fas fa-trash-alt text-sm"></i>
            </button>
          </div>
        ))}
      </div>
      
      {categories.length === 0 && (
        <div className="text-center py-8 text-slate-400 italic">
          No categories found. Add one to get started!
        </div>
      )}
      
      <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl">
        <div className="flex gap-3">
          <i className="fas fa-info-circle text-amber-500 mt-1"></i>
          <p className="text-sm text-amber-800">
            <strong>Note:</strong> Categories currently being used by existing transactions cannot be deleted. Delete the transactions first or change their category.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CategoryManager;
