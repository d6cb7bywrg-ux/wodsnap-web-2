import { PersonalGoal, WorkoutSession } from './types';

const WORKOUTS_KEY = 'wodsnap_web_workouts_v1';
const GOALS_KEY = 'wodsnap_web_goals_v1';

const INITIAL_WORKOUTS: WorkoutSession[] = [
  {
    id: 'w-1',
    title: 'Fran (21-15-9)',
    dateISO: new Date().toISOString(),
    type: 'For Time',
    level: 'Rx',
    exercises: [
      { id: 'e-1', name: 'Thrusters', reps: 45, weight: 43, unit: 'kg' },
      { id: 'e-2', name: 'Pull-ups', reps: 45 },
    ],
    score: { timeString: '04:18' },
    isPR: true,
    feelingNotes: 'קצב חזק בסיבוב הראשון, שיא אישי חדש.',
  },
];

const INITIAL_GOALS: PersonalGoal[] = [
  {
    id: 'g-1',
    targetKey: 'Back Squat',
    displayName: 'Back Squat 1RM',
    category: 'Lift',
    currentValue: 125,
    targetValue: 140,
    unit: 'kg',
  },
  {
    id: 'g-2',
    targetKey: 'Fran',
    displayName: 'Fran (Rx)',
    category: 'Benchmark',
    currentValue: 258,
    targetValue: 210,
    unit: 'sec',
    lowerIsBetter: true,
  },
];

export function getWorkouts(): WorkoutSession[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(WORKOUTS_KEY);
  if (!raw) {
    localStorage.setItem(WORKOUTS_KEY, JSON.stringify(INITIAL_WORKOUTS));
    return INITIAL_WORKOUTS;
  }
  return JSON.parse(raw);
}

export function saveWorkout(session: WorkoutSession): void {
  if (typeof window === 'undefined') return;
  const current = getWorkouts();
  const exists = current.some((w) => w.id === session.id);
  const updated = exists
    ? current.map((w) => (w.id === session.id ? session : w))
    : [session, ...current];
  localStorage.setItem(WORKOUTS_KEY, JSON.stringify(updated));
}

export function getGoals(): PersonalGoal[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(GOALS_KEY);
  if (!raw) {
    localStorage.setItem(GOALS_KEY, JSON.stringify(INITIAL_GOALS));
    return INITIAL_GOALS;
  }
  return JSON.parse(raw);
}

export function saveGoals(goals: PersonalGoal[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
}