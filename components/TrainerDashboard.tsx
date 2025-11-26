import React, { useState } from 'react';
import { AppData, Exercise, WorkoutPlan, ExerciseType, BodyPart } from '../types';
import { Plus, Search, Wand2, FileSpreadsheet, Trash2, BarChart3, Library, LayoutTemplate, Filter, GripVertical, Save } from 'lucide-react';
import { generateWorkoutAI, parseImportedText } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { EXERCISE_LIBRARY, PREDEFINED_TEMPLATES } from '../constants';

interface Props {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
}

const TrainerDashboard: React.FC<Props> = ({ data, setData }) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [view, setView] = useState<'LIST' | 'CREATE_WORKOUT' | 'STATS'>('LIST');
  
  // Creation State
  const [newWorkout, setNewWorkout] = useState<Partial<WorkoutPlan>>({
    title: '',
    exercises: [],
    date: new Date().toISOString().split('T')[0]
  });

  // Tools Panel State
  const [toolTab, setToolTab] = useState<'LIBRARY' | 'AI' | 'TEMPLATES' | 'IMPORT'>('LIBRARY');
  const [libraryFilter, setLibraryFilter] = useState<BodyPart | 'ALL'>('ALL');
  
  // AI State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [excelText, setExcelText] = useState('');

  const trainerStudents = data.users.filter(u => u.trainerId === data.currentUser?.id);
  const selectedStudent = data.users.find(u => u.id === selectedStudentId);

  // --- Handlers ---

  const handleCreateWorkout = () => {
    if (!newWorkout.title || !selectedStudentId) return;

    const plan: WorkoutPlan = {
      id: crypto.randomUUID(),
      trainerId: data.currentUser!.id,
      studentId: selectedStudentId,
      date: newWorkout.date!,
      title: newWorkout.title!,
      exercises: newWorkout.exercises || [],
      completed: false
    };

    setData(prev => ({
      ...prev,
      workouts: [...prev.workouts, plan]
    }));

    setView('LIST');
    setNewWorkout({ title: '', exercises: [], date: new Date().toISOString().split('T')[0] });
  };

  const addExerciseFromLibrary = (template: Omit<Exercise, 'id'>) => {
      const newEx: Exercise = {
          ...template,
          id: crypto.randomUUID()
      };
      setNewWorkout(prev => ({
          ...prev,
          exercises: [...(prev.exercises || []), newEx]
      }));
  };

  const loadTemplate = (template: Partial<WorkoutPlan>) => {
      // Create new IDs for exercises to avoid reference issues
      const newExercises = template.exercises?.map(ex => ({
          ...ex,
          id: crypto.randomUUID()
      })) || [];

      setNewWorkout(prev => ({
          ...prev,
          title: template.title,
          exercises: newExercises
      }));
  };

  const handleGenerateAI = async () => {
    if (!aiPrompt) return;
    setIsGenerating(true);
    try {
      const result = await generateWorkoutAI(aiPrompt, 'Intermediate');
      setNewWorkout(prev => ({
        ...prev,
        title: result.title,
        exercises: result.exercises
      }));
      setToolTab('LIBRARY'); // Switch back to see result better
    } catch (e) {
      alert("Error generating workout.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImportExcel = async () => {
    if (!excelText) return;
    setIsGenerating(true);
    try {
      const exercises = await parseImportedText(excelText);
      setNewWorkout(prev => ({
        ...prev,
        exercises: [...(prev.exercises || []), ...exercises]
      }));
      setExcelText('');
    } catch (e) {
      alert("Error parsing text.");
    } finally {
      setIsGenerating(false);
    }
  };

  const updateExercise = (id: string, field: keyof Exercise, value: any) => {
      setNewWorkout(prev => ({
          ...prev,
          exercises: prev.exercises?.map(ex => ex.id === id ? { ...ex, [field]: value } : ex)
      }));
  };

  // --- RENDERERS ---

  if (view === 'LIST') {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-white mb-4">Mis Alumnos</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trainerStudents.map(student => (
            <div key={student.id} className="bg-gym-card rounded-xl p-6 border border-slate-700 hover:border-gym-accent transition-colors shadow-lg">
              <div className="flex justify-between items-start mb-4">
                <div className="h-12 w-12 rounded-full bg-slate-700 flex items-center justify-center text-xl font-bold text-white">
                  {student.name.charAt(0)}
                </div>
                <button 
                  onClick={() => { setSelectedStudentId(student.id); setView('STATS'); }}
                  className="text-gym-accent hover:text-white text-sm font-medium flex items-center"
                >
                  <BarChart3 size={16} className="mr-1"/> Progreso
                </button>
              </div>
              <h3 className="text-lg font-bold text-white">{student.name}</h3>
              <p className="text-sm text-slate-400 mb-6">{student.email}</p>
              
              <button 
                onClick={() => { setSelectedStudentId(student.id); setView('CREATE_WORKOUT'); }}
                className="w-full bg-gym-accent hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-all shadow-md"
              >
                <Plus size={18} /> Asignar Rutina
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'STATS') {
      const studentLogs = data.logs.filter(l => l.studentId === selectedStudentId);
      const stats = studentLogs.map(log => ({
        date: new Date(log.date).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' }),
        volume: log.entries.reduce((acc, curr) => acc + (curr.weight * curr.reps), 0)
      })).slice(-10);

      return (
          <div className="space-y-6">
              <div className="flex items-center gap-4 mb-6">
                <button onClick={() => setView('LIST')} className="text-slate-400 hover:text-white flex items-center gap-1">
                    &larr; Volver
                </button>
                <h2 className="text-2xl font-bold text-white">Progreso: {selectedStudent?.name}</h2>
              </div>
              <div className="bg-gym-card p-6 rounded-xl border border-slate-700 shadow-xl">
                  <h3 className="text-lg font-semibold mb-6">Volumen de Entrenamiento (Últimas sesiones)</h3>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stats}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="date" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }} />
                            <Bar dataKey="volume" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Volumen Total (kg)" />
                        </BarChart>
                    </ResponsiveContainer>
                  </div>
              </div>
          </div>
      )
  }

  // --- CREATE WORKOUT VIEW ---
  return (
    <div className="max-w-6xl mx-auto pb-20">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
            <button onClick={() => setView('LIST')} className="text-slate-400 hover:text-white">
                &larr; Volver
            </button>
            <h2 className="text-2xl font-bold text-white">Diseñar Rutina para {selectedStudent?.name}</h2>
        </div>
        <button 
             onClick={handleCreateWorkout}
             disabled={!newWorkout.title || newWorkout.exercises?.length === 0}
             className="bg-gym-success hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-lg shadow-lg flex items-center gap-2"
           >
             <Save size={18} /> Guardar y Asignar
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Workout Editor (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-gym-card p-4 rounded-xl border border-slate-700 space-y-4 shadow-lg">
            <div className="flex gap-4">
                <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Título de la Rutina</label>
                    <input 
                        type="text" 
                        value={newWorkout.title}
                        onChange={e => setNewWorkout({...newWorkout, title: e.target.value})}
                        placeholder="Ej: Pierna Hipertrofia"
                        className="w-full bg-gym-dark border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-gym-accent focus:outline-none"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Fecha</label>
                    <input 
                        type="date" 
                        value={newWorkout.date}
                        onChange={e => setNewWorkout({...newWorkout, date: e.target.value})}
                        className="bg-gym-dark border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-gym-accent focus:outline-none"
                    />
                </div>
            </div>
          </div>

          <div className="space-y-3 min-h-[400px]">
             {newWorkout.exercises?.map((ex, idx) => (
               <div key={ex.id} className="bg-gym-card p-4 rounded-lg border border-slate-700 group hover:border-slate-500 transition-colors shadow-sm relative">
                 <div className="flex justify-between items-start mb-2">
                     <div className="flex items-center gap-2">
                        <div className="bg-slate-700 text-slate-300 w-6 h-6 rounded flex items-center justify-center text-xs font-bold">
                            {idx + 1}
                        </div>
                        <h4 className="font-bold text-white text-lg">{ex.name}</h4>
                        <span className="text-[10px] uppercase bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">{ex.type}</span>
                        {ex.bodyPart && <span className="text-[10px] uppercase bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">{ex.bodyPart}</span>}
                     </div>
                     <button 
                        onClick={() => {
                            const updated = newWorkout.exercises?.filter(e => e.id !== ex.id);
                            setNewWorkout({...newWorkout, exercises: updated});
                        }}
                        className="text-slate-500 hover:text-gym-danger p-1"
                     >
                        <Trash2 size={18} />
                     </button>
                 </div>

                 {/* Edit Rows */}
                 <div className="grid grid-cols-4 gap-2 mt-3">
                    <div>
                        <label className="text-[10px] text-slate-500 uppercase font-bold">Series</label>
                        <input type="number" value={ex.sets || ''} onChange={(e) => updateExercise(ex.id, 'sets', parseInt(e.target.value))} className="w-full bg-gym-dark rounded p-1 text-sm border border-slate-700 focus:border-gym-accent" placeholder="3"/>
                    </div>
                    <div>
                        <label className="text-[10px] text-slate-500 uppercase font-bold">Reps/Tiempo</label>
                        <input type="text" value={ex.reps || ''} onChange={(e) => updateExercise(ex.id, 'reps', e.target.value)} className="w-full bg-gym-dark rounded p-1 text-sm border border-slate-700 focus:border-gym-accent" placeholder="10-12"/>
                    </div>
                     <div>
                        <label className="text-[10px] text-slate-500 uppercase font-bold">Peso (Kg)</label>
                        <input type="number" value={ex.weight || ''} onChange={(e) => updateExercise(ex.id, 'weight', parseFloat(e.target.value))} className="w-full bg-gym-dark rounded p-1 text-sm border border-slate-700 focus:border-gym-accent" placeholder="Objetivo"/>
                    </div>
                    <div>
                        <label className="text-[10px] text-slate-500 uppercase font-bold">Descanso (s)</label>
                        <input type="number" value={ex.restTime || ''} onChange={(e) => updateExercise(ex.id, 'restTime', parseInt(e.target.value))} className="w-full bg-gym-dark rounded p-1 text-sm border border-slate-700 focus:border-gym-accent" placeholder="60"/>
                    </div>
                 </div>
               </div>
             ))}
             {newWorkout.exercises?.length === 0 && (
               <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-slate-700 rounded-lg text-slate-500">
                 <p>La rutina está vacía.</p>
                 <p className="text-sm">Usa el panel de la derecha para añadir ejercicios.</p>
               </div>
             )}
          </div>
        </div>

        {/* RIGHT COLUMN: Tools & Library (5 cols) */}
        <div className="lg:col-span-5 flex flex-col h-[calc(100vh-140px)] sticky top-24">
            {/* Tabs */}
            <div className="flex bg-gym-card rounded-t-xl border-b border-slate-700">
                <button onClick={() => setToolTab('LIBRARY')} className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${toolTab === 'LIBRARY' ? 'text-gym-accent border-b-2 border-gym-accent bg-slate-800/50' : 'text-slate-400 hover:text-white'}`}>
                    <Library size={16}/> Librería
                </button>
                <button onClick={() => setToolTab('TEMPLATES')} className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${toolTab === 'TEMPLATES' ? 'text-gym-accent border-b-2 border-gym-accent bg-slate-800/50' : 'text-slate-400 hover:text-white'}`}>
                    <LayoutTemplate size={16}/> Plantillas
                </button>
                <button onClick={() => setToolTab('AI')} className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${toolTab === 'AI' ? 'text-gym-accent border-b-2 border-gym-accent bg-slate-800/50' : 'text-slate-400 hover:text-white'}`}>
                    <Wand2 size={16}/> IA
                </button>
                <button onClick={() => setToolTab('IMPORT')} className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${toolTab === 'IMPORT' ? 'text-gym-accent border-b-2 border-gym-accent bg-slate-800/50' : 'text-slate-400 hover:text-white'}`}>
                    <FileSpreadsheet size={16}/> Excel
                </button>
            </div>

            <div className="bg-gym-card border-x border-b border-slate-700 rounded-b-xl flex-1 overflow-y-auto p-4 shadow-xl custom-scrollbar">
                
                {/* LIBRARY TAB */}
                {toolTab === 'LIBRARY' && (
                    <div className="space-y-4">
                        <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                             {['ALL', BodyPart.UPPER, BodyPart.LOWER, BodyPart.FULL_BODY, BodyPart.CARDIO, BodyPart.CORE].map(bp => (
                                 <button 
                                    key={bp}
                                    onClick={() => setLibraryFilter(bp as any)}
                                    className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${libraryFilter === bp ? 'bg-gym-accent text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                                 >
                                     {bp === 'ALL' ? 'Todos' : bp}
                                 </button>
                             ))}
                        </div>
                        <div className="space-y-2">
                            {EXERCISE_LIBRARY
                                .filter(ex => libraryFilter === 'ALL' || ex.bodyPart === libraryFilter)
                                .map((ex, i) => (
                                <div key={i} className="flex items-center justify-between p-3 bg-gym-dark rounded-lg border border-slate-700 hover:border-gym-accent group cursor-pointer" onClick={() => addExerciseFromLibrary(ex)}>
                                    <div>
                                        <p className="font-bold text-white text-sm">{ex.name}</p>
                                        <p className="text-xs text-slate-500">{ex.type} • {ex.bodyPart}</p>
                                    </div>
                                    <Plus size={18} className="text-gym-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* TEMPLATES TAB */}
                {toolTab === 'TEMPLATES' && (
                    <div className="space-y-3">
                        <p className="text-xs text-slate-400 mb-2">Haz clic para cargar una rutina completa.</p>
                        {PREDEFINED_TEMPLATES.map((tpl, i) => (
                            <button 
                                key={i}
                                onClick={() => loadTemplate(tpl)}
                                className="w-full text-left p-4 bg-gradient-to-r from-slate-800 to-gym-dark rounded-lg border border-slate-700 hover:border-gym-accent transition-all group"
                            >
                                <h4 className="font-bold text-white text-sm group-hover:text-gym-accent">{tpl.title}</h4>
                                <p className="text-xs text-slate-500 mt-1">{tpl.exercises?.length} ejercicios</p>
                            </button>
                        ))}
                    </div>
                )}

                {/* AI TAB */}
                {toolTab === 'AI' && (
                    <div className="space-y-4">
                        <p className="text-xs text-slate-400">Describe el objetivo y deja que Gemini diseñe la sesión.</p>
                        <textarea 
                            value={aiPrompt}
                            onChange={e => setAiPrompt(e.target.value)}
                            placeholder="Ej: Rutina de pierna enfocada en glúteo, alta intensidad..."
                            className="w-full bg-black/20 border border-slate-600 rounded-lg p-3 text-sm text-white h-32 focus:outline-none focus:border-gym-accent"
                        />
                        <button 
                            onClick={handleGenerateAI}
                            disabled={isGenerating}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold py-2 rounded-lg transition-colors flex justify-center items-center"
                        >
                            {isGenerating ? <span className="animate-pulse">Generando...</span> : 'Generar con IA'}
                        </button>
                    </div>
                )}

                {/* IMPORT TAB */}
                {toolTab === 'IMPORT' && (
                     <div className="space-y-4">
                        <p className="text-xs text-slate-400">Pega filas de Excel o texto (Nombre, Series, Reps).</p>
                        <textarea 
                            value={excelText}
                            onChange={e => setExcelText(e.target.value)}
                            placeholder={`Press Banca, 4, 10\nSentadilla, 4, 8`}
                            className="w-full bg-black/20 border border-slate-600 rounded-lg p-3 text-sm font-mono text-white h-48 focus:outline-none focus:border-gym-accent"
                        />
                        <button 
                            onClick={handleImportExcel}
                            disabled={isGenerating}
                            className="w-full bg-slate-700 hover:bg-slate-600 text-white text-sm font-semibold py-2 rounded-lg transition-colors"
                        >
                            {isGenerating ? 'Procesando...' : 'Importar Texto'}
                        </button>
                     </div>
                )}
            </div>
        </div>

      </div>
    </div>
  );
};

export default TrainerDashboard;