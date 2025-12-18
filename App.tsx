
import React, { useState, useEffect, useCallback } from 'react';
import { Wallet, PieChart as PieChartIcon, MessageSquare, List, Settings, Plus, TrendingDown, Shield, Zap, User, Search } from 'lucide-react';
import { Expense, Category, Budget, Theme } from './types';
import { Dashboard } from './components/Dashboard';
import { ChatInterface } from './components/ChatInterface';
import { ExpenseList } from './components/ExpenseList';

const INITIAL_EXPENSES: Expense[] = [
  { id: '1', amount: 450.50, currency: 'INR', category: 'Food & Dining', date: new Date().toISOString().split('T')[0], merchant: 'Zomato', type: 'expense' },
  { id: '2', amount: 50000, currency: 'INR', category: 'Income', date: new Date().toISOString().split('T')[0], merchant: 'Salary Credit', type: 'income' },
];

const THEME_CONFIG: Record<Theme, { primary: string; secondary: string; accent: string; bg: string; text: string; sidebar: string; logo: string; bgImage: string; overlay: string }> = {
  default: {
    primary: 'bg-blue-600',
    secondary: 'bg-blue-50 text-blue-600',
    accent: 'text-blue-600',
    bg: 'bg-[#F8FAFC]',
    text: 'text-gray-900',
    sidebar: 'bg-white',
    logo: 'bg-blue-600',
    bgImage: '',
    overlay: 'bg-white/0'
  },
  avengers: {
    primary: 'bg-red-700',
    secondary: 'bg-red-900/40 text-red-100',
    accent: 'text-red-500',
    bg: 'bg-black',
    text: 'text-white',
    sidebar: 'bg-black/80 backdrop-blur-xl',
    logo: 'bg-red-700',
    bgImage: 'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&q=100&w=3840',
    overlay: 'bg-gradient-to-br from-black/80 via-black/40 to-red-900/20'
  },
  superman: {
    primary: 'bg-blue-700',
    secondary: 'bg-blue-900/40 text-blue-100',
    accent: 'text-yellow-500',
    bg: 'bg-blue-950',
    text: 'text-white',
    sidebar: 'bg-blue-950/80 backdrop-blur-xl',
    logo: 'bg-red-600',
    bgImage: 'https://images.unsplash.com/photo-1531259683007-016a7b628fc3?auto=format&fit=crop&q=100&w=3840',
    overlay: 'bg-gradient-to-t from-blue-950/90 via-blue-900/30 to-transparent'
  },
  xmen: {
    primary: 'bg-slate-900',
    secondary: 'bg-yellow-500/20 text-yellow-500',
    accent: 'text-yellow-500',
    bg: 'bg-slate-950',
    text: 'text-white',
    sidebar: 'bg-slate-900/80 backdrop-blur-xl',
    logo: 'bg-yellow-500',
    bgImage: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&q=100&w=3840',
    overlay: 'bg-gradient-to-b from-slate-950/90 via-slate-900/40 to-yellow-900/10'
  }
};

