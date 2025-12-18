
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Category, Expense } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const EXPENSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    amount: { type: Type.NUMBER, description: "The numerical value of the expense." },
    currency: { type: Type.STRING, description: "The currency code, e.g., INR." },
    category: { type: Type.STRING, description: "Categorize into: Food & Dining, Transportation, Housing, Utilities, Entertainment, Healthcare, Shopping, Travel, Education, Personal Care, Subscriptions, Income, or Other." },
    merchant: { type: Type.STRING, description: "The name of the vendor or source." },
    date: { type: Type.STRING, description: "Date in YYYY-MM-DD format." },
    note: { type: Type.STRING, description: "Any additional details." },
    isIncome: { type: Type.BOOLEAN, description: "True if this is income, false if expense." }
  },
  required: ["amount", "currency", "category", "merchant", "date"]
};

export const parseExpensePrompt = async (text: string): Promise<Partial<Expense> | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Parse the following financial transaction description into a structured JSON object. Today's date is ${new Date().toISOString().split('T')[0]}. Default currency is INR. Text: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: EXPENSE_SCHEMA
      }
    });

    const data = JSON.parse(response.text);
    return {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      type: data.isIncome ? 'income' : 'expense'
    };
  } catch (error) {
    console.error("Gemini Parsing Error:", error);
    return null;
  }
};

export const parseReceiptImage = async (base64Image: string): Promise<Partial<Expense> | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
          { text: "Extract transaction details from this receipt into JSON format. Today's date is " + new Date().toISOString().split('T')[0] + ". Default currency to INR if not specified." }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: EXPENSE_SCHEMA
      }
    });

    const data = JSON.parse(response.text);
    return {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      type: data.isIncome ? 'income' : 'expense'
    };
  } catch (error) {
    console.error("Gemini Receipt Parsing Error:", error);
    return null;
  }
};

export const getFinancialAdvice = async (expenses: Expense[], budgets: any[], query: string): Promise<string> => {
  try {
    const context = `
      User Expenses: ${JSON.stringify(expenses.slice(-20))}
      User Budgets: ${JSON.stringify(budgets)}
      Total Spend this Month: ${expenses.reduce((acc, curr) => acc + (curr.type === 'expense' ? curr.amount : 0), 0)}
      Currency: INR (Indian Rupee)
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a professional financial assistant. Based on the user's data and query, provide helpful, concise advice. Context: ${context}. User Query: ${query}`,
      config: {
        systemInstruction: "Be conversational, friendly, and data-driven. Use Markdown for formatting. Use INR (₹) for all currency mentions. If the user mentions spending, help them log it or analyze trends."
      }
    });

    return response.text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("Gemini Advice Error:", error);
    return "Something went wrong while fetching financial advice.";
  }
};
