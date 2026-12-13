'use client';

import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

const LETTERS = 'FERNWEH'.split('');
const SUBTITLE = 'Explore the North';

// Mountain ridge silhouette (viewBox 0 0 1000 300), a stylised Nanga Parbat skyline.
const RIDGE =
  'M0 300 L0 230 L70 200 L120 215 L190 160 L240 185 L300 120 L345 150 L400 95 L450 130 ' +
  'L520 40 L560 75 L600 55 L650 110 L700 85 L760 140 L820 120 L880 175 L940 160 L1000 190 L1000 300 Z';
const RIDGE_LINE =
  'M0 230 L70 200 L120 215 L190 160 L240 185 L300 120 L345 150 L400 95 L450 130 ' +
  'L520 40 L560 75 L600 55 L650 110 L700 85 L760 140 L820 120 L880 175 L940 160 L1000 190';
const SNOW = 'M486 85 L520 40 L560 75 L600 55 L628 82 L600 74 L572 92 L548 80 L520 96 L500 84 Z';

const MIN_MS = 1800; // let the intro breathe even on a fast connection
const MAX_MS = 7000; // never block longer than this

/**
 * Loading screen:
 *  1. the mountain ridge draws itself, the snow cap and the fill fade in;
 *  2. FERNWEH letters rise one by one, the subtitle follows;
 *  3. a counter shows real progress of the hero layers (home page) or time elsewhere;
 *  4. exit: the screen lifts away with a mountain-shaped bottom edge. `fernweh:reveal`
 *     fires as it starts lifting (the hero intro begins), `fernweh:loaded` when gone.
 */
