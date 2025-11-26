import React, { useState } from 'react';
import { AppData, Exercise, User, UserRole, WorkoutLog, WorkoutPlan } from '../types';
import TrainerDashboard from './TrainerDashboard';
import StudentDashboard from './StudentDashboard';
import { LogOut, Dumbbell, Users } from 'lucide-react';

interface DashboardProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ data, setData, onLogout }) => {
  const { currentUser } = data;

  if (!currentUser) return null;

  return (
    <div className="min-h-screen flex flex-col bg-gym-dark">
      {/* Header */}
      <header className="bg-gym-card border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gym-accent p-2 rounded-lg">
                <Dumbbell className="text-white h-5 w-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white hidden sm:block">GymSync<span className="text-gym-accent">AI</span></span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-white">{currentUser.name}</p>
              <p className="text-xs text-slate-400 capitalize">{currentUser.role.toLowerCase()}</p>
            </div>
            <button 
              onClick={onLogout}
              className="p-2 hover:bg-slate-700 rounded-full text-slate-400 hover:text-white transition-colors"
              title="Sign Out"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6">
        {currentUser.role === UserRole.TRAINER && (
          <TrainerDashboard data={data} setData={setData} />
        )}
        {currentUser.role === UserRole.STUDENT && (
          <StudentDashboard data={data} setData={setData} />
        )}
        {currentUser.role === UserRole.OWNER && (
           <div className="text-center py-20 text-slate-500">
             <Users size={64} className="mx-auto mb-4 opacity-50"/>
             <h2 className="text-2xl font-bold text-white">Owner Dashboard</h2>
             <p>Use the mock data setup in constants to assign trainers to users.</p>
           </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
