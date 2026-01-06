
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FinancialGoal, Expense, BudgetReport } from '../types';
import { generateBudgetReport } from '../services/geminiService';
import { sendBudgetNotification, scheduleReminder } from '../services/notificationService';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, 
  AreaChart, Area, XAxis, YAxis, CartesianGrid 
} from 'recharts';

interface ReportDashboardProps {
  goal: FinancialGoal;
  expenses: Expense[];
  aiAnswer: string;
  onReset: () => void;
}

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];

const ReportDashboard: React.FC<ReportDashboardProps> = ({ goal, expenses, aiAnswer, onReset }) => {
  const [report, setReport] = useState<BudgetReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reminderSet, setReminderSet] = useState(false);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await generateBudgetReport(goal, expenses, aiAnswer);
      setReport(r);
      sendBudgetNotification(
        "Budget Ready! 🚀", 
        `Your personalized Ghanaian student budget plan is now available. You can save GH₵${(goal.monthlyIncome - r.budgets.reduce((s, b) => s + b.allocatedAmount, 0)).toFixed(0)} this month!`
      );
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while generating your report.");
    } finally {
      setLoading(false);
    }
  }, [goal, expenses, aiAnswer]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const totalAllocated = useMemo(() => {
    return report?.budgets.reduce((s, b) => s + b.allocatedAmount, 0) || 0;
  }, [report]);

  const monthlySurplus = goal.monthlyIncome - totalAllocated;
  
  const projectionData = useMemo(() => {
    const data = [];
    const months = ['Now', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6'];
    for (let i = 0; i < 6; i++) {
      data.push({
        name: months[i],
        savings: monthlySurplus * (i + 1),
      });
    }
    return data;
  }, [monthlySurplus]);

  const handleSetReminder = () => {
    setReminderSet(true);
    scheduleReminder(1, "Finance Check-in! 📅", "How is your GH₵ budget tracking today? Don't forget to stick to your food & transport limits!");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center animate-fadeIn" role="status" aria-label="Generating budget report">
        <div className="relative w-24 h-24 mb-8">
          <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center text-indigo-600">
            <i className="fas fa-magic text-2xl" aria-hidden="true"></i>
          </div>
        </div>
        <h3 className="text-2xl font-bold text-slate-800 mb-2">Architecting Your Future</h3>
        <p className="text-slate-600 font-medium max-w-sm mx-auto">Our AI is crunching the numbers to build your custom Ghanaian student budget plan...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-3xl shadow-xl border-2 border-red-50 p-12 text-center animate-fadeIn max-w-2xl mx-auto" role="alert">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner" aria-hidden="true">
          <i className="fas fa-exclamation-triangle text-3xl"></i>
        </div>
        <h3 className="text-2xl font-bold text-slate-800 mb-4">Report Generation Failed</h3>
        <p className="text-slate-600 mb-10 leading-relaxed italic font-medium">"{error}"</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={fetchReport} 
            className="px-10 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <i className="fas fa-sync" aria-hidden="true"></i> Try Again
          </button>
          <button 
            onClick={onReset} 
            className="px-10 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all border border-slate-200 focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
          >
            Start Over
          </button>
        </div>
      </div>
    );
  }

  if (!report) return null;

  const chartData = report.budgets.map(b => ({
    name: b.category,
    value: b.allocatedAmount
  }));

  return (
    <div className="space-y-10 animate-fadeIn pb-12">
      {/* Notification Banner */}
      {!reminderSet && (
        <section className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 flex items-center justify-between animate-slideUp" aria-label="Notification offer">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center" aria-hidden="true">
              <i className="fas fa-bell"></i>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm">Enable Budget Alerts?</h4>
              <p className="text-xs text-slate-700 font-medium">Get reminders to stay on track with your saving goals.</p>
            </div>
          </div>
          <button 
            onClick={handleSetReminder}
            className="bg-amber-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-amber-700 transition-colors shadow-md shadow-amber-100 focus:ring-2 focus:ring-amber-500 focus:ring-offset-1"
          >
            Notify Me
          </button>
        </section>
      )}

      {/* Summary Header */}
      <section className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-100 relative overflow-hidden" aria-labelledby="report-header">
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-1/4 -translate-y-1/4" aria-hidden="true">
          <i className="fas fa-coins text-[150px]"></i>
        </div>
        <div className="relative z-10">
          <h2 id="report-header" className="text-3xl font-bold mb-4">Your Smart Financial Plan</h2>
          <p className="text-indigo-50 text-lg leading-relaxed max-w-3xl font-medium">
            {report.summary}
          </p>
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
              <p className="text-indigo-200 text-xs uppercase font-black mb-1 tracking-widest">Income</p>
              <p className="text-2xl font-bold">GH₵{goal.monthlyIncome}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
              <p className="text-indigo-200 text-xs uppercase font-black mb-1 tracking-widest">Budgeted</p>
              <p className="text-2xl font-bold">GH₵{totalAllocated.toFixed(0)}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
              <p className="text-indigo-200 text-xs uppercase font-black mb-1 tracking-widest">Goal</p>
              <p className="text-2xl font-bold">GH₵{goal.savingsTarget}</p>
            </div>
            <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 border-2 border-white/30">
              <p className="text-white text-xs uppercase font-black mb-1 tracking-widest">Leftover</p>
              <p className="text-2xl font-black">GH₵{monthlySurplus.toFixed(0)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Financial Trends & Projections */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8" aria-labelledby="trends-title">
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 border-2 border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 id="trends-title" className="text-xl font-bold text-slate-800 flex items-center gap-3">
              <i className="fas fa-chart-line text-emerald-600" aria-hidden="true"></i>
              6-Month Savings Trend
            </h3>
            <div className="text-xs font-bold text-slate-500 bg-slate-50 px-3 py-1 rounded-full uppercase">
              Projected Growth
            </div>
          </div>
          <div className="h-[300px] w-full" role="img" aria-label={`Chart showing cumulative savings growing from GH₵${monthlySurplus} to GH₵${monthlySurplus * 6} over 6 months.`}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={projectionData}>
                <defs>
                  <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#64748b', fontSize: 12}}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#64748b', fontSize: 12}}
                  tickFormatter={(val) => `GH₵${val}`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', padding: '12px' }}
                  itemStyle={{ fontWeight: 'bold', color: '#059669' }}
                  formatter={(value) => [`GH₵${value}`, 'Cumulative Savings']}
                />
                <Area 
                  type="monotone" 
                  dataKey="savings" 
                  stroke="#059669" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorSavings)" 
                  animationDuration={2000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-8 text-white flex flex-col justify-between shadow-xl shadow-emerald-100">
           <div>
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-sm" aria-hidden="true">
                <i className="fas fa-trophy text-xl"></i>
              </div>
              <h3 className="text-xl font-bold mb-2">Yearly Milestone</h3>
              <p className="text-emerald-50 text-sm leading-relaxed mb-8 font-medium">
                By following this AI budget, your projected savings in one year will be:
              </p>
           </div>
           <div>
              <div className="text-4xl font-black mb-2 tracking-tight">
                GH₵{(monthlySurplus * 12).toLocaleString()}
              </div>
              <div className="flex items-center gap-2 text-emerald-50 font-bold text-sm">
                <i className="fas fa-arrow-trend-up" aria-hidden="true"></i>
                Annual Wealth Goal
              </div>
           </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8" aria-labelledby="breakdown-title">
        {/* Budget Allocation Chart */}
        <div className="bg-white rounded-3xl p-8 border-2 border-slate-100 shadow-sm">
          <h3 id="breakdown-title" className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
            <i className="fas fa-chart-pie text-indigo-600" aria-hidden="true"></i>
            Allocation Breakdown
          </h3>
          <div className="h-[350px] w-full" role="img" aria-label="Donut chart showing expense distribution across categories.">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={8}
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={1500}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  formatter={(value) => `GH₵${value}`} 
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Details */}
        <div className="bg-white rounded-3xl p-8 border-2 border-slate-100 shadow-sm overflow-hidden flex flex-col" aria-label="Detailed category breakdown">
          <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
            <i className="fas fa-list-check text-indigo-600" aria-hidden="true"></i>
            Detailed Split
          </h3>
          <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar flex-1 max-h-[350px]" role="list">
            {report.budgets.map((b, idx) => (
              <div key={b.category} role="listitem" className="group p-5 rounded-2xl border-2 border-slate-50 hover:border-indigo-100 hover:bg-indigo-50 transition-all">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-slate-800">{b.category}</span>
                  <span className="text-indigo-600 font-black text-lg">GH₵{b.allocatedAmount}</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full mb-3" aria-hidden="true">
                  <div 
                    className="h-full rounded-full transition-all duration-1000" 
                    style={{ width: `${b.percentage}%`, backgroundColor: COLORS[idx % COLORS.length] }}
                  ></div>
                </div>
                <p className="text-sm text-slate-700 font-medium leading-relaxed">
                  {b.reasoning}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Advice Cards */}
      <section aria-labelledby="advice-title">
        <h3 id="advice-title" className="text-2xl font-bold text-slate-800 mb-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center" aria-hidden="true">
            <i className="fas fa-lightbulb"></i>
          </div>
          Actionable Savings Tips
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {report.advice.map((item, idx) => (
            <div key={idx} className="bg-white p-8 rounded-3xl border-2 border-slate-50 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 opacity-5 transform translate-x-1/2 -translate-y-1/2" aria-hidden="true">
                 <i className="fas fa-bolt text-7xl"></i>
              </div>
              <div className={`inline-flex mb-6 font-black text-[10px] uppercase px-3 py-1 rounded-full ${
                item.impact === 'High' ? 'bg-red-50 text-red-700 border border-red-100' : 
                item.impact === 'Medium' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 
                'bg-blue-50 text-blue-700 border border-blue-100'
              }`}>
                {item.impact} Impact
              </div>
              <h4 className="font-bold text-slate-800 text-lg mb-4 leading-tight">{item.title}</h4>
              <p className="text-sm text-slate-700 font-medium leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Action Footer */}
      <div className="flex justify-center pt-10">
        <button 
          onClick={onReset}
          className="bg-slate-900 text-white font-black py-5 px-12 rounded-2xl hover:bg-black transition-all transform hover:scale-105 shadow-2xl flex items-center gap-3 focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
        >
          <i className="fas fa-plus" aria-hidden="true"></i> Create New Plan
        </button>
      </div>
    </div>
  );
};

export default ReportDashboard;
