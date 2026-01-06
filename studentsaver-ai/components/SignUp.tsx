
import React, { useState } from 'react';

interface SignUpProps {
  onSignUp: (name: string) => void;
  onNavigateToLogin: () => void;
}

const SignUp: React.FC<SignUpProps> = ({ onSignUp, onNavigateToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && password === confirmPassword) {
      onSignUp(name);
    } else if (password !== confirmPassword) {
      alert("Passwords do not match!");
    }
  };

  const inputClasses = "w-full pl-11 pr-4 py-3 rounded-xl border-2 border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none";

  return (
    <div className="max-w-md mx-auto mt-12 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-indigo-600 p-8 text-white text-center">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <i className="fas fa-user-plus text-3xl"></i>
          </div>
          <h2 className="text-2xl font-bold">Join StudentSaver</h2>
          <p className="text-indigo-100 mt-2">Start your journey to financial freedom.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Full Name</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 z-10">
                <i className="fas fa-user"></i>
              </span>
              <input 
                type="text" 
                required
                placeholder="John Doe"
                className={inputClasses}
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">University Email</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 z-10">
                <i className="fas fa-envelope"></i>
              </span>
              <input 
                type="email" 
                required
                placeholder="name@university.edu"
                className={inputClasses}
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 z-10">
                <i className="fas fa-lock"></i>
              </span>
              <input 
                type="password" 
                required
                placeholder="••••••••"
                className={inputClasses}
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Confirm Password</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 z-10">
                <i className="fas fa-shield-alt"></i>
              </span>
              <input 
                type="password" 
                required
                placeholder="••••••••"
                className={inputClasses}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-2">
            <button 
              type="submit" 
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-100 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
            >
              Create Account <i className="fas fa-arrow-right"></i>
            </button>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-slate-500">
              Already have an account?{' '}
              <button 
                type="button"
                onClick={onNavigateToLogin}
                className="text-indigo-600 font-bold hover:underline"
              >
                Log In
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignUp;
