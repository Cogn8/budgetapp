
import { GoogleGenAI, Type } from "@google/genai";
import { Expense, FinancialGoal, BudgetReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateInterviewQuestion = async (
  goal: FinancialGoal,
  expenses: Expense[]
): Promise<string> => {
  const expenseSummary = expenses.map(e => `${e.category}: GH₵${e.amount} (${e.description})`).join(', ');
  
  const prompt = `
    As a student financial advisor AI in Ghana, I am helping a student set up a budget.
    Monthly Income: GH₵${goal.monthlyIncome}
    Savings Target: GH₵${goal.savingsTarget}
    Current Expenses: ${expenseSummary}
    
    Based on this information, generate ONE insightful follow-up question in the context of Ghanaian student life (e.g., transport costs like trotro, hostel fees, mobile data/bundles, or part-time work) to help me understand their lifestyle better.
    
    CRITICAL: Ensure the question is a full, complete sentence. Do not end abruptly. Make it friendly and specific to their data.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      temperature: 0.7,
      thinkingConfig: { thinkingBudget: 0 }
    }
  });

  return response.text?.trim() || "Could you tell me a bit more about your typical monthly spend on transportation (trotro) or data bundles?";
};

export const generateBudgetReport = async (
  goal: FinancialGoal,
  expenses: Expense[],
  aiAnswer: string
): Promise<BudgetReport> => {
  const expenseSummary = expenses.map(e => `${e.category}: GH₵${e.amount} (${e.description})`).join(', ');

  const prompt = `
      Create a detailed and COMPLETE budget report for a student in Ghana based on:
      Income: GH₵${goal.monthlyIncome}
      Savings Goal: GH₵${goal.savingsTarget}
      Existing Expenses: ${expenseSummary}
      Additional Context from Student: ${aiAnswer}
      
      The report must include a breakdown of categories (Housing, Food, etc.) with allocated amounts in GH₵ and percentage of total income. 
      Also provide 3-4 actionable tips to save money specifically relevant to the Ghanaian economy.

      CRITICAL REQUIREMENTS:
      1. Every string in the JSON output MUST be closed properly. Do not truncate text.
      2. The 'summary' should be a cohesive paragraph (minimum 3 sentences).
      3. The 'reasoning' and 'description' fields must be complete sentences.
      4. Return ONLY valid JSON. No markdown backticks.
    `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      thinkingConfig: { thinkingBudget: 0 }, // Ensure all tokens are used for output to prevent truncation
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          budgets: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                allocatedAmount: { type: Type.NUMBER },
                percentage: { type: Type.NUMBER },
                reasoning: { type: Type.STRING }
              },
              required: ["category", "allocatedAmount", "percentage", "reasoning"]
            }
          },
          advice: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                impact: { type: Type.STRING }
              },
              required: ["title", "description", "impact"]
            }
          },
          summary: { type: Type.STRING }
        },
        required: ["budgets", "advice", "summary"]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("The AI returned an empty response.");
  }

  try {
    // Attempt to clean the text in case the model ignored the "No markdown backticks" instruction
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText) as BudgetReport;
  } catch (e) {
    console.error("Failed to parse budget report JSON:", e, "Raw text:", text);
    throw new Error("The AI response was incomplete or malformed. This usually happens when the generated text is too long. Please try again with a simpler description.");
  }
};
