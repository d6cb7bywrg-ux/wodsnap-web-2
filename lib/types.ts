export type WorkoutType = 'For Time' | 'AMRAP' | 'EMOM' | 'Strength' | 'Other';
export type WorkoutLevel = 'Rx' | 'Scaled' | 'Rx+';
export type WeightUnit = 'kg' | 'lbs';

export interface ExerciseItem {
  id: string;
  name: string;
  reps?: number;
  weight?: number;
  unit?: WeightUnit;
}

export interface WorkoutScore {
  timeString?: string;       // למשל "04:32"
  roundsCompleted?: number;  // עבור AMRAP
  extraReps?: number;        // עבור AMRAP
  maxWeight?: number;        // עבור Strength / PR
  unit?: WeightUnit;
}

export interface WorkoutSession {
  id: string;
  title: string;
  dateISO: string;
  type: WorkoutType;
  level: WorkoutLevel;
  exercises: ExerciseItem[];
  score: WorkoutScore;
  isPR?: boolean;
  feelingNotes?: string;
}

export interface PersonalGoal {
  id: string;
  targetKey: string;
  displayName: string;
  category: 'Lift' | 'Benchmark' | 'Skill';
  currentValue: number;
  targetValue: number;
  unit: string;
  lowerIsBetter?: boolean;
}