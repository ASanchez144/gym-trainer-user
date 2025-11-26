export enum UserRole {
  OWNER = 'OWNER',
  TRAINER = 'TRAINER',
  STUDENT = 'STUDENT',
}

export enum ExerciseType {
  STRENGTH = 'Fuerza', // Standard Sets x Reps
  CARDIO = 'Cardio', // Time or Distance
  HIIT = 'HIIT', // High Intensity Interval
  EMOM = 'EMOM', // Every Minute on the Minute
  AMRAP = 'AMRAP', // As Many Reps As Possible
}

export enum BodyPart {
  FULL_BODY = 'Full Body',
  UPPER = 'Torso',
  LOWER = 'Pierna',
  CORE = 'Core',
  CARDIO = 'Cardio',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  trainerId?: string; // If student, who is their trainer
}

export interface Exercise {
  id: string;
  name: string;
  type: ExerciseType;
  bodyPart?: BodyPart; // Category
  sets?: number;
  reps?: string; // string to allow "10-12" or "Max"
  weight?: number; // Target weight
  workTime?: number; // Seconds
  restTime?: number; // Seconds
  notes?: string;
}

export interface WorkoutPlan {
  id: string;
  trainerId: string;
  studentId: string;
  date: string; // ISO Date
  title: string;
  exercises: Exercise[];
  completed: boolean;
}

export interface WorkoutLog {
  id: string;
  planId: string;
  studentId: string;
  date: string;
  entries: {
    exerciseId: string;
    setNumber: number;
    weight: number;
    reps: number;
    time?: number; // Actual time taken
    completed: boolean;
  }[];
}

// Global App State Interface
export interface AppData {
  currentUser: User | null;
  users: User[];
  workouts: WorkoutPlan[];
  logs: WorkoutLog[];
}