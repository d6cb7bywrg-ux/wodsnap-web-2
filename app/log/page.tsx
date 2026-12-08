'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Trash2, Trophy, Check, ArrowRight, Sparkles } from 'lucide-react';
import { getWorkouts, saveWorkout } from '@/lib/storage';
import { scanWorkoutFromDataUrl } from '@/lib/scanner';
import {
  ExerciseItem,
  WeightUnit,
  WorkoutLevel,
  WorkoutSession,
  WorkoutType,
} from '@/lib/types';

const WORKOUT_TYPES: WorkoutType[] = ['For Time', 'AMRAP', 'EMOM', 'Strength', 'Other'];
const WORKOUT_LEVELS: WorkoutLevel[] = ['Rx', 'Scaled', 'Rx+'];

function LogWorkoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode');
  const editId = searchParams.get('id');

  const [scanning, setScanning] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [title, setTitle] = useState('אימון חדש');
  const [type, setType] = useState<WorkoutType>('AMRAP');
  const [level, setLevel] = useState<WorkoutLevel>('Rx');
  const [exercises, setExercises] = useState<ExerciseItem[]>([
    { id: 'ex-1', name: 'Back Squat', reps: 5, weight: 100, unit: 'kg' },
  ]);

  const [timeString, setTimeString] = useState('06:30');
  const [roundsCompleted, setRoundsCompleted] = useState('5');
  const [extraReps, setExtraReps] = useState('8');
  const [maxWeight, setMaxWeight] = useState('');
  const [scoreUnit, setScoreUnit] = useState<WeightUnit>('kg');

  const [isPR, setIsPR] = useState(false);
  const [feelingNotes, setFeelingNotes] = useState('');

  useEffect(() => {
    if (editId) {
      const existing = getWorkouts().find((w) => w.id === editId);
      if (existing) {
        setTitle(existing.title);
        setType(existing.type);
        setLevel(existing.level);
        setExercises(existing.exercises);
        setTimeString(existing.score.timeString ?? '');
        setRoundsCompleted(
          existing.score.roundsCompleted !== undefined
            ? String(existing.score.roundsCompleted)
            : ''
        );
        setExtraReps(
          existing.score.extraReps !== undefined ? String(existing.score.extraReps) : ''
        );
        setMaxWeight(
          existing.score.maxWeight !== undefined ? String(existing.score.maxWeight) : ''
        );
        setScoreUnit(existing.score.unit ?? 'kg');
        setIsPR(Boolean(existing.isPR));
        setFeelingNotes(existing.feelingNotes ?? '');
        return;
      }
    }

    if (mode === 'scan') {
      const pending = sessionStorage.getItem('wodsnap_pending_image');
      if (pending) {
        setImagePreview(pending);
        setScanning(true);
        scanWorkoutFromDataUrl(pending)
          .then((draft) => {
            setTitle(draft.title);
            setType(draft.type);
            if (draft.exercises.length > 0) {
              setExercises(draft.exercises);
            }
          })
          .finally(() => {
            setScanning(false);
            sessionStorage.removeItem('wodsnap_pending_image');
          });
      }
    }
  }, [mode, editId]);

  const addExercise = () => {
    setExercises((prev) => [
      ...prev,
      {
        id: `ex-${Date.now()}-${prev.length}`,
        name: '',
        reps: 10,
        unit: scoreUnit,
      },
    ]);
  };

  const updateExercise = (
    id: string,
    field: 'name' | 'reps' | 'weight',
    val: string
  ) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== id) return ex;
        if (field === 'name') return { ...ex, name: val };
        const num = val.trim() === '' ? undefined : Number(val);
        return { ...ex, [field]: Number.isNaN(num) ? undefined : num };
      })
    );
  };

  const removeExercise = (id: string) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== id));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const session: WorkoutSession = {
      id: editId ?? `w-${Date.now()}`,
      title: title.trim(),
      dateISO: new Date().toISOString(),
      type,
      level,
      exercises: exercises.filter((ex) => ex.name.trim().length > 0),
      score: {
        timeString: type === 'For Time' ? timeString.trim() || undefined : undefined,
        roundsCompleted:
          type === 'AMRAP' && roundsCompleted.trim() !== ''
            ? Number(roundsCompleted)
            : undefined,
        extraReps:
          type === 'AMRAP' && extraReps.trim() !== '' ? Number(extraReps) : undefined,
        maxWeight:
          maxWeight.trim() !== '' ? Number(maxWeight) : undefined,
        unit: scoreUnit,
      },
      isPR,
      feelingNotes: feelingNotes.trim() || undefined,
    };

    saveWorkout(session);
    router.push('/');
  };

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-1 text-slate-300 hover:text-white text-sm font-semibold"
        >
          <ArrowRight className="w-4 h-4" />
          <span>חזרה</span>
        </button>
        <h1 className="text-xl font-extrabold text-white">
          {editId ? 'עריכת אימון' : 'תיעוד אימון'}
        </h1>
        <button
          type="submit"
          className="flex items-center gap-1 bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold text-sm px-3.5 py-1.5 rounded-xl transition"
        >
          <Check className="w-4 h-4" />
          <span>שמור</span>
        </button>
      </div>

      {scanning ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <Sparkles className="w-8 h-8 text-sky-400 animate-pulse mx-auto" />
          <p className="font-bold text-white">סורק את התמונה ומחלץ פרטי אימון...</p>
          <p className="text-xs text-slate-400">מזהה תרגילים, חזרות ומשקלים</p>
        </div>
      ) : (
        <>
          {imagePreview && (
            <img
              src={imagePreview}
              alt="לוח אימון שנסרק"
              className="w-full h-44 object-cover rounded-2xl border border-slate-800"
            />
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              שם / כותרת האימון
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="למשל: Fran / AMRAP 15 / Back Squat"
              className="w-full bg-slate-900 border border-slate-800 focus:border-sky-400 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              סוג אימון
            </label>
            <div className="flex flex-wrap gap-2">
              {WORKOUT_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    type === t
                      ? 'bg-sky-400/15 border-sky-400 text-sky-400'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              רמת ביצוע
            </label>
            <div className="flex gap-2">
              {WORKOUT_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                    level === lvl
                      ? 'bg-sky-400/15 border-sky-400 text-sky-400'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">תוצאה סופית</h2>
              <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-800">
                {(['kg', 'lbs'] as WeightUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setScoreUnit(u)}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                      scoreUnit === u
                        ? 'bg-sky-400 text-slate-950'
                        : 'text-slate-400'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            {type === 'For Time' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  זמן סיום (mm:ss)
                </label>
                <input
                  type="text"
                  value={timeString}
                  onChange={(e) => setTimeString(e.target.value)}
                  placeholder="05:42"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
            )}

            {type === 'AMRAP' && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    סיבובים (Rounds)
                  </label>
                  <input
                    type="number"
                    value={roundsCompleted}
                    onChange={(e) => setRoundsCompleted(e.target.value)}
                    placeholder="6"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    חזרות נוספות (+ Reps)
                  </label>
                  <input
                    type="number"
                    value={extraReps}
                    onChange={(e) => setExtraReps(e.target.value)}
                    placeholder="12"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                משקל שיא ({scoreUnit}) — אופציונלי
              </label>
              <input
                type="number"
                value={maxWeight}
                onChange={(e) => setMaxWeight(e.target.value)}
                placeholder="למשל 100"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setIsPR((prev) => !prev)}
              className="flex items-center gap-2 pt-1 text-sm font-bold"
            >
              <Trophy
                className={`w-5 h-5 ${
                  isPR ? 'text-yellow-400' : 'text-slate-500'
                }`}
              />
              <span className={isPR ? 'text-yellow-400' : 'text-slate-300'}>
                סמן כשיא אישי חדש (PR)
              </span>
            </button>
          </section>

          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">
                תרגילים ({exercises.length})
              </h2>
              <button
                type="button"
                onClick={addExercise}
                className="flex items-center gap-1 text-sky-400 text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                <span>הוסף תרגיל</span>
              </button>
            </div>

            {exercises.map((ex, idx) => (
              <div
                key={ex.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-3 space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={ex.name}
                    onChange={(e) => updateExercise(ex.id, 'name', e.target.value)}
                    placeholder={`תרגיל #${idx + 1} (למשל Thrusters)`}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeExercise(ex.id)}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-xl"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={ex.reps ?? ''}
                    onChange={(e) => updateExercise(ex.id, 'reps', e.target.value)}
                    placeholder="חזרות"
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                  <input
                    type="number"
                    value={ex.weight ?? ''}
                    onChange={(e) => updateExercise(ex.id, 'weight', e.target.value)}
                    placeholder={`משקל (${ex.unit ?? scoreUnit})`}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>
            ))}
          </section>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              הערות תחושה
            </label>
            <textarea
              rows={3}
              value={feelingNotes}
              onChange={(e) => setFeelingNotes(e.target.value)}
              placeholder="איך הרגשת באימון?"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold py-3.5 rounded-2xl transition"
          >
            שמור אימון ליומן
          </button>
        </>
      )}
    </form>
  );
}

export default function LogPage() {
  return (
    <Suspense fallback={<div className="text-slate-400 text-sm">טוען...</div>}>
      <LogWorkoutContent />
    </Suspense>
  );
}