const App: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('finai_expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });
  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('finai_budgets');
    return saved ? JSON.parse(saved) : [];
  });
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('finai_theme') as Theme) || 'default';
  });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'history' | 'settings'>('dashboard');

  useEffect(() => {
    localStorage.setItem('finai_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('finai_theme', theme);
  }, [theme]);

  const addExpense = useCallback((data: Partial<Expense>) => {
    const newExpense: Expense = {
      id: Math.random().toString(36).substr(2, 9),
      amount: data.amount || 0,
      currency: data.currency || 'INR',
      category: (data.category as Category) || 'Other',
      date: data.date || new Date().toISOString().split('T')[0],
      merchant: data.merchant || 'Unknown Merchant',
      note: data.note || '',
      type: data.type || 'expense'
    };
    setExpenses(prev => [...prev, newExpense]);
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  }, []);

  const currentTheme = THEME_CONFIG[theme];

  return (
    <div 
      className={`min-h-screen ${currentTheme.bg} flex flex-col lg:flex-row transition-all duration-700 relative overflow-hidden`}
      style={currentTheme.bgImage ? { 
        backgroundImage: `url(${currentTheme.bgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      } : {}}
    >
      {/* Dynamic Theme Overlay */}
      <div className={`absolute inset-0 ${currentTheme.overlay} pointer-events-none transition-all duration-700`} />

      {/* Sidebar - Navigation */}
      <nav className={`w-full lg:w-64 ${currentTheme.sidebar} border-r border-white/10 flex flex-col h-auto lg:h-screen sticky top-0 z-50 transition-all duration-500`}>
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${currentTheme.logo} rounded-xl flex items-center justify-center shadow-lg transition-all ring-2 ring-white/20`}>
              {theme === 'avengers' ? <Shield className="w-6 h-6 text-white" /> : 
               theme === 'superman' ? <Zap className="w-6 h-6 text-yellow-400" /> : 
               theme === 'xmen' ? <User className="w-6 h-6 text-slate-900" /> :
               <Wallet className="w-6 h-6 text-white" />}
            </div>
            <h1 className={`text-xl font-bold ${theme === 'default' ? 'text-gray-900' : 'text-white'} tracking-tight`}>
              {theme === 'avengers' ? 'AvengePay' : theme === 'superman' ? 'SuperPay' : theme === 'xmen' ? 'X-Pay' : 'FinAI'}
            </h1>
          </div>
        </div>

        <div className="flex-1 px-4 py-2 space-y-1">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: PieChartIcon },
            { id: 'chat', label: 'Assistant', icon: MessageSquare },
            { id: 'history', label: 'Transactions', icon: List },
            { id: 'settings', label: 'Themes', icon: Settings },
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === tab.id ? `${currentTheme.secondary} font-semibold shadow-sm` : 'text-gray-400 hover:bg-white/5'}`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-white/10">
          <div className={`p-4 ${currentTheme.primary} rounded-2xl text-white shadow-xl opacity-90 transition-all border border-white/20`}>
            <div className="flex items-center gap-2 mb-1">
              <Search className="w-3 h-3 opacity-70" />
              <p className="text-[10px] font-medium opacity-80 uppercase tracking-widest">
                {theme === 'avengers' ? '4K S.H.I.E.L.D. Link' : 'Secure Vault'}
              </p>
            </div>
            <p className="text-sm font-semibold leading-tight">Data integrity protected.</p>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-8 overflow-y-auto relative z-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className={`text-3xl font-black ${theme === 'default' ? 'text-gray-900' : 'text-white'} tracking-tight capitalize`}>
              {activeTab === 'settings' ? 'Global Themes' : activeTab}
            </h2>
            <p className={`text-sm ${theme === 'default' ? 'text-gray-500' : 'text-gray-300 font-medium'}`}>
              {theme === 'avengers' ? 'Extracting real-time battlefield financials...' : 
               theme === 'superman' ? 'Scanning Metropolis for spending patterns...' : 
               theme === 'xmen' ? 'Cerebro identifying wasteful spending...' :
               'Welcome back! Here\'s your financial overview.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setActiveTab('chat')}
              className={`flex items-center gap-2 ${currentTheme.primary} text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-2xl transition-all hover:scale-105 active:scale-95 border border-white/20`}
            >
              <Plus className="w-4 h-4" />
              Log Expense
            </button>
          </div>
        </header>

        <div className="max-w-6xl mx-auto space-y-8">
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {(['default', 'avengers', 'superman', 'xmen'] as Theme[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`relative p-6 rounded-3xl border-2 transition-all group overflow-hidden ${
                    theme === t ? 'border-blue-500 bg-white/10 backdrop-blur-md' : 'border-white/10 bg-black/40 hover:bg-black/60 hover:border-white/20'
                  }`}
                >
                  <div 
                    className="absolute inset-0 opacity-20 grayscale transition-all group-hover:grayscale-0 group-hover:scale-110"
                    style={THEME_CONFIG[t].bgImage ? { backgroundImage: `url(${THEME_CONFIG[t].bgImage})`, backgroundSize: 'cover' } : {}}
                  />
                  <div className="relative z-10">
                    <div className={`w-12 h-12 mb-4 rounded-xl flex items-center justify-center ${THEME_CONFIG[t].logo} shadow-lg transition-transform`}>
                      {t === 'avengers' ? <Shield className="w-6 h-6 text-white" /> : 
                       t === 'superman' ? <Zap className="w-6 h-6 text-yellow-400" /> : 
                       t === 'xmen' ? <User className="w-6 h-6 text-slate-900" /> :
                       <Wallet className="w-6 h-6 text-white" />}
                    </div>
                    <p className={`font-bold capitalize ${theme === 'default' && t === 'default' ? 'text-gray-900' : 'text-white'}`}>{t}</p>
                    <p className="text-xs text-gray-400 mt-1 font-medium">
                      {t === 'avengers' ? 'Iron Man & SHIELD 4K' : t === 'superman' ? 'Man of Steel Sky 4K' : t === 'xmen' ? 'Cerebro Satellite 4K' : 'Minimalist Clean'}
                    </p>
                  </div>
                  {theme === t && (
                    <div className="absolute top-4 right-4 w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse" />
                  )}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              <div className="xl:col-span-2 space-y-8">
                <Dashboard expenses={expenses} theme={theme} />
                <ExpenseList expenses={expenses.slice(0, 5)} onDelete={deleteExpense} theme={theme} />
              </div>
              <div className="space-y-8">
                <div className={`p-6 rounded-3xl shadow-xl border backdrop-blur-xl transition-all ${theme === 'default' ? 'bg-white border-gray-100' : 'bg-black/40 border-white/10 text-white'}`}>
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingDown className="w-5 h-5 text-red-500" />
                    <h3 className="font-bold tracking-tight">Financial Intelligence</h3>
                  </div>
                  <p className={`text-sm leading-relaxed mb-4 ${theme === 'default' ? 'text-gray-600' : 'text-gray-300'}`}>
                    <span className="opacity-50 font-mono text-[10px] block mb-1">ANALYSIS_LOG:</span>
                    Your spending on <strong>Food & Dining</strong> is 15% above the projected threshold. Adjusting behavior could yield ₹500 in savings.
                  </p>
                  <button onClick={() => setActiveTab('chat')} className={`text-xs font-black uppercase tracking-widest ${currentTheme.accent} hover:underline`}>Consult {theme === 'avengers' ? 'JARVIS' : theme === 'xmen' ? 'Cerebro' : 'FinAI'} →</button>
                </div>
                <ChatInterface onAddExpense={addExpense} expenses={expenses} budgets={budgets} theme={theme} />
              </div>
            </div>
          )}

          {activeTab === 'chat' && (
            <div className="max-w-3xl mx-auto">
              <ChatInterface onAddExpense={addExpense} expenses={expenses} budgets={budgets} theme={theme} />
            </div>
          )}

          {activeTab === 'history' && (
            <div className="max-w-5xl mx-auto">
              <ExpenseList expenses={expenses} onDelete={deleteExpense} theme={theme} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
