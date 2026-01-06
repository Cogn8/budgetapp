
import React, { useState } from 'react';
import { Expense, CATEGORIES } from '../types';

interface ExpenseFormProps {
  expenses: Expense[];
  onNext: (expenses: Expense[]) => void;
  onBack: () => void;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({ expenses: initialExpenses, onNext, onBack }) => {
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [newExpense, setNewExpense] = useState<Partial<Expense>>({
    category: CATEGORIES[0],
    amount: 0,
    description: ''
  });

  const addExpense = () => {
    if (newExpense.amount && newExpense.category) {
      setExpenses([
        ...expenses,
        {
          id: Math.random().toString(36).substr(2, 9),
          category: newExpense.category as string,
          amount: newExpense.amount as number,
          description: newExpense.description || ''
        }
      ]);
      setNewExpense({ category: CATEGORIES[0], amount: 0, description: '' });
    }
  };

  const removeExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const innerInputClasses = "w-full px-4 py-2.5 rounded-lg border-2 border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none font-medium focus-visible:ring-offset-1";

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 animate-fadeIn" aria-labelledby="expense-form-title">
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h2 id="expense-form-title" className="text-2xl font-bold text-slate-800 mb-2">Current Monthly Expenses</h2>
          <p className="text-slate-600 font-medium">List what you typically spend money on each month.</p>
        </div>
        <div className="text-right" aria-live="polite">
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Total Tracked</p>
          <p className="text-2xl font-bold text-indigo-600">GH₵{totalExpenses.toFixed(2)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 p-6 bg-slate-100 rounded-2xl border border-slate-200">
        <div>
          <label htmlFor="exp-category" className="block text-xs font-bold text-slate-700 uppercase mb-2">Category</label>
          <select 
            id="exp-category"
            className={innerInputClasses}
            value={newExpense.category}
            onChange={e => setNewExpense({...newExpense, category: e.target.value})}
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="exp-amount" className="block text-xs font-bold text-slate-700 uppercase mb-2">Amount (GH₵)</label>
          <input 
            id="exp-amount"
            type="number"
            className={innerInputClasses}
            placeholder="0.00"
            value={newExpense.amount || ''}
            onChange={e => setNewExpense({...newExpense, amount: Number(e.target.value)})}
          />
        </div>
        <div className="flex gap-2">
          <div className="flex-1">
            <label htmlFor="exp-label" className="block text-xs font-bold text-slate-700 uppercase mb-2">Label (Optional)</label>
            <input 
              id="exp-label"
              type="text"
              className={innerInputClasses}
              placeholder="e.g., Hostel Fee"
              value={newExpense.description}
              onChange={e => setNewExpense({...newExpense, description: e.target.value})}
            />
          </div>
          <button 
            onClick={addExpense}
            aria-label="Add expense item"
            className="mt-6 bg-indigo-600 text-white w-12 h-11 rounded-lg flex items-center justify-center hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <i className="fas fa-plus" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      <div className="space-y-3 mb-10 min-h-[200px]" role="list" aria-label="Expenses list">
        {expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-500 border-2 border-dashed border-slate-200 rounded-xl" role="status">
            <i className="fas fa-receipt text-4xl mb-3 opacity-20" aria-hidden="true"></i>
            <p className="font-medium">No expenses added yet.</p>
          </div>
        ) : (
          expenses.map(expense => (
            <div key={expense.id} role="listitem" className="flex items-center justify-between p-4 bg-white border-2 border-slate-100 rounded-xl hover:border-indigo-100 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold" aria-hidden="true">
                  {expense.category[0]}
                </div>
                <div>
                  <p className="font-bold text-slate-800">{expense.description || expense.category}</p>
                  <p className="text-xs font-semibold text-slate-500">{expense.category}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <p className="font-bold text-slate-800">GH₵{expense.amount.toFixed(2)}</p>
                <button 
                  onClick={() => removeExpense(expense.id)}
                  aria-label={`Remove ${expense.description || expense.category} expense`}
                  className="text-slate-400 hover:text-red-500 p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 rounded-lg"
                >
                  <i className="fas fa-trash-alt" aria-hidden="true"></i>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex gap-4">
        <button 
          onClick={onBack}
          className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-4 rounded-xl transition-all border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
        >
          Back
        </button>
        <button 
          onClick={() => onNext(expenses)}
          disabled={expenses.length === 0}
          className={`flex-[2] text-white font-bold py-4 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 ${expenses.length > 0 ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100 focus:ring-indigo-500' : 'bg-slate-300 cursor-not-allowed shadow-none'}`}
        >
          Next: AI Insight <i className="fas fa-magic ml-2" aria-hidden="true"></i>
        </button>
      </div>
    </section>
  );
};

export default ExpenseForm;
