import { AppData, User, UserRole, Exercise, ExerciseType, BodyPart, WorkoutPlan } from './types';

// --- INITIAL USERS ---
export const INITIAL_USERS: User[] = [
  {
    id: '1',
    name: 'Juan Dueño',
    email: 'owner@gym.com',
    role: UserRole.OWNER,
  },
  {
    id: '2',
    name: 'Miguel Entrenador',
    email: 'mike@gym.com',
    role: UserRole.TRAINER,
  },
  {
    id: '3',
    name: 'Sara Coach',
    email: 'sarah@gym.com',
    role: UserRole.TRAINER,
  },
  {
    id: '4',
    name: 'Alex Alumno',
    email: 'alex@gym.com',
    role: UserRole.STUDENT,
    trainerId: '2', 
  },
  {
    id: '5',
    name: 'Jessica Fit',
    email: 'jess@gym.com',
    role: UserRole.STUDENT,
    trainerId: '2', 
  },
  {
    id: '6',
    name: 'Tom Nuevo',
    email: 'tom@gym.com',
    role: UserRole.STUDENT,
    trainerId: '3', 
  },
];

// --- EXERCISE LIBRARY ---
export const EXERCISE_LIBRARY: Omit<Exercise, 'id'>[] = [
  // STRENGTH - UPPER
  { name: 'Press Banca', type: ExerciseType.STRENGTH, bodyPart: BodyPart.UPPER, sets: 4, reps: '8-10', restTime: 90 },
  { name: 'Dominadas', type: ExerciseType.STRENGTH, bodyPart: BodyPart.UPPER, sets: 4, reps: 'Fall', restTime: 90 },
  { name: 'Press Militar', type: ExerciseType.STRENGTH, bodyPart: BodyPart.UPPER, sets: 3, reps: '10-12', restTime: 60 },
  { name: 'Remo con Barra', type: ExerciseType.STRENGTH, bodyPart: BodyPart.UPPER, sets: 3, reps: '10', restTime: 60 },
  { name: 'Curl de Biceps', type: ExerciseType.STRENGTH, bodyPart: BodyPart.UPPER, sets: 3, reps: '12-15', restTime: 45 },
  { name: 'Fondos en Paralelas', type: ExerciseType.STRENGTH, bodyPart: BodyPart.UPPER, sets: 3, reps: '10-12', restTime: 60 },
  
  // STRENGTH - LOWER
  { name: 'Sentadilla (Squat)', type: ExerciseType.STRENGTH, bodyPart: BodyPart.LOWER, sets: 4, reps: '6-8', restTime: 120 },
  { name: 'Peso Muerto', type: ExerciseType.STRENGTH, bodyPart: BodyPart.LOWER, sets: 4, reps: '5', restTime: 180 },
  { name: 'Prensa de Piernas', type: ExerciseType.STRENGTH, bodyPart: BodyPart.LOWER, sets: 3, reps: '12', restTime: 90 },
  { name: 'Zancadas (Lunges)', type: ExerciseType.STRENGTH, bodyPart: BodyPart.LOWER, sets: 3, reps: '10/pierna', restTime: 60 },
  { name: 'Hip Thrust', type: ExerciseType.STRENGTH, bodyPart: BodyPart.LOWER, sets: 4, reps: '10-12', restTime: 90 },

  // CARDIO
  { name: 'Cinta de Correr', type: ExerciseType.CARDIO, bodyPart: BodyPart.CARDIO, workTime: 1200, notes: 'Ritmo suave constante' },
  { name: 'Remo (Rowing)', type: ExerciseType.CARDIO, bodyPart: BodyPart.CARDIO, workTime: 600, notes: '2000m tiempo trial' },
  { name: 'Elíptica', type: ExerciseType.CARDIO, bodyPart: BodyPart.CARDIO, workTime: 900, notes: 'Resistencia media' },

  // HIIT / CORE
  { name: 'Burpees', type: ExerciseType.HIIT, bodyPart: BodyPart.FULL_BODY, workTime: 40, restTime: 20, sets: 4 },
  { name: 'Kettlebell Swing', type: ExerciseType.HIIT, bodyPart: BodyPart.FULL_BODY, sets: 4, reps: '20', restTime: 30 },
  { name: 'Plancha Abdominal', type: ExerciseType.STRENGTH, bodyPart: BodyPart.CORE, sets: 3, workTime: 60, restTime: 30 },
  { name: 'Box Jumps', type: ExerciseType.HIIT, bodyPart: BodyPart.LOWER, sets: 5, reps: '10', restTime: 45 },
];

