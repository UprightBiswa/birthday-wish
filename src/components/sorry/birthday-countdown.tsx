"use client";

import { useEffect, useState } from 'react';

const BORN = { year: 1999, month: 9, day: 2 };

/** Age now and days until the next 2 September. */
export default function BirthdayCountdown() {
  const [info, setInfo] = useState<{ age: number; days: number; today: boolean } | null>(null);
  useEffect(() => {
    const now = new Date();
    const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let next = new Date(now.getFullYear(), BORN.month - 1, BORN.day);
    const today = +next === +today0;
    if (next < today0) next = new Date(now.getFullYear() + 1, BORN.month - 1, BORN.day);
    setInfo({
      age: next.getFullYear() - BORN.year - (today ? 0 : 1),
      days: Math.round((+next - +today0) / 86_400_000),
      today,
    });
  }, []);
  if (!info) return <div className="h-24" />;
  return (
    <div className="mx-auto flex max-w-xs gap-3">
      <div className="flex-1 rounded-2xl border border-cream/10 bg-cream/[0.04] py-4">
        <p className="font-display text-5xl text-gold">{info.age}</p>
        <p className="text-[10px] uppercase tracking-widest text-cream/45">years young</p>
      </div>
      <div className="flex-1 rounded-2xl border border-cream/10 bg-cream/[0.04] py-4">
        <p className="font-display text-5xl text-gold">{info.today ? '🎂' : info.days}</p>
        <p className="text-[10px] uppercase tracking-widest text-cream/45">{info.today ? 'happy birthday' : 'days to go'}</p>
      </div>
    </div>
  );
}
