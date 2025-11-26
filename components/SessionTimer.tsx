import React, { useState, useEffect, useRef } from 'react';
import { Exercise, ExerciseType } from '../types';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';

interface SessionTimerProps {
  exercise: Exercise;
  currentSet: number;
  totalSets: number;
  onCompleteSet: () => void; // Called when timer finishes (Rest done)
  onNextExercise: () => void; // Called to skip everything
}

const SessionTimer: React.FC<SessionTimerProps> = ({ 
  exercise, 
  currentSet, 
  totalSets, 
  onCompleteSet, 
  onNextExercise 
}) => {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'WORK' | 'REST' | 'PREP'>('PREP');
  const timerRef = useRef<number | null>(null);

  // Initialize timer based on exercise type
  useEffect(() => {
    resetTimer();
    // Auto-start logic for HIIT/Flow based exercises could go here
    if (exercise.type === ExerciseType.HIIT || exercise.type === ExerciseType.EMOM) {
       setIsActive(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise, currentSet]); // Reset when exercise OR set changes

  const resetTimer = () => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);

    if (exercise.type === ExerciseType.HIIT) {
      // Work then Rest
      setTimeLeft(exercise.workTime || 30);
      setMode('WORK');
    } else if (exercise.type === ExerciseType.EMOM) {
      setTimeLeft(60);
      setMode('WORK');
    } else if (exercise.type === ExerciseType.AMRAP) {
      setTimeLeft(exercise.workTime || 600); 
      setMode('WORK');
    } else {
      // STRENGTH / CARDIO
      // Default to REST timer (user does work, then starts timer)
      setTimeLeft(exercise.restTime || 60);
      setMode('REST');
    }
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      handleTimerComplete();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, timeLeft]);

  const handleTimerComplete = () => {
    // Logic for internal loop (Work -> Rest) vs External Loop (Set -> Set)
    
    if (exercise.type === ExerciseType.HIIT) {
      if (mode === 'WORK') {
        // Switch to Rest
        setMode('REST');
        setTimeLeft(exercise.restTime || 15);
      } else {
        // Rest Finished -> Complete Set
        setIsActive(false);
        onCompleteSet();
      }
    } else if (exercise.type === ExerciseType.EMOM) {
       // Minute done -> Next set
       setIsActive(false);
       onCompleteSet();
    } else {
       // Strength/Cardio Rest Finished
       setIsActive(false);
       onCompleteSet();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
      if (mode === 'WORK') return 'text-gym-success';
      if (mode === 'REST') return 'text-gym-accent';
      return 'text-slate-400';
  };

  return (
    <div className="bg-gym-card rounded-xl p-6 mb-6 shadow-lg border border-slate-700/50 flex flex-col items-center relative overflow-hidden">
      {/* Set Counter Badge */}
      <div className="absolute top-4 right-4 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
          <span className="text-xs font-bold text-slate-300">
              SET {currentSet} <span className="text-slate-500">/ {totalSets}</span>
          </span>
      </div>

      <div className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-2">
        {exercise.type} &mdash; {mode}
      </div>
      
      <div className={`text-6xl font-black font-mono mb-6 tabular-nums ${getTimerColor()}`}>
        {formatTime(timeLeft)}
      </div>

      <div className="flex gap-4">
        <button 
          onClick={toggleTimer}
          className={`h-14 w-14 rounded-full flex items-center justify-center text-white shadow-lg transition-transform active:scale-95 ${
            isActive ? 'bg-gym-warning' : 'bg-gym-success'
          }`}
        >
          {isActive ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
        </button>

        <button 
          onClick={resetTimer}
          className="h-14 w-14 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 hover:bg-slate-600 transition-colors"
          title="Reset Timer"
        >
          <RotateCcw size={24} />
        </button>

        <button 
          onClick={onCompleteSet}
          className="h-14 w-14 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 hover:bg-slate-600 transition-colors"
          title="Skip / Finish Set"
        >
          <SkipForward size={24} />
        </button>
      </div>

      <div className="mt-4 text-xs text-slate-500">
        {mode === 'REST' ? 'Recovery Time / Switch Station' : 'Work Time'}
      </div>
    </div>
  );
};

export default SessionTimer;