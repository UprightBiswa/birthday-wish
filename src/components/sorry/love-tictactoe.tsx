"use client";

import { useState } from 'react';
import Confetti from 'react-confetti';
import { useWindowSize } from '@/hooks/use-window-size';

type Mark = 'L' | 'B' | null; // L = Linamani (heart), B = Biswajit (star)

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const GLYPH = { L: '♥', B: '✦' } as const;

function winnerOf(b: Mark[]) {
  for (const l of LINES) {
    const [a, c, d] = l;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { who: b[a] as 'L' | 'B', line: l };
  }
  return null;
}

/** Two players, one screen: hearts (Linamani) vs stars (Biswajit). Every round fills the "us" meter. */
export default function LoveTicTacToe() {
  const [board, setBoard] = useState<Mark[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'L' | 'B'>('L');
  const [score, setScore] = useState({ L: 0, B: 0, draw: 0 });
  const [boom, setBoom] = useState(0);
  const { width, height } = useWindowSize();

  const win = winnerOf(board);
  const full = board.every(Boolean);
  const over = !!win || full;
  const rounds = score.L + score.B + score.draw;

  const play = (i: number) => {
    if (board[i] || over) return;
    const next = board.slice();
    next[i] = turn;
    setBoard(next);
    const w = winnerOf(next);
    if (w) {
      setScore((s) => ({ ...s, [w.who]: s[w.who] + 1 }));
      setBoom((n) => n + 1);
    } else if (next.every(Boolean)) {
      setScore((s) => ({ ...s, draw: s.draw + 1 }));
    } else {
      setTurn(turn === 'L' ? 'B' : 'L');
    }
  };

  const again = () => {
    setBoard(Array(9).fill(null));
    setTurn(win ? (win.who === 'L' ? 'B' : 'L') : turn === 'L' ? 'B' : 'L');
  };

  const status = win
    ? win.who === 'L'
      ? 'Linamani wins ♥'
      : 'Biswajit wins ✦'
    : full
      ? "It's a draw. We're always even."
      : turn === 'L'
        ? "Linamani's turn ♥"
        : "Biswajit's turn ✦";

  const meter = Math.min(100, rounds * 20);

  return (
    <div className="mx-auto w-full max-w-xs">
      {boom > 0 && width > 0 && (
        <Confetti
          key={boom}
          width={width}
          height={height}
          numberOfPieces={160}
          recycle={false}
          colors={['#f5b82e', '#e8456e', '#fff1e0', '#ff9ab3']}
          style={{ position: 'fixed', inset: 0, zIndex: 70, pointerEvents: 'none' }}
        />
      )}

      <div className="mb-4 flex items-center justify-between text-sm">
        <span className="text-[#ff9ab3]">♥ Linamani {score.L}</span>
        <span className="text-cream/40">draws {score.draw}</span>
        <span className="text-gold">Biswajit {score.B} ✦</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {board.map((m, i) => {
          const hot = win?.line.includes(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => play(i)}
              aria-label={`square ${i + 1}${m ? ', ' + (m === 'L' ? 'heart' : 'star') : ''}`}
              className={`flex aspect-square items-center justify-center rounded-2xl border text-5xl transition-all active:scale-95 ${
                hot ? 'scale-105 border-gold bg-gold/15' : 'border-cream/10 bg-cream/[0.04] hover:bg-cream/10'
              } ${m === 'L' ? 'text-[#ff7a99]' : 'text-gold'}`}
            >
              {m && <span className="inline-block animate-[pop_.3s_ease-out]">{GLYPH[m]}</span>}
            </button>
          );
        })}
      </div>

      <p className="mt-5 font-display text-2xl italic text-cream">{status}</p>
      {over && (
        <button
          type="button"
          onClick={again}
          className="mt-4 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-night active:scale-95"
        >
          Play again
        </button>
      )}

      <div className="mt-8">
        <div className="h-2 overflow-hidden rounded-full bg-cream/10">
          <div className="h-full rounded-full bg-gradient-to-r from-[#e8456e] to-gold transition-all duration-700" style={{ width: `${meter}%` }} />
        </div>
        <p className="mt-2 text-xs text-cream/45">
          {meter >= 100 ? 'Us: 100%. Thank you for playing with me ♥' : `Every round we play together fills this up (${rounds}/5)`}
        </p>
      </div>
    </div>
  );
}
