
import { GoogleGenAI } from "@google/genai";
import { Transaction, Budget } from "../types";

const getAIClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialInsights = async (
  transactions: Transaction[],
  budgets: Budget[]
): Promise<string> => {
  const ai = getAIClient();
  const summary = transactions.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  const prompt = `Analyze: Spending: ${JSON.stringify(summary)}, Budgets: ${JSON.stringify(budgets)}. Give 3 short, emoji-rich financial tips (max 100 words total).`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt
    });
    return response.text || "Keep tracking to see insights!";
  } catch (error) {
    return "Insights temporarily unavailable.";
  }
};

export const getFinancialHealthScore = async (
  transactions: Transaction[],
  budgets: Budget[]
): Promise<{ score: number; reason: string }> => {
  const ai = getAIClient();
  const prompt = `Based on these transactions: ${JSON.stringify(transactions.slice(0, 20))} and these budgets: ${JSON.stringify(budgets)}, calculate a Financial Health Score from 0 to 100. Return ONLY a JSON object: {"score": number, "reason": "one short sentence"}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    const result = JSON.parse(response.text || '{"score": 70, "reason": "Good start!"}');
    return result;
  } catch (error) {
    return { score: 50, reason: "Add more data for an accurate score." };
  }
};

export const suggestCategory = async (note: string, categories: string[]): Promise<string> => {
  if (!note) return categories[0];
  const ai = getAIClient();
  const prompt = `Given the transaction note "${note}", which category from this list fits best: ${categories.join(', ')}? Return ONLY the category name.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt
    });
    const suggestion = response.text?.trim() || "";
    return categories.find(c => suggestion.toLowerCase().includes(c.toLowerCase())) || categories[0];
  } catch (error) {
    return categories[0];
  }
};
