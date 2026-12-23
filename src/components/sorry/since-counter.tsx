"use client";

import { useEffect, useState } from 'react';

/** Live "time since we first met" counter. `from` is local time. */
export default function SinceCounter({ from }: { from: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now === null) return <div className="h-20" />;

  const s = Math.max(0, Math.floor((now - new Date(from).getTime()) / 1000));
  const parts: [number, string][] = [
    [Math.floor(s / 86400), 'days'],
    [Math.floor(s / 3600) % 24, 'hours'],
    [Math.floor(s / 60) % 60, 'min'],
    [s % 60, 'sec'],
  ];
  return (
    <div className="mx-auto flex max-w-xs justify-center gap-3">
      {parts.map(([n, label]) => (
        <div key={label} className="flex-1 rounded-2xl border border-cream/10 bg-cream/[0.04] py-3">
          <p className="font-display text-4xl tabular-nums text-gold">{n}</p>
          <p className="text-[10px] uppercase tracking-widest text-cream/45">{label}</p>
        </div>
      ))}
    </div>
  );
}
