
import React from 'react';
import { Trash2, ShoppingCart, Utensils, Home, Car, Film, Heart, Plane, Book, Coffee, Star, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { Expense, Category, Theme } from '../types';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
  theme?: Theme;
}

const categoryIcons: Record<string, React.ReactNode> = {
  'Food & Dining': <Utensils className="w-5 h-5 text-orange-500" />,
  'Transportation': <Car className="w-5 h-5 text-blue-500" />,
  'Housing': <Home className="w-5 h-5 text-indigo-500" />,
  'Utilities': <Star className="w-5 h-5 text-yellow-500" />,
  'Entertainment': <Film className="w-5 h-5 text-purple-500" />,
  'Healthcare': <Heart className="w-5 h-5 text-red-500" />,
  'Shopping': <ShoppingCart className="w-5 h-5 text-pink-500" />,
  'Travel': <Plane className="w-5 h-5 text-teal-500" />,
  'Education': <Book className="w-5 h-5 text-emerald-500" />,
  'Personal Care': <Coffee className="w-5 h-5 text-rose-500" />,
  'Subscriptions': <Star className="w-5 h-5 text-cyan-500" />,
  'Income': <ArrowUpCircle className="w-5 h-5 text-green-500" />,
  'Other': <ArrowDownCircle className="w-5 h-5 text-gray-500" />,
};

export const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onDelete, theme = 'default' }) => {
  const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const isThemed = theme !== 'default';

  if (expenses.length === 0) {
    return (
      <div className={`text-center py-16 rounded-3xl border border-dashed backdrop-blur-md transition-colors ${
        isThemed ? 'bg-black/40 border-white/10 text-gray-400' : 'bg-white border-gray-300 text-gray-500 italic'
      }`}>
        <p className="text-lg font-medium">No transactions recorded yet.</p>
        <p className="text-sm opacity-60">Start a conversation with your assistant to log your spending.</p>
      </div>
    );
  }

  const containerClass = `rounded-3xl shadow-2xl border transition-all duration-500 overflow-hidden backdrop-blur-xl ${
    isThemed ? 'bg-black/60 border-white/10' : 'bg-white border-gray-100'
  }`;

  return (
    <div className={containerClass}>
      <div className={`p-5 border-b flex justify-between items-center ${isThemed ? 'border-white/10' : 'border-gray-100'}`}>
        <h3 className={`text-lg font-black tracking-tight ${isThemed ? 'text-white' : 'text-gray-900'}`}>Transaction History</h3>
        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isThemed ? 'bg-white/10 text-white' : 'bg-gray-100 text-gray-500'}`}>
          {expenses.length} Records
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className={`${isThemed ? 'bg-white/5 text-gray-400' : 'bg-gray-50 text-gray-500'} text-xs uppercase font-bold tracking-wider`}>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Merchant</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isThemed ? 'divide-white/10' : 'divide-gray-100'}`}>
            {sortedExpenses.map((expense) => (
              <tr key={expense.id} className={`transition-all ${isThemed ? 'hover:bg-white/5' : 'hover:bg-gray-50'}`}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${isThemed ? 'bg-white/10' : 'bg-gray-50'}`}>
                      {categoryIcons[expense.category] || categoryIcons['Other']}
                    </div>
                    <span className={`text-sm font-semibold ${isThemed ? 'text-gray-200' : 'text-gray-700'}`}>{expense.category}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className={`text-sm font-bold ${isThemed ? 'text-white' : 'text-gray-900'}`}>{expense.merchant}</p>
                  {expense.note && <p className={`text-xs truncate max-w-[200px] mt-0.5 ${isThemed ? 'text-gray-500' : 'text-gray-400'}`}>{expense.note}</p>}
                </td>
                <td className={`px-6 py-4 text-sm font-medium ${isThemed ? 'text-gray-500' : 'text-gray-500'}`}>
                  {new Date(expense.date).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  <span className={`text-base font-black ${expense.type === 'income' ? 'text-green-500' : (isThemed ? 'text-red-500' : 'text-gray-900')}`}>
                    {expense.type === 'income' ? '+' : '-'}₹{expense.amount.toFixed(2)}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => onDelete(expense.id)}
                    className={`p-2.5 rounded-2xl transition-all ${
                      isThemed ? 'text-gray-500 hover:text-red-500 hover:bg-red-500/10' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
                    }`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
