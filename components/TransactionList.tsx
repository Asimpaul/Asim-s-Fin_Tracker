
import React from 'react';
import { Transaction, TransactionType } from '../types';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

const TransactionList: React.FC<TransactionListProps> = ({ transactions, onDelete }) => {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="fas fa-ghost text-slate-300 text-2xl"></i>
        </div>
        <p className="text-slate-400">No transactions recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="text-left border-b border-slate-100">
            <th className="pb-4 font-semibold text-slate-500 text-sm">Category</th>
            <th className="pb-4 font-semibold text-slate-500 text-sm">Note</th>
            <th className="pb-4 font-semibold text-slate-500 text-sm">Date</th>
            <th className="pb-4 font-semibold text-slate-500 text-sm text-right">Amount</th>
            <th className="pb-4"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {transactions.map((tx) => (
            <tr key={tx.id} className="group hover:bg-slate-50 transition-colors">
              <td className="py-4">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs ${
                    tx.type === TransactionType.INCOME ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                  }`}>
                    <i className={tx.type === TransactionType.INCOME ? 'fas fa-arrow-down' : 'fas fa-arrow-up'}></i>
                  </div>
                  <span className="font-medium text-slate-700">{tx.category}</span>
                </div>
              </td>
              <td className="py-4 text-slate-500 text-sm">{tx.note || '—'}</td>
              <td className="py-4 text-slate-400 text-xs">{new Date(tx.date).toLocaleDateString()}</td>
              <td className={`py-4 text-right font-bold ${
                tx.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-slate-800'
              }`}>
                {tx.type === TransactionType.INCOME ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
              </td>
              <td className="py-4 text-right pr-2">
                <button 
                  onClick={() => onDelete(tx.id)}
                  className="p-2 text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <i className="fas fa-trash-alt"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionList;
