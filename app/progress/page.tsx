'use client';

import React, { useEffect, useState } from 'react';
import { Trophy, Target, Plus, TrendingUp } from 'lucide-react';
import { getGoals, getWorkouts, saveGoals } from '@/lib/storage';
import { PersonalGoal, WorkoutSession } from '@/lib/types';

function calcProgressPercent(goal: PersonalGoal): number {
  if (goal.lowerIsBetter) {
    if (goal.currentValue <= goal.targetValue) return 100;
    const startBaseline = goal.targetValue * 1.3;
    const ratio =
      (startBaseline - goal.currentValue) / (startBaseline - goal.targetValue);
    return Math.max(5, Math.min(100, Math.round(ratio * 100)));
  }

  if (goal.targetValue <= 0) return 0;
  return Math.max(
    0,
    Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100))
  );
}

export default function ProgressPage() {
  const [goals, setGoals] = useState<PersonalGoal[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCurrent, setNewCurrent] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newUnit, setNewUnit] = useState('kg');

  useEffect(() => {
    setGoals(getGoals());
    setWorkouts(getWorkouts());
  }, []);

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const currentNum = Number(newCurrent);
    const targetNum = Number(newTarget);
    if (!newName.trim() || Number.isNaN(currentNum) || Number.isNaN(targetNum)) {
      return;
    }

    const created: PersonalGoal = {
      id: `g-${Date.now()}`,
      targetKey: newName.trim(),
      displayName: newName.trim(),
      category: 'Lift',
      currentValue: currentNum,
      targetValue: targetNum,
      unit: newUnit.trim() || 'kg',
    };

    const updated = [created, ...goals];
    setGoals(updated);
    saveGoals(updated);

    setNewName('');
    setNewCurrent('');
    setNewTarget('');
    setShowAddForm(false);
  };

  const handleStepProgress = (goalId: string, delta: number) => {
    const updated = goals.map((g) => {
      if (g.id !== goalId) return g;
      const nextVal = g.lowerIsBetter
        ? Math.max(1, g.currentValue - delta)
        : Math.max(0, g.currentValue + delta);
      return { ...g, currentValue: nextVal };
    });
    setGoals(updated);
    saveGoals(updated);
  };

  const prWorkouts = workouts.filter((w) => w.isPR);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">
            התקדמות ויעדים
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            מעקב שיאים אישיים (PRs) ומד התקדמות ליעדים
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="flex items-center gap-1 bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold text-xs px-3 py-2 rounded-xl transition"
        >
          <Plus className="w-4 h-4" />
          <span>יעד חדש</span>
        </button>
      </header>

      {showAddForm && (
        <form
          onSubmit={handleAddGoal}
          className="bg-slate-900 border border-sky-500/40 rounded-2xl p-4 space-y-3"
        >
          <h2 className="text-sm font-bold text-white">הוספת יעד אישי</h2>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="שם תרגיל או אימון (למשל: Deadlift 1RM)"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
            required
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              value={newCurrent}
              onChange={(e) => setNewCurrent(e.target.value)}
              placeholder="נוכחי"
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
              required
            />
            <input
              type="number"
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value)}
              placeholder="יעד"
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
              required
            />
            <input
              type="text"
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value)}
              placeholder="יחידה (kg)"
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-sky-400 text-slate-950 font-extrabold text-sm py-2.5 rounded-xl"
          >
            שמור יעד
          </button>
        </form>
      )}

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-sky-400" />
          <h2 className="text-base font-bold text-white">יעדים פעילים</h2>
        </div>

        <div className="space-y-3">
          {goals.map((goal) => {
            const pct = calcProgressPercent(goal);
            return (
              <div
                key={goal.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-white">
                      {goal.displayName}
                    </h3>
                    <p className="text-xs text-slate-400">
                      נוכחי: {goal.currentValue} {goal.unit} • יעד:{' '}
                      {goal.targetValue} {goal.unit}
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-sky-400">
                    {pct}%
                  </span>
                </div>

                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-sky-400 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-500">
                    עדכון מהיר:
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleStepProgress(goal.id, 2.5)}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-2.5 py-1 rounded-lg"
                    >
                      {goal.lowerIsBetter ? '-2.5' : '+2.5'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepProgress(goal.id, 5)}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-2.5 py-1 rounded-lg"
                    >
                      {goal.lowerIsBetter ? '-5' : '+5'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-yellow-400" />
          <h2 className="text-base font-bold text-white">
            שיאים אישיים שנרשמו ({prWorkouts.length})
          </h2>
        </div>

        {prWorkouts.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-xs text-slate-400">
            עדיין לא סומנו שיאים אישיים ביומן. סמן "PR" במסך תיעוד אימון.
          </div>
        ) : (
          <div className="space-y-2.5">
            {prWorkouts.map((w) => (
              <div
                key={w.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-sm text-white">{w.title}</div>
                  <div className="text-xs text-slate-400">
                    {w.type} • {w.level}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-yellow-400 font-extrabold text-sm">
                  <TrendingUp className="w-4 h-4" />
                  <span>
                    {w.score.timeString ??
                      (w.score.maxWeight
                        ? `${w.score.maxWeight} ${w.score.unit ?? 'kg'}`
                        : 'PR')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
