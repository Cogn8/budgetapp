
import React, { useState, useEffect } from 'react';
import { Step } from '../types';
import { requestNotificationPermission } from '../services/notificationService';

interface LayoutProps {
  children: React.ReactNode;
  currentStep: Step;
}

const Layout: React.FC<LayoutProps> = ({ children, currentStep }) => {
  const [notifPermission, setNotifPermission] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const steps = [
    { id: Step.GOALS, label: 'Goals' },
    { id: Step.EXPENSES, label: 'Expenses' },
    { id: Step.INTERVIEW, label: 'Interview' },
    { id: Step.REPORT, label: 'Report' },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === currentStep);
  const showStepper = currentStep !== Step.LOGIN && currentStep !== Step.SIGNUP;

  const handleRequestNotif = async () => {
    const granted = await requestNotificationPermission();
    setNotifPermission(granted ? 'granted' : 'denied');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 py-3 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 text-white p-2 rounded-lg shadow-md" aria-hidden="true">
              <i className="fas fa-wallet"></i>
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">StudentSaver<span className="text-indigo-600">AI</span></h1>
          </div>
          
          <div className="flex items-center gap-6">
            {showStepper && (
              <nav aria-label="Application Progress" className="hidden md:flex gap-4">
                {steps.map((step, idx) => {
                  const isActive = idx === currentStepIndex;
                  const isCompleted = idx < currentStepIndex;
                  return (
                    <div 
                      key={step.id} 
                      className={`flex items-center gap-2 ${isActive || isCompleted ? 'text-indigo-600' : 'text-slate-500'}`}
                      aria-current={isActive ? 'step' : undefined}
                    >
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${isActive || isCompleted ? 'bg-indigo-100' : 'bg-slate-100'}`}>
                        {idx + 1}
                      </div>
                      <span className={`text-sm ${isActive ? 'font-bold' : 'font-medium'}`}>{step.label}</span>
                      {idx < steps.length - 1 && <div className="w-4 h-[1px] bg-slate-200 mx-1" aria-hidden="true"></div>}
                    </div>
                  );
                })}
              </nav>
            )}
            
            <button 
              onClick={handleRequestNotif}
              className={`p-2 rounded-full transition-all relative focus:ring-2 focus:ring-indigo-500 focus:outline-none ${notifPermission === 'granted' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'}`}
              aria-label={
                notifPermission === 'granted' 
                  ? "Notifications enabled" 
                  : notifPermission === 'denied' 
                    ? "Notifications blocked by browser" 
                    : "Enable budget notifications"
              }
            >
              <i className={`fas fa-bell ${notifPermission === 'granted' ? 'animate-none' : ''}`} aria-hidden="true"></i>
              {notifPermission === 'default' && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white" aria-hidden="true"></span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-8" id="main-content" tabIndex={-1}>
        {children}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-4xl mx-auto px-4 text-center text-slate-600 text-sm">
          Built with <span className="sr-only">love</span><i className="fas fa-heart text-red-500 mx-1" aria-hidden="true"></i> for students who want to master their finances.
        </div>
      </footer>
    </div>
  );
};

export default Layout;