export default function LoadingScreen() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useGSAP(() => {
    const root = rootRef.current;
    if (!root) return;
    const q = gsap.utils.selector(root);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    const hasHero = !!document.querySelector('[data-hero-scene]');
    const counter = root.querySelector<HTMLElement>('[data-count]');
    const line = root.querySelector<SVGPathElement>('[data-ridge-line]');
    const progress = { shown: 0 };
    let finished = false;

    const reveal = () => {
      window.__fernwehRevealing = true;
      window.dispatchEvent(new Event('fernweh:reveal'));
    };
    const finish = () => {
      window.__fernwehLoaded = true;
      window.dispatchEvent(new Event('fernweh:loaded'));
      setDone(true);
    };

    // ---- Intro ----
    // Start states are also set inline in the markup, so nothing flashes before hydration.
    // The ridge path uses pathLength=1, so a dash of 1 hides / reveals the whole line.
    if (line) gsap.set(line, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(q('[data-ridge-fill], [data-snow]'), { opacity: 0 });
    // The inline translateY(110%) is read by GSAP as pixel `y`; reset it and use yPercent.
    gsap.set(q('[data-letter]'), { y: 0, yPercent: 110 });
    gsap.set(q('[data-sub], [data-meta]'), { opacity: 0, y: 12 });

    const intro = gsap.timeline();
    if (line) intro.to(line, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0);
    intro
      .to(q('[data-ridge-fill]'), { opacity: 1, duration: 0.8, ease: 'power1.out' }, 0.9)
      .to(q('[data-snow]'), { opacity: 1, duration: 0.6, ease: 'power1.out' }, 1.2)
      .to(q('[data-letter]'), { yPercent: 0, duration: 0.8, ease: 'power4.out', stagger: 0.06 }, 0.5)
      .to(q('[data-sub]'), { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 1.1)
      .to(q('[data-meta]'), { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 1.2);
    if (reduceMotion) intro.progress(1);

    // ---- Exit ----
    const exit = () => {
      finished = true;
      gsap.ticker.remove(tick);
      if (counter) counter.textContent = '100';
      if (reduceMotion) {
        reveal();
        gsap.to(root, { opacity: 0, duration: 0.4, onComplete: finish });
        return;
      }
      gsap.timeline({ onComplete: finish })
        .to(q('[data-letter]'), { yPercent: -110, duration: 0.5, ease: 'power3.in', stagger: 0.03 }, 0)
        .to(q('[data-sub], [data-meta]'), { opacity: 0, y: -10, duration: 0.3, ease: 'power2.in' }, 0)
        .to(q('[data-ridge]'), { yPercent: 30, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0.05)
        .add(reveal, 0.6) // hero intro starts once the lift is under way
        .to(root, { yPercent: -140, duration: 1.4, ease: 'power3.inOut' }, 0.35);
    };

    // ---- Progress: real hero progress on the home page, time elsewhere ----
    const target = () => {
      const elapsed = performance.now() - start;
      const t = Math.min(1, elapsed / MIN_MS);
      if (!hasHero) return t;
      const real = window.__fernwehHeroReady ? 1 : window.__fernwehHeroProgress ?? 0;
      // Creep slowly while waiting so the counter never looks stuck.
      const creep = Math.min(0.9, elapsed / MAX_MS) * 0.85;
      return Math.min(t, Math.max(real, creep));
    };
    function tick() {
      if (finished) return;
      progress.shown += (target() - progress.shown) * 0.12;
      if (counter) counter.textContent = String(Math.round(progress.shown * 100)).padStart(2, '0');
      const elapsed = performance.now() - start;
      const ready = !hasHero || window.__fernwehHeroReady;
      if ((ready && elapsed >= MIN_MS && progress.shown > 0.985) || elapsed >= MAX_MS) exit();
    }
    gsap.ticker.add(tick);

    return () => gsap.ticker.remove(tick);
  }, { scope: rootRef });

  if (done) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[9999] will-change-transform"
      role="status"
      aria-label="Loading Fernweh"
    >
      {/* Cream panel */}
      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ background: '#faf7f2' }}>
        {/* Ridge illustration */}
        <svg data-ridge viewBox="0 0 1000 300" className="w-[min(78vw,560px)] h-auto mb-4 md:mb-6" aria-hidden="true">
          <defs>
            <linearGradient id="ridgeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1b7a3d" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#1b7a3d" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path data-ridge-fill d={RIDGE} fill="url(#ridgeFill)" style={{ opacity: 0 }} />
          <path data-snow d={SNOW} fill="#ffffff" stroke="#1b7a3d" strokeWidth="2" strokeLinejoin="round" style={{ opacity: 0 }} />
          <path
            data-ridge-line
            d={RIDGE_LINE}
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset="1"
            fill="none"
            stroke="#1b7a3d"
            strokeWidth="4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>

        {/* Wordmark: each letter rises out of a mask */}
        <p
          className="flex overflow-hidden"
          style={{
            fontFamily: 'var(--font-anton)',
            fontSize: 'clamp(56px, 9vw, 110px)',
            color: '#1b7a3d',
            letterSpacing: '10px',
            lineHeight: 1.05,
          }}
          aria-hidden="true"
        >
          {LETTERS.map((l, i) => (
            <span key={i} data-letter className="inline-block will-change-transform" style={{ transform: 'translateY(110%)' }}>
              {l}
            </span>
          ))}
        </p>

        <p
          data-sub
          style={{
            fontFamily: 'var(--font-alex-brush)',
            fontSize: 'clamp(22px, 3vw, 38px)',
            color: '#8a8a85',
            marginTop: 10,
            opacity: 0,
          }}
        >
          {SUBTITLE}
        </p>

        {/* Bottom row: location + live percentage */}
        <div
          data-meta
          className="absolute bottom-6 md:bottom-10 left-6 right-6 md:left-12 md:right-12 flex items-end justify-between"
          style={{ fontFamily: 'var(--font-inter)', opacity: 0 }}
        >
          <span className="text-[11px] tracking-[2px] uppercase text-[#8a8a85]">Gilgit-Baltistan · 8,126 m</span>
          <span
            className="text-[#1b7a3d] leading-none"
            style={{ fontFamily: 'var(--font-anton)', fontSize: 'clamp(36px, 5vw, 64px)' }}
          >
            <span data-count>00</span>
            <span className="text-[0.45em] align-top ml-0.5">%</span>
          </span>
        </div>
      </div>

      {/* Soft misty trailing edge: as the panel lifts, the scene appears as if fog is clearing */}
      <div
        className="absolute left-0 right-0 top-full h-[35vh] -mt-px pointer-events-none"
        style={{ background: 'linear-gradient(180deg, #faf7f2 0%, rgba(250,247,242,0.85) 30%, rgba(250,247,242,0) 100%)' }}
        aria-hidden="true"
      />
    </div>
  );
}