// --- WORKOUT TEMPLATES ---
export const PREDEFINED_TEMPLATES: Partial<WorkoutPlan>[] = [
  {
    title: 'Fuerza Base: Torso',
    exercises: [
      { id: 't1', name: 'Press Banca', type: ExerciseType.STRENGTH, bodyPart: BodyPart.UPPER, sets: 4, reps: '6-8', restTime: 120 },
      { id: 't2', name: 'Remo con Barra', type: ExerciseType.STRENGTH, bodyPart: BodyPart.UPPER, sets: 4, reps: '8-10', restTime: 90 },
      { id: 't3', name: 'Press Militar', type: ExerciseType.STRENGTH, bodyPart: BodyPart.UPPER, sets: 3, reps: '10-12', restTime: 60 },
      { id: 't4', name: 'Dominadas', type: ExerciseType.STRENGTH, bodyPart: BodyPart.UPPER, sets: 3, reps: 'Fall', restTime: 90 },
    ]
  },
  {
    title: 'Fuerza Base: Pierna',
    exercises: [
      { id: 'l1', name: 'Sentadilla', type: ExerciseType.STRENGTH, bodyPart: BodyPart.LOWER, sets: 4, reps: '5-6', restTime: 180 },
      { id: 'l2', name: 'Peso Muerto Rumano', type: ExerciseType.STRENGTH, bodyPart: BodyPart.LOWER, sets: 4, reps: '8-10', restTime: 120 },
      { id: 'l3', name: 'Zancadas', type: ExerciseType.STRENGTH, bodyPart: BodyPart.LOWER, sets: 3, reps: '12/pierna', restTime: 60 },
      { id: 'l4', name: 'Gemelos en Máquina', type: ExerciseType.STRENGTH, bodyPart: BodyPart.LOWER, sets: 4, reps: '15-20', restTime: 45 },
    ]
  },
  {
    title: 'HIIT Metabólico',
    exercises: [
      { id: 'h1', name: 'Burpees', type: ExerciseType.HIIT, bodyPart: BodyPart.FULL_BODY, workTime: 40, restTime: 20, sets: 8 },
      { id: 'h2', name: 'Kettlebell Swings', type: ExerciseType.HIIT, bodyPart: BodyPart.FULL_BODY, workTime: 40, restTime: 20, sets: 8 },
      { id: 'h3', name: 'Saltos a Cajón', type: ExerciseType.HIIT, bodyPart: BodyPart.LOWER, workTime: 40, restTime: 20, sets: 8 },
      { id: 'h4', name: 'Mountain Climbers', type: ExerciseType.HIIT, bodyPart: BodyPart.CORE, workTime: 40, restTime: 20, sets: 8 },
    ]
  },
  {
    title: 'Full Body Iniciación',
    exercises: [
      { id: 'f1', name: 'Sentadilla Globet', type: ExerciseType.STRENGTH, bodyPart: BodyPart.LOWER, sets: 3, reps: '12', restTime: 60 },
      { id: 'f2', name: 'Flexiones', type: ExerciseType.STRENGTH, bodyPart: BodyPart.UPPER, sets: 3, reps: '10', restTime: 60 },
      { id: 'f3', name: 'Remo en Polea', type: ExerciseType.STRENGTH, bodyPart: BodyPart.UPPER, sets: 3, reps: '12', restTime: 60 },
      { id: 'f4', name: 'Plancha', type: ExerciseType.STRENGTH, bodyPart: BodyPart.CORE, sets: 3, workTime: 45, restTime: 30 },
    ]
  }
];


export const INITIAL_DATA: AppData = {
  currentUser: null,
  users: INITIAL_USERS,
  workouts: [],
  logs: []
};