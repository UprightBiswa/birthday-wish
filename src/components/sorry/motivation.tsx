"use client";

import { useEffect, useState } from 'react';

const DOSES = [
  'Slow progress is still progress. One more chapter today.',
  'The exam only asks what you have revised. So revise a little, every day.',
  'Bad mock test? Good. That is a mistake you will not make in the hall.',
  'Rest is part of the plan. Sleep, water, a walk, then back to it.',
  'Somewhere there is a desk with your name on it. Keep walking toward it.',
  'You do not need to be perfect. You need to be consistent.',
  'On the days you do not feel like it, ten minutes still counts.',
  'I believe in you. Not as a line, as a fact.',
];

const GOALS = ['Revise one topic', 'Solve 20 questions', 'Read the news / current affairs', 'One mock or previous-year paper', 'Sleep on time'];

/** A small daily companion for exam prep: rotating encouragement and a checklist that resets each day. */
export default function Motivation() {
  const [dose, setDose] = useState(0);
  const [done, setDone] = useState<boolean[]>(GOALS.map(() => false));
  const [key, setKey] = useState('');

  useEffect(() => {
    const day = new Date().toDateString();
    const k = `linamani-goals-${day}`;
    setKey(k);
    try {
      const saved = JSON.parse(localStorage.getItem(k) ?? 'null');
      if (Array.isArray(saved) && saved.length === GOALS.length) setDone(saved);
    } catch {}
    setDose(new Date().getDate() % DOSES.length);
  }, []);

  const toggle = (n: number) => {
    const next = done.map((v, i) => (i === n ? !v : v));
    setDone(next);
    if (key) localStorage.setItem(key, JSON.stringify(next));
  };

  const count = done.filter(Boolean).length;

  return (
    <div className="mx-auto max-w-sm text-left">
      <div className="rounded-3xl border border-gold/25 bg-gold/[0.06] p-6">
        <p className="text-[11px] uppercase tracking-[0.3em] text-gold/80">Today&apos;s dose</p>
        <p className="mt-3 font-display text-3xl leading-snug">{DOSES[dose]}</p>
        <button
          type="button"
          onClick={() => setDose((d) => (d + 1) % DOSES.length)}
          className="mt-5 rounded-full border border-gold/40 px-5 py-2 text-sm text-gold active:scale-95"
        >
          Another one
        </button>
      </div>

      <p className="mb-3 mt-10 text-[11px] uppercase tracking-[0.3em] text-gold/80">
        Today&apos;s plan &middot; {count}/{GOALS.length}
      </p>
      <div className="grid gap-2">
        {GOALS.map((g, n) => (
          <button
            key={g}
            type="button"
            onClick={() => toggle(n)}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-[15px] transition-all active:scale-[0.98] ${
              done[n] ? 'border-emerald-400/50 bg-emerald-400/10 text-cream/60 line-through' : 'border-cream/15 bg-cream/[0.04]'
            }`}
          >
            <span className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${done[n] ? 'border-emerald-400 bg-emerald-400 text-night' : 'border-cream/30'}`}>
              {done[n] ? '✓' : ''}
            </span>
            {g}
          </button>
        ))}
      </div>
      {count === GOALS.length && <p className="mt-4 text-center font-display text-2xl italic text-gold">All done. Proud of you ♥</p>}
    </div>
  );
}
