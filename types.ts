export enum WorkoutPhase {
  IDLE = 'IDLE',
  WARMUP = 'WARMUP',
  MAIN_SUPERSET = 'MAIN_SUPERSET',
  ACCESSORY_SUPERSET = 'ACCESSORY_SUPERSET',
  CARDIO_SELECTION = 'CARDIO_SELECTION',
  CARDIO = 'CARDIO',
  FINISHED = 'FINISHED'
}

export enum ExerciseType {
  TIMED = 'TIMED',
  REPS = 'REPS'
}

export interface Exercise {
  id: string;
  name: string;
  description: string;
  gymVariant: string;
  homeVariant: string;
  type: ExerciseType;
  durationSeconds?: number; // For timed warmups or cardio
  targetReps?: string;
  notes?: string;
}

export interface WorkoutSection {
  id: WorkoutPhase;
  title: string;
  totalDurationSeconds: number; // The time block size (e.g., 12 mins for main)
  rounds?: number;
  exercises: Exercise[];
}

export type Settings = {
  mode: 'gym' | 'home';
};

export type CardioOption = 'bag' | 'machine' | null;

export interface AiResponse {
  text: string;
  loading: boolean;
  error?: string;
}
