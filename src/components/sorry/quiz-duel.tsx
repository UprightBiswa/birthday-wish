"use client";

import { useState } from 'react';

type Q = { q: string; options: string[]; answer: number };

// General-awareness style questions, in the spirit of government job exams.
const QUESTIONS: Q[] = [
  { q: 'Who was the first President of India?', options: ['Rajendra Prasad', 'S. Radhakrishnan', 'Zakir Husain', 'V. V. Giri'], answer: 0 },
  { q: 'Which Article of the Constitution abolishes untouchability?', options: ['Article 14', 'Article 17', 'Article 21', 'Article 32'], answer: 1 },
  { q: 'In which year did India become a Republic?', options: ['1947', '1949', '1950', '1952'], answer: 2 },
  { q: 'What is the longest tributary of the Ganga?', options: ['Gandak', 'Kosi', 'Son', 'Yamuna'], answer: 3 },
  { q: 'Who wrote "The Discovery of India"?', options: ['Jawaharlal Nehru', 'M. K. Gandhi', 'B. R. Ambedkar', 'Rabindranath Tagore'], answer: 0 },
  { q: 'Where is the headquarters of the Reserve Bank of India?', options: ['New Delhi', 'Kolkata', 'Mumbai', 'Chennai'], answer: 2 },
  { q: 'What is 15% of 200?', options: ['20', '25', '30', '35'], answer: 2 },
  { q: 'Chemical symbol of sodium?', options: ['So', 'Na', 'Sd', 'S'], answer: 1 },
  { q: 'How many fundamental rights does the Constitution give today?', options: ['Five', 'Six', 'Seven', 'Eight'], answer: 1 },
  { q: 'Which planet is the largest in our solar system?', options: ['Saturn', 'Neptune', 'Jupiter', 'Earth'], answer: 2 },
];

const NAMES = ['Linamani', 'Biswajit'] as const;

/** Pass the phone: turns alternate. Highest score wins, but the message says we both do. */
export default function QuizDuel() {
  const [i, setI] = useState(0);
  const [score, setScore] = useState([0, 0]);
  const [picked, setPicked] = useState<number | null>(null);

  const done = i >= QUESTIONS.length;
  const player = i % 2;
  const q = QUESTIONS[i];

  const pick = (n: number) => {
    if (picked !== null) return;
    setPicked(n);
    if (n === q.answer) setScore((s) => s.map((v, k) => (k === player ? v + 1 : v)));
    setTimeout(() => {
      setPicked(null);
      setI((v) => v + 1);
    }, 1100);
  };

  const reset = () => {
    setI(0);
    setScore([0, 0]);
    setPicked(null);
  };

  if (done) {
    const [a, b] = score;
    const verdict = a === b ? "A tie. Perfect, that's how we like it." : `${NAMES[a > b ? 0 : 1]} wins this round.`;
    return (
      <div className="mx-auto max-w-xs">
        <p className="font-display text-5xl text-gold">
          {a} : {b}
        </p>
        <p className="mt-3 font-display text-2xl italic">{verdict}</p>
        <p className="mt-3 text-sm text-cream/55">Every question you learn today is one less in the real exam.</p>
        <button type="button" onClick={reset} className="mt-6 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-night active:scale-95">
          Play again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-sm text-left">
      <div className="mb-4 flex items-center justify-between text-sm">
        <span className={player === 0 ? 'text-[#ff9ab3]' : 'text-cream/40'}>♥ Linamani {score[0]}</span>
        <span className="text-cream/40">
          {i + 1}/{QUESTIONS.length}
        </span>
        <span className={player === 1 ? 'text-gold' : 'text-cream/40'}>Biswajit {score[1]} ✦</span>
      </div>
      <p className="mb-1 text-[11px] uppercase tracking-[0.3em] text-gold/70">{NAMES[player]}&apos;s turn</p>
      <p className="font-display text-3xl leading-tight">{q.q}</p>
      <div className="mt-5 grid gap-2">
        {q.options.map((o, n) => {
          const state =
            picked === null ? '' : n === q.answer ? 'border-emerald-400 bg-emerald-400/15' : n === picked ? 'border-rose-400 bg-rose-400/15' : 'opacity-50';
          return (
            <button
              key={o}
              type="button"
              onClick={() => pick(n)}
              className={`rounded-xl border border-cream/15 bg-cream/[0.04] px-4 py-3 text-left text-[15px] transition-all active:scale-[0.98] ${state}`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}
