
export type Category = 
  | 'Food & Dining'
  | 'Transportation'
  | 'Housing'
  | 'Utilities'
  | 'Entertainment'
  | 'Healthcare'
  | 'Shopping'
  | 'Travel'
  | 'Education'
  | 'Personal Care'
  | 'Subscriptions'
  | 'Income'
  | 'Other';

export type Theme = 'default' | 'avengers' | 'superman' | 'xmen';

export interface Expense {
  id: string;
  amount: number;
  currency: string;
  category: Category;
  date: string;
  merchant: string;
  note?: string;
  type: 'expense' | 'income';
}

export interface Budget {
  category: Category;
  limit: number;
  period: 'monthly' | 'weekly';
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
