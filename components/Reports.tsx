
import React, { useMemo, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, PieChart, Pie, Legend
} from 'recharts';
import { Transaction, TransactionType } from '../types';

interface ReportsProps {
  transactions: Transaction[];
}

type TimePeriod = 'week' | 'month' | 'year' | 'all' | 'custom';

const Reports: React.FC<ReportsProps> = ({ transactions }) => {
  const [timeFilter, setTimeFilter] = useState<TimePeriod>('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#475569'];

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    return transactions.filter(t => {
      const tDate = new Date(t.date);
      if (timeFilter === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(now.getDate() - 7);
        return tDate >= weekAgo;
      }
      if (timeFilter === 'month') {
        return tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
      }
      if (timeFilter === 'year') {
        return tDate.getFullYear() === now.getFullYear();
      }
      if (timeFilter === 'custom' && startDate && endDate) {
        return tDate >= new Date(startDate) && tDate <= new Date(endDate);
      }
      return true;
    });
  }, [transactions, timeFilter, startDate, endDate]);

  const stats = useMemo(() => {
    const income = filteredTransactions.filter(t => t.type === TransactionType.INCOME).reduce((s, t) => s + t.amount, 0);
    const expense = filteredTransactions.filter(t => t.type === TransactionType.EXPENSE).reduce((s, t) => s + t.amount, 0);
    return { income, expense, net: income - expense };
  }, [filteredTransactions]);

  const totalsData = [
    { name: 'Income', value: stats.income, fill: '#10b981' },
    { name: 'Expense', value: stats.expense, fill: '#ef4444' }
  ];

  const categoryBreakdown = useMemo(() => {
    const breakdown: Record<string, { income: number; expense: number }> = {};
    filteredTransactions.forEach(t => {
      if (!breakdown[t.category]) breakdown[t.category] = { income: 0, expense: 0 };
      if (t.type === TransactionType.INCOME) breakdown[t.category].income += t.amount;
      else breakdown[t.category].expense += t.amount;
    });
    return Object.entries(breakdown).map(([name, vals]) => ({ name, ...vals })).filter(i => i.income > 0 || i.expense > 0);
  }, [filteredTransactions]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Period Selector & Stats */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <i className="fas fa-filter"></i>
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-800">Advanced Filters</h4>
              <p className="text-sm text-slate-500">Analyze your money flow</p>
            </div>
          </div>
          <div className="flex bg-slate-100 p-1.5 rounded-2xl">
            {['week', 'month', 'year', 'all', 'custom'].map((val) => (
              <button
                key={val}
                onClick={() => setTimeFilter(val as TimePeriod)}
                className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
                  timeFilter === val ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
        </div>

        {timeFilter === 'custom' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100 animate-in slide-in-from-top duration-300">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">From</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">To</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
          </div>
        )}

        {/* Period Summary Snapshot */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-100">
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
            <p className="text-xs font-bold text-emerald-600 uppercase mb-1">Period Income</p>
            <p className="text-xl font-black text-emerald-700">₹{stats.income.toLocaleString('en-IN')}</p>
          </div>
          <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100">
            <p className="text-xs font-bold text-rose-600 uppercase mb-1">Period Expense</p>
            <p className="text-xl font-black text-rose-700">₹{stats.expense.toLocaleString('en-IN')}</p>
          </div>
          <div className={`p-4 rounded-2xl border ${stats.net >= 0 ? 'bg-indigo-50 border-indigo-100' : 'bg-amber-50 border-amber-100'}`}>
            <p className={`text-xs font-bold uppercase mb-1 ${stats.net >= 0 ? 'text-indigo-600' : 'text-amber-600'}`}>Net Savings</p>
            <p className={`text-xl font-black ${stats.net >= 0 ? 'text-indigo-700' : 'text-amber-700'}`}>₹{stats.net.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>

      {filteredTransactions.length === 0 ? (
        <div className="bg-white p-20 rounded-3xl border border-slate-200 text-center">
          <i className="fas fa-search text-4xl text-slate-200 mb-4 block"></i>
          <p className="text-slate-400 font-medium">No transactions found for this period.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-8">Income vs Expense</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={totalsData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)'}} />
                  <Bar dataKey="value" radius={[12, 12, 0, 0]} barSize={60}>
                    {totalsData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-8">Category Breakdown</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryBreakdown} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={8} dataKey="expense">
                    {categoryBreakdown.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
