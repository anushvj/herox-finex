
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Expense, Category, Theme } from '../types';

interface DashboardProps {
  expenses: Expense[];
  theme?: Theme;
}

const THEME_COLORS: Record<Theme, string[]> = {
  default: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6366F1', '#14B8A6'],
  avengers: ['#A2111E', '#FFD700', '#C0C0C0', '#4169E1', '#8B0000', '#DAA520', '#1C1C1C', '#D1121C'],
  superman: ['#0038A8', '#ED1C24', '#FFD700', '#F0F0F0', '#002671', '#C61A21', '#E6C100', '#A5A5A5'],
  xmen: ['#002D58', '#FBD007', '#D1121C', '#1E1E1E', '#7F8C8D', '#2C3E50', '#F1C40F', '#E74C3C']
};

export const Dashboard: React.FC<DashboardProps> = ({ expenses, theme = 'default' }) => {
  const currentColors = THEME_COLORS[theme];
  const isThemed = theme !== 'default';

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    expenses.filter(e => e.type === 'expense').forEach(e => {
      counts[e.category] = (counts[e.category] || 0) + e.amount;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const timelineData = useMemo(() => {
    const days: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days[d.toISOString().split('T')[0]] = 0;
    }
    expenses.filter(e => e.type === 'expense').forEach(e => {
      if (days[e.date] !== undefined) {
        days[e.date] += e.amount;
      }
    });
    return Object.entries(days).map(([date, amount]) => ({ 
      date: date.split('-').slice(1).join('/'), 
      amount 
    }));
  }, [expenses]);

  const totalSpent = expenses.filter(e => e.type === 'expense').reduce((a, b) => a + b.amount, 0);

  const containerClass = `p-6 rounded-3xl shadow-2xl border transition-all duration-500 backdrop-blur-xl ${
    isThemed ? 'bg-black/40 border-white/10' : 'bg-white border-gray-100'
  }`;

  const labelClass = `text-[10px] font-bold uppercase tracking-widest ${isThemed ? 'text-gray-400' : 'text-gray-500'}`;
  const valueClass = `text-3xl font-black mt-1 ${isThemed ? 'text-white' : 'text-gray-900'}`;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={containerClass}>
          <p className={labelClass}>Total Spent</p>
          <p className={valueClass}>₹{totalSpent.toFixed(2)}</p>
        </div>
        <div className={containerClass}>
          <p className={labelClass}>Total Income</p>
          <p className="text-3xl font-black text-green-500 mt-1">
            ₹{expenses.filter(e => e.type === 'income').reduce((a, b) => a + b.amount, 0).toFixed(2)}
          </p>
        </div>
        <div className={containerClass}>
          <p className={labelClass}>Net Balance</p>
          <p className={`text-3xl font-black mt-1 ${isThemed ? 'text-blue-400' : 'text-blue-600'}`}>
            ₹{(expenses.filter(e => e.type === 'income').reduce((a, b) => a + b.amount, 0) - totalSpent).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`${containerClass} h-[400px]`}>
          <h3 className={`text-lg font-black tracking-tight mb-4 ${isThemed ? 'text-white' : 'text-gray-900'}`}>Category Breakdown</h3>
          <ResponsiveContainer width="100%" height="90%">
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={currentColors[index % currentColors.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: isThemed ? 'rgba(0,0,0,0.8)' : '#fff', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', color: isThemed ? '#fff' : '#000' }}
                itemStyle={{ color: isThemed ? '#fff' : '#000' }}
                formatter={(value: number) => `₹${value.toFixed(2)}`} 
              />
              <Legend verticalAlign="bottom" height={36} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className={`${containerClass} h-[400px]`}>
          <h3 className={`text-lg font-black tracking-tight mb-4 ${isThemed ? 'text-white' : 'text-gray-900'}`}>7-Day Spending</h3>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={timelineData}>
              <XAxis dataKey="date" stroke={isThemed ? '#9ca3af' : '#6b7280'} fontSize={10} axisLine={false} tickLine={false} />
              <YAxis stroke={isThemed ? '#9ca3af' : '#6b7280'} fontSize={10} axisLine={false} tickLine={false} />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                contentStyle={{ backgroundColor: isThemed ? 'rgba(0,0,0,0.8)' : '#fff', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', color: isThemed ? '#fff' : '#000' }}
                formatter={(value: number) => `₹${value.toFixed(2)}`} 
              />
              <Bar dataKey="amount" fill={currentColors[0]} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
