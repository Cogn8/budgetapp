
import React, { useState } from 'react';
import { Step, FinancialGoal, Expense } from './types';
import Layout from './components/Layout';
import Login from './components/Login';
import SignUp from './components/SignUp';
import GoalForm from './components/GoalForm';
import ExpenseForm from './components/ExpenseForm';
import InterviewSession from './components/InterviewSession';
import ReportDashboard from './components/ReportDashboard';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<Step>(Step.LOGIN);
  const [user, setUser] = useState<string | null>(null);
  const [goal, setGoal] = useState<FinancialGoal | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [aiAnswer, setAiAnswer] = useState<string>('');

  const handleLogin = (name: string) => {
    setUser(name);
    setCurrentStep(Step.GOALS);
  };

  const handleSignUp = (name: string) => {
    setUser(name);
    // Automatically log them in and take them to goals
    setCurrentStep(Step.GOALS);
  };

  const handleGoalSubmit = (newGoal: FinancialGoal) => {
    setGoal(newGoal);
    setCurrentStep(Step.EXPENSES);
  };

  const handleExpensesSubmit = (newExpenses: Expense[]) => {
    setExpenses(newExpenses);
    setCurrentStep(Step.INTERVIEW);
  };

  const handleInterviewComplete = (answer: string) => {
    setAiAnswer(answer);
    setCurrentStep(Step.REPORT);
  };

  const resetApp = () => {
    setGoal(null);
    setExpenses([]);
    setAiAnswer('');
    setCurrentStep(Step.GOALS);
  };

  return (
    <Layout currentStep={currentStep}>
      {currentStep === Step.LOGIN && (
        <Login 
          onLogin={handleLogin} 
          onNavigateToSignUp={() => setCurrentStep(Step.SIGNUP)} 
        />
      )}

      {currentStep === Step.SIGNUP && (
        <SignUp 
          onSignUp={handleSignUp} 
          onNavigateToLogin={() => setCurrentStep(Step.LOGIN)} 
        />
      )}

      {currentStep === Step.GOALS && (
        <GoalForm onNext={handleGoalSubmit} initialData={goal || undefined} />
      )}
      
      {currentStep === Step.EXPENSES && (
        <ExpenseForm 
          expenses={expenses} 
          onNext={handleExpensesSubmit} 
          onBack={() => setCurrentStep(Step.GOALS)} 
        />
      )}

      {currentStep === Step.INTERVIEW && goal && (
        <InterviewSession 
          goal={goal}
          expenses={expenses}
          onComplete={handleInterviewComplete}
          onBack={() => setCurrentStep(Step.EXPENSES)}
        />
      )}

      {currentStep === Step.REPORT && goal && (
        <ReportDashboard 
          goal={goal}
          expenses={expenses}
          aiAnswer={aiAnswer}
          onReset={resetApp}
        />
      )}
    </Layout>
  );
};

export default App;
