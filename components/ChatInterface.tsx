
import React, { useState, useRef, useEffect } from 'react';
import { Send, Camera, Sparkles, Loader2, Image as ImageIcon, Shield, Zap, User, Search } from 'lucide-react';
import { parseExpensePrompt, parseReceiptImage, getFinancialAdvice } from '../geminiService';
import { Expense, Message, Theme } from '../types';

interface ChatInterfaceProps {
  onAddExpense: (expense: Partial<Expense>) => void;
  expenses: Expense[];
  budgets: any[];
  theme?: Theme;
}

const THEME_DATA = {
  default: {
    name: 'FinAI',
    icon: <Sparkles className="w-5 h-5 text-blue-600" />,
    header: 'bg-blue-50',
    bubble: 'bg-blue-600',
    botBubble: 'bg-gray-100 text-gray-800',
    accent: 'text-blue-900'
  },
  avengers: {
    name: 'JARVIS',
    icon: <Shield className="w-5 h-5 text-red-500" />,
    header: 'bg-black/60',
    bubble: 'bg-red-700 shadow-red-900/40',
    botBubble: 'bg-gray-800/80 text-white backdrop-blur-xl border border-white/5',
    accent: 'text-white'
  },
  superman: {
    name: 'Kal-El Assistant',
    icon: <Zap className="w-5 h-5 text-yellow-400" />,
    header: 'bg-blue-900/60',
    bubble: 'bg-blue-800 shadow-blue-900/40',
    botBubble: 'bg-blue-950/80 text-white backdrop-blur-xl border border-white/5',
    accent: 'text-white'
  },
  xmen: {
    name: 'Cerebro Core',
    icon: <User className="w-5 h-5 text-yellow-500" />,
    header: 'bg-slate-900/60',
    bubble: 'bg-slate-950 shadow-black/40',
    botBubble: 'bg-white/10 text-white backdrop-blur-xl border border-white/10',
    accent: 'text-white'
  }
};

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ onAddExpense, expenses, budgets, theme = 'default' }) => {
  const currentTheme = THEME_DATA[theme];
  const isThemed = theme !== 'default';
  
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: '1', 
      role: 'assistant', 
      content: theme === 'avengers' ? "Stark Industries Financial Grid active. JARVIS online. Awaiting your expenditure logs, sir." :
               theme === 'superman' ? "Metropolis spending analysis complete. I am here to ensure your resources are used for the greater good." :
               theme === 'xmen' ? "Cerebro detecting mutation in your spending patterns. Ready to analyze your transaction flow." :
               "Hi! I'm your AI Expense Manager. Try telling me something like 'I spent ₹500 on dinner tonight' or upload a receipt!", 
      timestamp: Date.now() 
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || isProcessing) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: inputValue, timestamp: Date.now() };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsProcessing(true);

    try {
      const parsed = await parseExpensePrompt(inputValue);
      
      if (parsed && parsed.amount) {
        onAddExpense(parsed);
        const confirmation = theme === 'avengers' ? `✅ Asset tracked. Logged ${parsed.type}: ₹${parsed.amount} at ${parsed.merchant}. Iron Legion budget updated.` :
                           theme === 'superman' ? `✅ Resource noted. Logged ${parsed.type}: ₹${parsed.amount} at ${parsed.merchant}. Fortress records updated.` :
                           `✅ Recorded ${parsed.type}: ₹${parsed.amount} at ${parsed.merchant} (${parsed.category}).`;
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: confirmation,
          timestamp: Date.now()
        }]);
      } else {
        const advice = await getFinancialAdvice(expenses, budgets, inputValue);
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: advice,
          timestamp: Date.now()
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Sensors detecting interference. Please restate the financial data.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'user',
      content: "Scanning physical receipt via satellite link...",
      timestamp: Date.now()
    }]);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = (reader.result as string).split(',')[1];
      const parsed = await parseReceiptImage(base64);
      
      if (parsed && parsed.amount) {
        onAddExpense(parsed);
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `✅ Optical scan successful! Tracked ${parsed.type}: ₹${parsed.amount} at ${parsed.merchant}. Data encrypted.`,
          timestamp: Date.now()
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "Image resolution insufficient. Please capture the asset details again.",
          timestamp: Date.now()
        }]);
      }
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className={`flex flex-col h-[600px] border transition-all duration-500 overflow-hidden backdrop-blur-2xl shadow-2xl ${
      isThemed ? 'bg-black/60 border-white/10 rounded-3xl' : 'bg-white rounded-2xl border-gray-100'
    }`}>
      <div className={`p-5 border-b flex items-center justify-between ${currentTheme.header} ${isThemed ? 'border-white/10' : 'border-gray-100'}`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl bg-white/10`}>
            {currentTheme.icon}
          </div>
          <div className="flex flex-col">
            <h3 className={`font-black tracking-tighter text-base ${currentTheme.accent}`}>{currentTheme.name}</h3>
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Intelligence Core</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/5">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className={`text-[10px] font-black uppercase tracking-widest ${isThemed ? 'text-green-400' : 'text-green-600'}`}>Link Active</span>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-5 scrollbar-thin scrollbar-thumb-white/10">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-5 py-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user' 
                ? `${currentTheme.bubble} text-white rounded-tr-none shadow-xl border border-white/10 font-semibold` 
                : `${currentTheme.botBubble} rounded-tl-none shadow-sm`
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {isProcessing && (
          <div className="flex justify-start">
            <div className={`${currentTheme.botBubble} px-5 py-3 rounded-2xl rounded-tl-none flex items-center gap-3 text-sm opacity-80 animate-pulse`}>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="font-mono tracking-tighter uppercase text-[10px]">Processing Link...</span>
            </div>
          </div>
        )}
      </div>

      <div className={`p-5 border-t ${isThemed ? 'border-white/10 bg-white/5' : 'border-gray-100 bg-gray-50'}`}>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-3 text-gray-400 hover:text-white hover:bg-white/10 rounded-2xl transition-all border border-transparent hover:border-white/10"
            title="Upload receipt"
          >
            <Camera className="w-6 h-6" />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleFileUpload}
          />
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={theme === 'avengers' ? "Access JARVIS terminal..." : "Speak to your assistant..."}
            className={`flex-1 border border-white/10 rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-opacity-50 outline-none transition-all shadow-inner ${
              isThemed ? 'bg-black/40 text-white placeholder-gray-500 focus:ring-white/20' : 'bg-white text-gray-900 focus:ring-blue-500'
            }`}
          />
          <button 
            onClick={handleSend}
            disabled={!inputValue.trim() || isProcessing}
            className={`p-3 rounded-2xl transition-all border border-white/20 shadow-xl ${
              inputValue.trim() && !isProcessing 
                ? `${currentTheme.bubble} text-white hover:scale-105 active:scale-95` 
                : 'bg-white/5 text-gray-600 cursor-not-allowed border-white/5'
            }`}
          >
            <Send className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
