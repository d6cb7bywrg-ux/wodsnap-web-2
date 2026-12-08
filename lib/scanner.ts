import { ExerciseItem, WorkoutType } from './types';

export interface ScannedDraft {
  title: string;
  type: WorkoutType;
  exercises: ExerciseItem[];
}

// שנה ל-false והכנס מפתח Gemini API כשתרצה פענוח אמיתי של לוח מהמצלמה
export const USE_MOCK_SCANNER = true;
const GEMINI_API_KEY = '';

const MOCK_RESULTS: ScannedDraft[] = [
  {
    title: 'לוח בוקר – AMRAP 18',
    type: 'AMRAP',
    exercises: [
      { id: 's-1', name: 'Wall Balls', reps: 20, weight: 9, unit: 'kg' },
      { id: 's-2', name: 'Toes-to-Bar', reps: 15 },
      { id: 's-3', name: 'Deadlifts', reps: 10, weight: 100, unit: 'kg' },
    ],
  },
  {
    title: 'Chipper For Time',
    type: 'For Time',
    exercises: [
      { id: 's-4', name: 'Row (Calories)', reps: 30 },
      { id: 's-5', name: 'Kettlebell Swings', reps: 40, weight: 24, unit: 'kg' },
      { id: 's-6', name: 'Burpee Box Jump Overs', reps: 20 },
    ],
  },
];

export async function scanWorkoutFromDataUrl(dataUrl: string): Promise<ScannedDraft> {
  if (USE_MOCK_SCANNER || !GEMINI_API_KEY) {
    await new Promise((r) => setTimeout(r, 800));
    return MOCK_RESULTS[Math.floor(Math.random() * MOCK_RESULTS.length)];
  }

  const base64Data = dataUrl.split(',')[1];
  const prompt = `חלץ מהתמונה את פרטי אימון הקרוספיט והחזר JSON תקין בלבד:
  {"title":"שם האימון","type":"For Time"|"AMRAP"|"EMOM"|"Strength"|"Other","exercises":[{"name":"שם באנגלית","reps":10,"weight":40,"unit":"kg"}]}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: 'image/jpeg', data: base64Data } },
            ],
          },
        ],
      }),
    }
  );

  const json = await res.json();
  const text: string = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
  const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());

  return {
    title: parsed.title || 'אימון שנסרק',
    type: parsed.type || 'Other',
    exercises: (parsed.exercises || []).map((ex: any, idx: number) => ({
      id: `ex-${Date.now()}-${idx}`,
      name: ex.name || 'Exercise',
      reps: ex.reps ?? undefined,
      weight: ex.weight ?? undefined,
      unit: ex.unit === 'lbs' ? 'lbs' : 'kg',
    })),
  };
}