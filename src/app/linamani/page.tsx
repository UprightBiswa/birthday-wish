import type { Metadata, Viewport } from 'next';
import AsciiFace from '@/components/sorry/ascii-face';
import BirthdayCountdown from '@/components/sorry/birthday-countdown';
import SinceCounter from '@/components/sorry/since-counter';
import Motivation from '@/components/sorry/motivation';
import QuizDuel from '@/components/sorry/quiz-duel';
import LoveTicTacToe from '@/components/sorry/love-tictactoe';

export const metadata: Metadata = {
  title: 'Sorry, Linamani',
  description: 'Something made just for you. Open it.',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#0a0709' };

// The portrait is drawn only from these words, repeated and drifting across the face.
const WORDS = 'SORRY LINAMANI SORRY BISWAJIT ';

export default function Page() {
  return (
    <main className="theme-marigold grain relative min-h-[100svh] overflow-hidden bg-[#0a0709] px-5 pb-14 text-center text-cream">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="float-up absolute bottom-[-4rem] select-none text-[#ff7a99]/60"
            style={{
              left: `${(i * 37) % 96}%`,
              fontSize: `${14 + (i % 4) * 6}px`,
              ['--d' as string]: `${8 + (i % 5) * 2}s`,
              ['--delay' as string]: `${(i * 1.3) % 9}s`,
            }}
          >
            {i % 3 === 0 ? 'sorry' : '♥'}
          </span>
        ))}
      </div>
      {/* ---------- FULL-SCREEN FACE ---------- */}
      <section className="absolute inset-x-0 top-0 flex h-[100svh] items-center justify-center">
        <AsciiFace src="/linamani/linamani.png" words={WORDS} className="w-full" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0a0709] to-transparent" />
      </section>
      <div className="pointer-events-none relative flex min-h-[100svh] flex-col items-center justify-between pb-10 pt-8">
        <p className="text-[11px] uppercase tracking-[0.35em] text-gold/80">For Linamani</p>
        <div>
          <h1 className="font-display text-7xl leading-[0.95] sm:text-8xl">
            I&apos;m <span className="italic text-gold">sorry.</span>
          </h1>
          <p className="mt-3 text-xs text-cream/45">tap or drag over her face &middot; scroll down</p>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-sm space-y-5 text-[15.5px] leading-relaxed text-cream/70">
        <p>Look closely: your whole face is made of one word. I&apos;m sorry, Linamani, for the hurt, and for every time I should have listened better.</p>
        <p>I could write it a hundred times and the screen would still run out before I did. So instead I made you something you can touch, play and come back to.</p>
        <p>You said you want to remain a classic in a world full of trends. You already are. Stay exactly who you are.</p>
      </div>
      <p className="mt-10 font-hand text-4xl text-gold">Biswajit Das</p>

      <section className="relative mt-20">
        <p className="text-[11px] uppercase tracking-[0.35em] text-gold/80">The day we met</p>
        <h2 className="mt-3 font-display text-4xl leading-none">
          13 December <span className="italic text-gold">2026</span>
        </h2>
        <p className="mx-auto mb-7 mt-4 max-w-xs text-sm text-cream/55">
          That was the first time. This is how long I have been lucky to know you.
        </p>
        <SinceCounter from="2026-12-13T00:00:00" />
      </section>

      <section className="relative mt-24">
        <p className="text-[11px] uppercase tracking-[0.35em] text-gold/80">Your day, 2 September</p>
        <h2 className="mt-3 font-display text-4xl leading-none">
          Born in <span className="italic text-gold">1999.</span>
        </h2>
        <p className="mx-auto mb-7 mt-4 max-w-xs text-sm text-cream/55">
          The world got a little kinder on 2 September 1999. Counting down to the next one:
        </p>
        <BirthdayCountdown />
      </section>

      <section className="relative mt-24">
        <p className="text-[11px] uppercase tracking-[0.35em] text-gold/80">For your preparation</p>
        <h2 className="mt-3 font-display text-4xl leading-none">
          Your government job <span className="italic text-gold">is coming.</span>
        </h2>
        <p className="mx-auto mb-8 mt-4 max-w-xs text-sm text-cream/55">
          You are putting in the hours. I just want you to know someone sees it, and is rooting for you every single day.
        </p>
        <Motivation />
      </section>

      <section className="relative mt-24">
        <p className="text-[11px] uppercase tracking-[0.35em] text-gold/80">Practice together</p>
        <h2 className="mt-3 font-display text-4xl leading-none">
          Quiz <span className="italic text-gold">duel.</span>
        </h2>
        <p className="mx-auto mb-8 mt-4 max-w-xs text-sm text-cream/55">
          Ten general-awareness questions. Pass the phone, take turns, and see who wins.
        </p>
        <QuizDuel />
      </section>

      <section className="relative mt-24">
        <p className="text-[11px] uppercase tracking-[0.35em] text-gold/80">Play with me</p>
        <h2 className="mt-3 font-display text-4xl leading-none">
          One game, <span className="italic text-gold">two of us.</span>
        </h2>
        <p className="mx-auto mb-8 mt-4 max-w-xs text-sm text-cream/55">
          Hearts are yours, stars are mine. Pass the phone and take turns.
        </p>
        <LoveTicTacToe />
      </section>

      <p className="mt-20 text-xs text-cream/30">made with love, by Biswajit</p>
    </main>
  );
}
