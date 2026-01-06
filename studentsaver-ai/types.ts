
export interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
}

export interface FinancialGoal {
  monthlyIncome: number;
  savingsTarget: number;
  primaryGoal: string;
}

export interface BudgetCategory {
  category: string;
  allocatedAmount: number;
  percentage: number;
  reasoning: string;
}

export interface FinancialAdvice {
  title: string;
  description: string;
  impact: 'High' | 'Medium' | 'Low';
}

export interface BudgetReport {
  budgets: BudgetCategory[];
  advice: FinancialAdvice[];
  summary: string;
}

export enum Step {
  LOGIN = 'LOGIN',
  SIGNUP = 'SIGNUP',
  GOALS = 'GOALS',
  EXPENSES = 'EXPENSES',
  INTERVIEW = 'INTERVIEW',
  REPORT = 'REPORT'
}

export const CATEGORIES = [
  'Housing & Utilities',
  'Food & Groceries',
  'Transportation',
  'Study Materials',
  'Entertainment',
  'Health & Subscriptions',
  'Other'
];
