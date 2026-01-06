
import React, { useState } from 'react';
import { FinancialGoal } from '../types';

interface GoalFormProps {
  onNext: (goal: FinancialGoal) => void;
  initialData?: FinancialGoal;
}

const GoalForm: React.FC<GoalFormProps> = ({ onNext, initialData }) => {
  const [goal, setGoal] = useState<FinancialGoal>(initialData || {
    monthlyIncome: 0,
    savingsTarget: 0,
    primaryGoal: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (goal.monthlyIncome > 0) {
      onNext(goal);
    }
  };

  const inputClasses = "w-full pl-16 pr-4 py-3.5 rounded-xl border-2 border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-500 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none font-semibold focus-visible:ring-offset-2";

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 animate-fadeIn" aria-labelledby="goal-form-title">
      <div className="mb-8">
        <h2 id="goal-form-title" className="text-2xl font-bold text-slate-800 mb-2">Define Your Goals</h2>
        <p className="text-slate-600 font-medium">Let's start by understanding your monthly cash flow and what you want to achieve.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="monthly-income" className="block text-sm font-bold text-slate-700 mb-2">Monthly Income (GH₵)</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 font-bold z-10 border-r border-slate-300 pr-2" aria-hidden="true">GH₵</span>
            <input 
              id="monthly-income"
              type="number" 
              required
              aria-required="true"
              min="0"
              placeholder="e.g., 2000"
              className={inputClasses}
              value={goal.monthlyIncome || ''}
              onChange={e => setGoal({...goal, monthlyIncome: Number(e.target.value)})}
            />
          </div>
        </div>

        <div>
          <label htmlFor="savings-target" className="block text-sm font-bold text-slate-700 mb-2">Monthly Savings Target (GH₵)</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 font-bold z-10 border-r border-slate-300 pr-2" aria-hidden="true">GH₵</span>
            <input 
              id="savings-target"
              type="number" 
              required
              aria-required="true"
              min="0"
              placeholder="e.g., 500"
              className={inputClasses}
              value={goal.savingsTarget || ''}
              onChange={e => setGoal({...goal, savingsTarget: Number(e.target.value)})}
            />
          </div>
        </div>

        <div>
          <label htmlFor="primary-goal" className="block text-sm font-bold text-slate-700 mb-2">What is your primary financial focus?</label>
          <select 
            id="primary-goal"
            required
            aria-required="true"
            className="w-full px-4 py-3.5 rounded-xl border-2 border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none font-semibold appearance-none cursor-pointer focus-visible:ring-offset-2"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.5em' }}
            value={goal.primaryGoal}
            onChange={e => setGoal({...goal, primaryGoal: e.target.value})}
          >
            <option value="" disabled>Select a goal...</option>
            <option value="emergency">Building an Emergency Fund</option>
            <option value="debt">Paying off Student Loans</option>
            <option value="travel">Saving for Travel/Fun</option>
            <option value="investment">Investing for Future</option>
            <option value="survival">Just survival (Month-to-Month)</option>
          </select>
        </div>

        <button 
          type="submit" 
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-100 transition-all transform hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Continue to Expenses <i className="fas fa-arrow-right ml-2" aria-hidden="true"></i>
        </button>
      </form>
    </section>
  );
};

export default GoalForm;
