import React, { useState, useEffect } from 'react';
import { AppData, UserRole } from './types';
import { INITIAL_DATA } from './constants';
import Dashboard from './components/Dashboard';
import { Dumbbell } from 'lucide-react';

const App: React.FC = () => {
  // Load state from local storage or fallback to initial constants
  const [data, setData] = useState<AppData>(() => {
    const saved = localStorage.getItem('gymsync_data');
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  // Persist data on change
  useEffect(() => {
    localStorage.setItem('gymsync_data', JSON.stringify(data));
  }, [data]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (user) {
      setData(prev => ({ ...prev, currentUser: user }));
      setError('');
    } else {
      setError('User not found. Try "mike@gym.com" (Trainer) or "alex@gym.com" (Student).');
    }
  };

  const handleLogout = () => {
    setData(prev => ({ ...prev, currentUser: null }));
    setEmail('');
  };

  // Login Screen
  if (!data.currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center">
        <div className="absolute inset-0 bg-black/80"></div>
        
        <div className="relative z-10 w-full max-w-md bg-gym-card/90 backdrop-blur-md p-8 rounded-2xl shadow-2xl border border-slate-700">
          <div className="flex justify-center mb-6">
            <div className="bg-gym-accent p-3 rounded-xl shadow-lg shadow-blue-500/20">
               <Dumbbell className="text-white h-8 w-8" />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-center text-white mb-2">GymSync AI</h1>
          <p className="text-slate-400 text-center mb-8">Next-Gen Performance Tracking</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Email Address</label>
              <input 
                type="email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full bg-gym-dark border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-gym-accent focus:outline-none placeholder-slate-600 transition-all"
              />
            </div>
            
            {error && <p className="text-gym-danger text-sm text-center">{error}</p>}

            <button 
              type="submit"
              className="w-full bg-gym-accent hover:bg-blue-600 text-white font-bold py-3 rounded-lg shadow-lg transition-transform active:scale-95"
            >
              Enter Gym
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-700 text-xs text-slate-500 text-center">
            <p className="mb-2 font-semibold">Demo Credentials:</p>
            <div className="flex justify-center gap-4">
              <span className="cursor-pointer hover:text-white" onClick={() => setEmail('owner@gym.com')}>owner@gym.com</span>
              <span className="cursor-pointer hover:text-white" onClick={() => setEmail('mike@gym.com')}>mike@gym.com</span>
              <span className="cursor-pointer hover:text-white" onClick={() => setEmail('alex@gym.com')}>alex@gym.com</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <Dashboard data={data} setData={setData} onLogout={handleLogout} />;
};

export default App;
