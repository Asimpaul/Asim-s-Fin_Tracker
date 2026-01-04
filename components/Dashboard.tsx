
import React, { useMemo, useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Transaction, Budget, TransactionType } from '../types';
import { getFinancialHealthScore } from '../services/geminiService';

interface DashboardProps {
  transactions: Transaction[];
  budgets: Budget[];
}

const Dashboard: React.FC<DashboardProps> = ({ transactions, budgets }) => {
  const [health, setHealth] = useState<{score: number, reason: string} | null>(null);
  const [loadingHealth, setLoadingHealth] = useState(false);

  useEffect(() => {
    if (transactions.length > 3) {
      setLoadingHealth(true);
      getFinancialHealthScore(transactions, budgets).then(res => {
        setHealth(res);
        setLoadingHealth(false);
      });
    }
  }, [transactions.length]);

  const chartData = useMemo(() => {
    const expenseByCategory = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);
    return Object.entries(expenseByCategory).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];
  const totalSpent = transactions.filter(t => t.type === TransactionType.EXPENSE).reduce((acc, t) => acc + t.amount, 0);
  const totalIncome = transactions.filter(t => t.type === TransactionType.INCOME).reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Top Cards & AI Health Score */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 rounded-3xl text-white shadow-2xl shadow-indigo-200">
            <p className="text-indigo-100 text-sm font-bold uppercase tracking-widest mb-2">Savings Rate</p>
            <div className="flex items-end gap-2 mb-6">
              <span className="text-5xl font-black">
                {totalIncome > 0 ? Math.round(((totalIncome - totalSpent) / totalIncome) * 100) : 0}%
              </span>
              <span className="text-indigo-200 text-lg mb-1">profit margin</span>
            </div>
            <div className="w-full bg-indigo-900/40 rounded-full h-3">
              <div 
                className="bg-white h-3 rounded-full transition-all duration-1000" 
                style={{ width: `${Math.min(100, Math.max(0, totalIncome > 0 ? ((totalIncome - totalSpent) / totalIncome) * 100 : 0))}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl shadow-slate-100 flex flex-col justify-between">
            <div>
              <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Total Monthly Spend</p>
              <h4 className="text-4xl font-black text-slate-800">₹{totalSpent.toLocaleString('en-IN')}</h4>
            </div>
            <div className="flex items-center gap-3 text-rose-500 font-bold mt-6 py-2 px-4 bg-rose-50 rounded-2xl w-fit">
              <i className="fas fa-chart-line"></i>
              <span>{transactions.length} Transactions</span>
            </div>
          </div>
        </div>

        {/* AI Health Dial */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl shadow-slate-100 relative overflow-hidden flex flex-col items-center justify-center text-center">
          <div className="absolute top-0 right-0 p-4 opacity-5">
             <i className="fas fa-microchip text-8xl"></i>
          </div>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Financial Health Score</p>
          
          <div className="relative w-32 h-32 flex items-center justify-center mb-4">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
              <circle 
                cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="10" fill="transparent" 
                strokeDasharray={364.4} strokeDashoffset={364.4 - (364.4 * (health?.score || 0)) / 100}
                className={`${(health?.score || 0) > 70 ? 'text-emerald-500' : (health?.score || 0) > 40 ? 'text-amber-500' : 'text-rose-500'} transition-all duration-1000 ease-out`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-3xl font-black text-slate-800">{loadingHealth ? '...' : health?.score || '??'}</span>
          </div>
          
          <p className="text-sm font-bold text-slate-600 line-clamp-2 italic px-2">
            "{loadingHealth ? 'AI is analyzing...' : health?.reason || 'Add data to see your score'}"
          </p>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-slate-800 font-bold mb-8">Category Pulse</h3>
          <div className="h-[250px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {chartData.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-300">
                <i className="fas fa-chart-pie text-4xl mb-3"></i>
                <p className="font-medium">Waiting for data...</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-slate-800 font-bold mb-8">Expense DNA</h3>
          <div className="h-[250px]">
             {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chartData} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={10} dataKey="value">
                    {chartData.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => `₹${v.toLocaleString('en-IN')}`} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-300">
                <i className="fas fa-dna text-4xl mb-3"></i>
                <p className="font-medium">No DNA sequences yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
