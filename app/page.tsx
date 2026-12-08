'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Image as ImageIcon, Flame, Trophy, Plus } from 'lucide-react';
import { getWorkouts } from '@/lib/storage';
import { WorkoutSession } from '@/lib/types';

export default function HomePage() {
  const router = useRouter();
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setWorkouts(getWorkouts());
  }, []);

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      sessionStorage.setItem('wodsnap_pending_image', dataUrl);
      router.push('/log?mode=scan');
    };
    reader.readAsDataURL(file);
  };

  const sevenDaysAgo = Date.now() - 7 * 86400000;
  const recentWeek = workouts.filter(
    (w) => new Date(w.dateISO).getTime() >= sevenDaysAgo
  );
  const prsCount = recentWeek.filter((w) => w.isPR).length;

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            WODSnap
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            צלם לוח אימון או העלה צילום מסך ותעד תוך שניות
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push('/log?mode=manual')}
          className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-bold px-3 py-2 rounded-xl transition"
        >
          <Plus className="w-4 h-4" />
          <span>ידני</span>
        </button>
      </header>

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-slate-200">
            סיכום 7 ימים אחרונים
          </span>
          <Flame className="w-5 h-5 text-orange-500" />
        </div>
        <div className="grid grid-cols-3 divide-x divide-x-reverse divide-slate-800 text-center">
          <div>
            <div className="text-2xl font-extrabold text-white">
              {recentWeek.length}
            </div>
            <div className="text-xs text-slate-400">אימונים</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-sky-400">
              {prsCount}
            </div>
            <div className="text-xs text-slate-400">שיאים (PRs)</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-emerald-400">
              {workouts.length}
            </div>
            <div className="text-xs text-slate-400">סה״כ ביומן</div>
          </div>
        </div>
      </section>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelected}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelected}
        className="hidden"
      />

      <section className="space-y-3">
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          className="w-full flex items-center gap-4 bg-sky-400 hover:bg-sky-300 active:scale-[0.99] text-slate-950 p-4 rounded-2xl transition shadow-lg shadow-sky-500/10 text-right"
        >
          <div className="bg-slate-950/15 p-3 rounded-xl">
            <Camera className="w-7 h-7 text-slate-950" />
          </div>
          <div>
            <div className="font-extrabold text-base">
              צלם לוח אימון (Whiteboard)
            </div>
            <div className="text-xs text-slate-900 font-medium">
              פתיחת מצלמה לזיהוי אוטומטי של WOD ומשקלים
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2.5 bg-slate-900 hover:bg-slate-800 border border-sky-500/40 text-sky-400 font-bold text-sm py-3.5 px-4 rounded-2xl transition"
        >
          <ImageIcon className="w-5 h-5" />
          <span>העלה צילום מסך של אימון מהגלריה</span>
        </button>
      </section>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold text-white">אימונים אחרונים</h2>
          <span className="text-xs text-slate-500">{workouts.length} רשומות</span>
        </div>

        <div className="space-y-3">
          {workouts.map((w) => (
            <div
              key={w.id}
              onClick={() => router.push(`/log?id=${w.id}`)}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 cursor-pointer transition"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="bg-slate-800 text-sky-400 text-[11px] font-bold px-2 py-0.5 rounded-md">
                    {w.type}
                  </span>
                  <span className="bg-slate-800 text-slate-300 text-[11px] font-bold px-2 py-0.5 rounded-md">
                    {w.level}
                  </span>
                  {w.isPR && (
                    <span className="flex items-center gap-1 bg-yellow-400/15 text-yellow-400 text-[11px] font-extrabold px-2 py-0.5 rounded-md">
                      <Trophy className="w-3 h-3" /> PR
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-500">
                  {new Date(w.dateISO).toLocaleDateString('he-IL', {
                    day: '2-digit',
                    month: '2-digit',
                  })}
                </span>
              </div>

              <h3 className="font-bold text-base text-white mb-2">{w.title}</h3>

              <div className="flex items-center justify-between text-xs">
                <span className="text-emerald-400 font-bold text-sm">
                  {w.type === 'For Time' && w.score.timeString
                    ? `זמן: ${w.score.timeString}`
                    : w.type === 'AMRAP' && w.score.roundsCompleted !== undefined
                    ? `${w.score.roundsCompleted} Rounds${
                        w.score.extraReps ? ` + ${w.score.extraReps} reps` : ''
                      }`
                    : w.score.maxWeight
                    ? `${w.score.maxWeight} ${w.score.unit ?? 'kg'}`
                    : 'תוצאה שמורה'}
                </span>
                <span className="text-slate-400">
                  {w.exercises.length} תרגילים
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
