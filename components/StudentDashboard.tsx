import React, { useState } from 'react';
import { AppData, WorkoutLog, WorkoutPlan, Exercise } from '../types';
import SessionTimer from './SessionTimer';
import { Calendar, Play, CheckCircle2, History, ChevronRight, RotateCw, List, Timer, LayoutList } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
}

const StudentDashboard: React.FC<Props> = ({ data, setData }) => {
  const [activeWorkout, setActiveWorkout] = useState<WorkoutPlan | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSetNumber, setCurrentSetNumber] = useState(1);
  const [sessionData, setSessionData] = useState<any[]>([]); // To store sets during session
  const [view, setView] = useState<'HOME' | 'SESSION'>('HOME');
  
  // New State for View Mode (Timer vs Table)
  const [sessionViewMode, setSessionViewMode] = useState<'GUIDED' | 'LIST'>('GUIDED');

  const myWorkouts = data.workouts
    .filter(w => w.studentId === data.currentUser?.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const today = new Date().toISOString().split('T')[0];
  const todaysWorkout = myWorkouts.find(w => w.date === today && !w.completed);

  const handleStartSession = (workout: WorkoutPlan) => {
    setActiveWorkout(workout);
    setCurrentExerciseIndex(0);
    setCurrentSetNumber(1);
    setSessionData([]);
    setView('SESSION');
    setSessionViewMode('GUIDED'); // Default to guided
  };

  const handleLogSet = (exerciseId: string, setNum: number, weight: number, reps: number, autoAdvance: boolean = false) => {
     setSessionData(prev => {
        // Remove existing entry if re-logging same set
        const filtered = prev.filter(e => !(e.exerciseId === exerciseId && e.setNumber === setNum));
        return [...filtered, {
            exerciseId,
            setNumber: setNum,
            weight,
            reps,
            completed: true
        }];
     });

     if (autoAdvance && sessionViewMode === 'GUIDED') {
         handleNextStep();
     }
  };

  // CIRCUIT LOGIC: Exercise 1 (Set 1) -> Exercise 2 (Set 1) -> ... -> Exercise 1 (Set 2)
  const handleNextStep = () => {
    if (!activeWorkout) return;

    let nextIndex = currentExerciseIndex + 1;
    let nextSet = currentSetNumber;
    let foundNext = false;
    let attempts = 0;
    const maxAttempts = activeWorkout.exercises.length * 10; // Safety break

    // Loop to find the next valid exercise that still has sets remaining
    while (!foundNext && attempts < maxAttempts) {
        // If we reached the end of the exercise list, loop back to start and increment set
        if (nextIndex >= activeWorkout.exercises.length) {
            nextIndex = 0;
            nextSet += 1;
        }

        const candidateExercise = activeWorkout.exercises[nextIndex];
        const candidateTotalSets = candidateExercise.sets || 3;

        // Check if this exercise needs to be done in this set number
        if (nextSet <= candidateTotalSets) {
            foundNext = true;
            setCurrentExerciseIndex(nextIndex);
            setCurrentSetNumber(nextSet);
        } else {
            // This exercise is finished (e.g., it had 3 sets, we are on set 4), skip it
            nextIndex++;
        }
        attempts++;
    }

    // If no more exercises found (everything completed)
    if (!foundNext) {
        handleFinishWorkout();
    }
  };

  const handleFinishWorkout = () => {
    if (!activeWorkout) return;

    // Create Log
    const log: WorkoutLog = {
      id: crypto.randomUUID(),
      planId: activeWorkout.id,
      studentId: data.currentUser!.id,
      date: new Date().toISOString(),
      entries: sessionData
    };

    // Update Data: Add log, mark workout completed
    setData(prev => ({
      ...prev,
      logs: [...prev.logs, log],
      workouts: prev.workouts.map(w => w.id === activeWorkout.id ? { ...w, completed: true } : w)
    }));

    setView('HOME');
    setActiveWorkout(null);
  };

  // HISTORY CHART DATA
  const historyData = data.logs
    .filter(l => l.studentId === data.currentUser?.id)
    .map(log => ({
        date: new Date(log.date).toLocaleDateString(undefined, {month:'short', day: 'numeric'}),
        volume: log.entries.reduce((acc, curr) => acc + (curr.weight * curr.reps), 0)
    }));


  if (view === 'SESSION' && activeWorkout) {
    
    // --- MODE: GUIDED (Timer) ---
    if (sessionViewMode === 'GUIDED') {
        const currentExercise = activeWorkout.exercises[currentExerciseIndex];
        const totalSets = currentExercise.sets || 3;
        
        // Check if current set is already logged
        const isCurrentSetLogged = sessionData.some(
            s => s.exerciseId === currentExercise.id && s.setNumber === currentSetNumber
        );

        return (
        <div className="max-w-xl mx-auto pb-24">
            {/* View Toggles */}
            <div className="flex justify-center mb-4">
                <div className="bg-slate-800 p-1 rounded-lg flex">
                    <button onClick={() => setSessionViewMode('GUIDED')} className="px-4 py-2 rounded-md text-sm font-bold bg-gym-card shadow text-white flex items-center gap-2">
                        <Timer size={16} /> Guiado
                    </button>
                    <button onClick={() => setSessionViewMode('LIST')} className="px-4 py-2 rounded-md text-sm font-bold text-slate-400 hover:text-white flex items-center gap-2">
                        <LayoutList size={16} /> Tabla
                    </button>
                </div>
            </div>

            {/* Header Info */}
            <div className="mb-6 flex justify-between items-end">
            <div>
                    <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
                    <RotateCw size={14} />
                    <span>Modo Circuito</span>
                    </div>
                    <h2 className="text-3xl font-bold text-white leading-tight">{currentExercise.name}</h2>
                    {currentExercise.notes && (
                        <p className="text-gym-accent text-sm mt-1">{currentExercise.notes}</p>
                    )}
            </div>
            <div className="text-right">
                    <span className="text-4xl font-black text-slate-700">{currentSetNumber}</span>
                    <span className="text-xl text-slate-500 font-bold">/{totalSets}</span>
            </div>
            </div>

            {/* Timer Component */}
            <SessionTimer 
            key={`${currentExercise.id}-set-${currentSetNumber}`} // Force reset on new exercise OR set
            exercise={currentExercise} 
            currentSet={currentSetNumber}
            totalSets={totalSets}
            onCompleteSet={handleNextStep} 
            onNextExercise={handleNextStep}
            />

            {/* Input Logger */}
            <div className="bg-gym-card rounded-xl p-6 border border-slate-700 shadow-lg">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-gym-success"/> Registrar Serie {currentSetNumber}
                </h3>
                
                <div className="grid grid-cols-3 gap-4 mb-2 text-xs text-slate-400 uppercase font-bold tracking-wider text-center">
                    <div>Kilos</div>
                    <div>Reps</div>
                    <div>Hecho</div>
                </div>
                
                {/* Simple input row */}
                <LogInputRow 
                    targetWeight={currentExercise.weight} 
                    targetReps={currentExercise.reps}
                    onLog={(w, r) => handleLogSet(currentExercise.id, currentSetNumber, w, r, true)} // True = Auto Advance
                    isLogged={isCurrentSetLogged}
                />
                
                {/* Previous Sets List */}
                <div className="mt-4 pt-4 border-t border-slate-700">
                    <p className="text-xs text-slate-500 mb-2 font-bold uppercase">Historial Hoy</p>
                    {sessionData.filter(s => s.exerciseId === currentExercise.id).length === 0 && (
                        <p className="text-xs text-slate-600 italic">No hay series completadas.</p>
                    )}
                    {sessionData.filter(s => s.exerciseId === currentExercise.id).map((s, i) => (
                        <div key={i} className="flex justify-between items-center text-sm text-slate-300 mb-2 bg-slate-800/50 p-2 rounded">
                            <span className="font-bold text-gym-accent">Serie {s.setNumber}</span>
                            <span>{s.weight}kg x {s.reps} reps</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Bottom Navigation Bar */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-gym-dark/95 backdrop-blur border-t border-slate-800 flex gap-4 max-w-7xl mx-auto z-50">
                <button 
                    onClick={() => setView('HOME')}
                    className="flex-1 py-3 rounded-lg text-slate-400 font-medium hover:bg-slate-800 transition-colors"
                >
                    Salir
                </button>
                <button 
                    onClick={handleNextStep}
                    className="flex-[2] font-bold py-3 rounded-lg shadow-lg transition-all flex items-center justify-center gap-2 bg-slate-700 text-white hover:bg-slate-600"
                >
                    Saltar / Siguiente
                    <ChevronRight size={20} />
                </button>
            </div>
        </div>
        );
    } 
    
    // --- MODE: LIST (Table) ---
    else {
        return (
            <div className="max-w-xl mx-auto pb-24">
                {/* View Toggles */}
                <div className="flex justify-center mb-6">
                    <div className="bg-slate-800 p-1 rounded-lg flex">
                        <button onClick={() => setSessionViewMode('GUIDED')} className="px-4 py-2 rounded-md text-sm font-bold text-slate-400 hover:text-white flex items-center gap-2">
                            <Timer size={16} /> Guiado
                        </button>
                        <button onClick={() => setSessionViewMode('LIST')} className="px-4 py-2 rounded-md text-sm font-bold bg-gym-card shadow text-white flex items-center gap-2">
                            <LayoutList size={16} /> Tabla
                        </button>
                    </div>
                </div>

                <div className="space-y-6">
                    {activeWorkout.exercises.map((exercise) => (
                        <div key={exercise.id} className="bg-gym-card border border-slate-700 rounded-xl p-4 shadow-sm">
                            <div className="flex justify-between items-start mb-4 border-b border-slate-700 pb-2">
                                <div>
                                    <h3 className="font-bold text-white text-lg">{exercise.name}</h3>
                                    <p className="text-xs text-slate-400">{exercise.type} • {exercise.reps} reps</p>
                                </div>
                                <div className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-300">
                                    {exercise.sets} Series
                                </div>
                            </div>

                            <div className="space-y-2">
                                {Array.from({ length: exercise.sets || 3 }).map((_, i) => {
                                    const setNum = i + 1;
                                    const isLogged = sessionData.some(s => s.exerciseId === exercise.id && s.setNumber === setNum);
                                    
                                    // Find logged data if exists
                                    const logEntry = sessionData.find(s => s.exerciseId === exercise.id && s.setNumber === setNum);

                                    return (
                                        <div key={setNum} className="flex items-center gap-3">
                                            <div className="w-8 text-xs font-bold text-slate-500">#{setNum}</div>
                                            <div className="flex-1">
                                                 <LogInputRow 
                                                    targetWeight={logEntry?.weight || exercise.weight}
                                                    targetReps={logEntry?.reps?.toString() || exercise.reps}
                                                    onLog={(w, r) => handleLogSet(exercise.id, setNum, w, r, false)}
                                                    isLogged={isLogged}
                                                 />
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="fixed bottom-0 left-0 right-0 p-4 bg-gym-dark/95 backdrop-blur border-t border-slate-800 flex gap-4 max-w-7xl mx-auto z-50">
                    <button 
                        onClick={() => setView('HOME')}
                        className="flex-1 py-3 rounded-lg text-slate-400 font-medium hover:bg-slate-800 transition-colors"
                    >
                        Salir sin Terminar
                    </button>
                    <button 
                        onClick={handleFinishWorkout}
                        className="flex-[2] font-bold py-3 rounded-lg shadow-lg transition-all flex items-center justify-center gap-2 bg-gym-success text-white hover:bg-green-600"
                    >
                        Terminar Entrenamiento
                        <CheckCircle2 size={20} />
                    </button>
                </div>
            </div>
        )
    }
  }

  // HOME VIEW
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      {/* Today's Action */}
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">Entrenamiento de Hoy</h2>
        {todaysWorkout ? (
            <div className="bg-gradient-to-r from-gym-accent to-blue-700 rounded-2xl p-6 shadow-xl text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                <div className="relative z-10">
                    <p className="text-blue-100 text-sm font-medium mb-1">¿Listo para sudar?</p>
                    <h3 className="text-3xl font-black uppercase italic mb-2">{todaysWorkout.title}</h3>
                    <p className="mb-6 text-blue-100">{todaysWorkout.exercises.length} Ejercicios • Modo Circuito</p>
                    <button 
                        onClick={() => handleStartSession(todaysWorkout)}
                        className="bg-white text-gym-accent font-bold py-3 px-8 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2"
                    >
                        <Play fill="currentColor" size={18} /> Empezar Sesión
                    </button>
                </div>
            </div>
        ) : (
            <div className="bg-gym-card rounded-xl p-8 border border-slate-700 text-center">
                <div className="bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-500">
                    <CheckCircle2 size={32} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">¡Todo al día!</h3>
                <p className="text-slate-400">No tienes rutinas asignadas para hoy. Disfruta el descanso.</p>
            </div>
        )}
      </section>

      {/* Progress Chart */}
      <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">Tu Progreso</h2>
            <button className="text-sm text-gym-accent">Ver Detalles</button>
          </div>
          <div className="bg-gym-card rounded-xl p-6 border border-slate-700 h-64 shadow-lg">
             {historyData.length > 0 ? (
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={historyData}>
                        <defs>
                            <linearGradient id="colorVol" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff'}} />
                        <Area type="monotone" dataKey="volume" stroke="#3b82f6" fillOpacity={1} fill="url(#colorVol)" />
                    </AreaChart>
                 </ResponsiveContainer>
             ) : (
                 <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                     Completa entrenamientos para ver tu volumen.
                 </div>
             )}
          </div>
      </section>

      {/* Upcoming Workouts */}
      <section>
        <h2 className="text-xl font-bold text-white mb-4">Próximas Sesiones</h2>
        <div className="space-y-3">
            {myWorkouts.filter(w => !w.completed && w.date > today).slice(0, 3).map(workout => (
                <div key={workout.id} className="bg-gym-card p-4 rounded-lg border border-slate-700 flex items-center justify-between hover:border-slate-600 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className="bg-slate-800 p-3 rounded-lg text-slate-400">
                            <Calendar size={20} />
                        </div>
                        <div>
                            <h4 className="font-bold text-white">{workout.title}</h4>
                            <p className="text-xs text-slate-400">{new Date(workout.date).toLocaleDateString()}</p>
                        </div>
                    </div>
                    <ChevronRight size={20} className="text-slate-600" />
                </div>
            ))}
             {myWorkouts.filter(w => !w.completed && w.date > today).length === 0 && (
                <p className="text-slate-500 text-sm italic">No hay sesiones futuras programadas.</p>
             )}
        </div>
      </section>
    </div>
  );
};

// Helper component for logging sets
const LogInputRow: React.FC<{targetWeight?: number; targetReps?: string; onLog: (w: number, r: number) => void, isLogged: boolean}> = ({targetWeight, targetReps, onLog, isLogged}) => {
    const [weight, setWeight] = useState<string>(targetWeight?.toString() || '');
    const [reps, setReps] = useState<string>(targetReps?.replace(/\D/g,'') || ''); // Try to extract number from "10-12"

    const handleAdd = () => {
        if(!weight || !reps) return;
        onLog(parseFloat(weight), parseFloat(reps));
    };

    if (isLogged) {
        return (
            <div className="col-span-3 grid grid-cols-3 gap-2">
                 <div className="bg-green-500/20 rounded border border-green-500/40 text-center py-2 text-green-400 font-mono font-bold">{weight}kg</div>
                 <div className="bg-green-500/20 rounded border border-green-500/40 text-center py-2 text-green-400 font-mono font-bold">{reps}</div>
                 <button onClick={handleAdd} className="bg-green-600 text-white rounded flex items-center justify-center shadow-lg hover:bg-green-500 transition-colors">
                    <CheckCircle2 size={20} />
                 </button>
            </div>
        )
    }

    return (
        <div className="col-span-3 grid grid-cols-3 gap-4">
             <input 
                type="number" 
                placeholder={targetWeight ? `${targetWeight}` : "kg"}
                value={weight}
                onChange={e => setWeight(e.target.value)}
                className="bg-gym-dark border border-slate-600 rounded-lg px-2 py-2 text-center text-white focus:border-gym-accent focus:outline-none focus:ring-1 focus:ring-gym-accent w-full"
             />
             <input 
                type="number" 
                placeholder={targetReps ? `${targetReps}` : "Reps"}
                value={reps}
                onChange={e => setReps(e.target.value)}
                className="bg-gym-dark border border-slate-600 rounded-lg px-2 py-2 text-center text-white focus:border-gym-accent focus:outline-none focus:ring-1 focus:ring-gym-accent w-full"
             />
             <button 
                onClick={handleAdd}
                className="bg-gym-accent hover:bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold shadow-md active:scale-95 transition-all w-full"
             >
                 <CheckCircle2 size={24} />
             </button>
        </div>
    )
}

export default StudentDashboard;