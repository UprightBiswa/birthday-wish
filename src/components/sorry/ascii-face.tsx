"use client";

import { useEffect, useRef, useState } from 'react';

type Props = {
  src: string;
  /** the words the picture is made of; they repeat and drift across the face */
  words: string;
  className?: string;
};

type Cell = { ch: number; r: number; g: number; b: number; lum: number };

/** the part of the photo we keep: her face and shoulders (fractions of the image) */
const CROP = { x: 0.24, y: 0.24, w: 0.56, h: 0.5 };
const FACE_Y = 0.4; // where her face sits in the photo (fraction of height)

const GLITCH = '#%&@$*+=?/\\<>01';

/**
 * Draws a photo using only letters (word art): the picture itself is never shown,
 * every pixel is a letter of `words`, tinted with the photo's own colour.
 * Reveal: rows resolve from glitch characters into the real text, then it shimmers,
 * the words slowly flow, and the letters near a finger/cursor swell up.
 */
export default function AsciiFace({ src, words, className }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const text = words.replace(/\s+/g, ' ');
    const still = new URLSearchParams(window.location.search).has('still');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let alive = true;
    let cells: Cell[] = [];
    let cols = 0;
    let rows = 0;
    let cw = 0;
    let chh = 0;
    let dpr = 1;
    const pointer = { x: -999, y: -999, on: false };
    let start = 0;
    let img: HTMLImageElement | null = null;
    let faceRel = 0.4;

    const build = () => {
      if (!img) return;
      // face + shoulders crop, as wide as the screen allows (but never taller than the screen)
      const avail = wrap.clientWidth;
      const ratio = (CROP.h * img.naturalHeight) / (CROP.w * img.naturalWidth);
      const width = Math.min(avail, (window.innerHeight * 0.92) / ratio, 760);
      faceRel = 0.4;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cols = width < 380 ? 96 : width < 560 ? 116 : 150;
      cw = width / cols;
      chh = cw * 1.85; // monospace glyphs are taller than wide
      rows = Math.round((width * ratio) / chh);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(rows * chh * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${rows * chh}px`;

      const off = document.createElement('canvas');
      off.width = cols;
      off.height = rows;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return;
      octx.drawImage(img, CROP.x * img.naturalWidth, CROP.y * img.naturalHeight, CROP.w * img.naturalWidth, CROP.h * img.naturalHeight, 0, 0, cols, rows);
      const data = octx.getImageData(0, 0, cols, rows).data;
      cells = [];
      for (let i = 0; i < cols * rows; i++) {
        let r = data[i * 4];
        let g = data[i * 4 + 1];
        let b = data[i * 4 + 2];
        const raw = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const lum = Math.pow(Math.min(1, Math.max(0, (raw - 0.08) / 0.62)), 1.4);
        // lift the colours a little so they glow on the dark background
        const k = 1.25;
        r = Math.min(255, r * k + 18);
        g = Math.min(255, g * k + 18);
        b = Math.min(255, b * k + 18);
        cells.push({ ch: i, r, g, b, lum });
      }
    };

    const draw = (now: number) => {
      if (!alive) return;
      if (!start) start = now;
      const t = still ? 6 : (now - start) / 1000;
      const revealRows = reduceMotion ? rows + 10 : (t / 3.6) * (rows + 10); // top to bottom sweep
      const flow = Math.floor(t * 4); // words drift sideways

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cols * cw, rows * chh);
      ctx.textBaseline = 'top';
      ctx.textAlign = 'center';

      // heartbeat pulse + a bright scan band that sweeps down the face again and again
      const beat = reduceMotion ? 0 : Math.pow(Math.max(0, Math.sin(t * 2.6)), 10) * 0.3;
      const bandY = ((t * 0.22) % 1.4) * rows - rows * 0.1;
      const extra = (_x: number, y: number) => {
        if (reduceMotion) return 0;
        const d = (y - bandY) / (rows * 0.05);
        return beat + Math.exp(-d * d) * 0.55;
      };

      for (let y = 0; y < rows; y++) {
        const settle = revealRows - y; // >10 = fully revealed
        if (settle <= 0) continue;
        const rowFade = Math.min(1, settle / 10);
        for (let x = 0; x < cols; x++) {
          const c = cells[y * cols + x];
          // soft mask: an ellipse on her head plus one on her shoulders, so the decorations behind her fade out
          const nx = x / cols;
          const ny = y / rows;
          const head = Math.sqrt(((nx - 0.5) / 0.27) ** 2 + ((ny - 0.24) / 0.27) ** 2);
          const body = Math.sqrt(((nx - 0.5) / 0.5) ** 2 + ((ny - 0.82) / 0.36) ** 2);
          const vig = Math.max(Math.pow(Math.max(0, 1 - head), 0.8), 0.75 * Math.pow(Math.max(0, 1 - body), 1.1));
          // dark pixels become faint, bright/skin pixels become strong
          const bright = 0.1 + c.lum * 1.1;
          // diagonal shimmer
          const wave = reduceMotion ? 0 : Math.sin(x * 0.18 + y * 0.12 - t * 2.2) * 0.14;
          let a = (bright + wave) * (0.12 + vig * 0.88) * rowFade + extra(x, y) * vig;

          // pointer swell
          let size = cw * 1.55;
          if (pointer.on) {
            const px = (x + 0.5) * cw - pointer.x;
            const py = (y + 0.5) * chh - pointer.y;
            const d = Math.sqrt(px * px + py * py);
            if (d < 70) {
              const s = 1 - d / 70;
              size *= 1 + s * 1.3;
              a += s * 0.5;
            }
          }
          if (a < 0.05) continue;

          let glyph: string;
          if (settle < 10 && !reduceMotion) {
            glyph = GLITCH[(x * 7 + y * 13 + Math.floor(t * 20)) % GLITCH.length];
          } else {
            glyph = text[(y * cols + x + flow) % text.length];
          }
          if (glyph === ' ') glyph = '·';

          ctx.font = `${Math.round(size)}px ui-monospace, Menlo, Consolas, monospace`;
          ctx.fillStyle = `rgba(${c.r | 0},${c.g | 0},${c.b | 0},${Math.min(1, a)})`;
          ctx.fillText(glyph, (x + 0.5) * cw, y * chh);
        }
      }
      if (!still && (!reduceMotion || t < 0.1)) raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.on = true;
    };
    const onLeave = () => (pointer.on = false);

    const image = new Image();
    image.onload = () => {
      img = image;
      build();
      setReady(true);
      raf = requestAnimationFrame(draw);
    };
    image.src = src;

    const ro = new ResizeObserver(() => {
      build();
      if (reduceMotion || still) requestAnimationFrame(draw);
    });
    ro.observe(wrap);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointerup', onLeave);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerup', onLeave);
    };
  }, [src, words]);

  return (
    <div ref={wrapRef} className={className}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="A portrait of Linamani drawn entirely out of the word sorry"
        className={`mx-auto block touch-pan-y transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
