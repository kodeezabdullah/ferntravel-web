'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './Navbar';
// Disabled for now (files kept): 3D image wheel and the old white search bar.
// import HeroImageWheel from './HeroImageWheel';
// import SearchFilterBar from './SearchFilterBar';

gsap.registerPlugin(ScrollTrigger);

// Parallax layers, back to front. `mouse` = max px shift on pointer move.
const LAYERS = {
  sky: { src: '/assets/hero/sky.webp', mouse: 6, alt: '' },
  mountains: { src: '/assets/hero/mountains.webp', mouse: 10, alt: 'Nanga Parbat at sunrise above a forested valley' },
  foreground: { src: '/assets/hero/foreground.webp', mouse: 16, alt: '' },
} as const;
type LayerKey = keyof typeof LAYERS;
const LAYER_POSITION = '60% center'; // keeps Nanga Parbat in frame on narrow screens
const ZOOM_ORIGIN = '60% 32%'; // roughly the summit, so the camera pushes towards it

// Soft valley mist, drawn with gradients (no image files). Positions in % of the hero.
// Kept subtle: the photo already has its own valley mist.
const CLOUDS = [
  { left: -15, top: 48, w: 65, h: 18, opacity: 0.4 },
  { left: 45, top: 54, w: 70, h: 20, opacity: 0.35 },
  { left: 10, top: 62, w: 60, h: 16, opacity: 0.28 },
  { left: 55, top: 32, w: 45, h: 12, opacity: 0.22 },
];

const FILTERS = [
  { icon: '/assets/icon-destination.svg', label: 'Destination', placeholder: 'Where do you want to go?' },
  { icon: '/assets/icon-triptype.svg', label: 'Trip Type', placeholder: 'Trek, Camp, or Cultural' },
  { icon: '/assets/icon-difficulty.svg', label: 'Difficulty', placeholder: 'Easy, Moderate, Hard' },
  { icon: '/assets/icon-budget.svg', label: 'Budget', placeholder: 'Average price range' },
];

declare global {
  interface Window {
    __fernwehHeroReady?: boolean;
    __fernwehHeroProgress?: number;
    __fernwehLoaded?: boolean;
    __fernwehRevealing?: boolean;
  }
}

export default function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const [navVisible, setNavVisible] = useState(false);
  const loadedLayers = useRef(0);
  const stRef = useRef<ScrollTrigger | null>(null);

  // "Plan your trip": scroll to the point in the pinned scene where the glass panel is fully in.
  const scrollToPlanner = () => {
    const st = stRef.current;
    const top = st ? st.start + (st.end - st.start) * 0.86 : window.innerHeight * 1.6;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  // Tell the loading screen once all parallax layers have loaded.
  const onLayerLoad = () => {
    loadedLayers.current += 1;
    const total = Object.keys(LAYERS).length;
    window.__fernwehHeroProgress = loadedLayers.current / total;
    if (loadedLayers.current === total) {
      window.__fernwehHeroReady = true;
      window.dispatchEvent(new Event('fernweh:heroready'));
    }
  };

  useGSAP(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const q = gsap.utils.selector(heroRef);

    if (reduceMotion) {
      gsap.set(q('[data-copy-line]'), { opacity: 1 });
      gsap.set(q('[data-glass]'), { autoAlpha: 1 });
      setNavVisible(true);
      return;
    }

    // ---- Phase 1: intro, a cinematic camera pull-back at dawn ----
    // Every layer starts zoomed in by a different amount (nearer = more) and they all
    // settle at scale 1 together, so they end perfectly aligned. Opacity is never faded
    // on the photo layers, which is what caused the doubled meadow before.
    gsap.set(q('[data-intro="sky"]'), { scale: 1.18, transformOrigin: ZOOM_ORIGIN });
    gsap.set(q('[data-intro="mountains"]'), { scale: 1.32, yPercent: 4, transformOrigin: ZOOM_ORIGIN });
    gsap.set(q('[data-intro="foreground"]'), { scale: 1.6, yPercent: 10, transformOrigin: '50% 100%' });
    gsap.set(q('[data-night]'), { opacity: 0.7 });
    gsap.set(q('[data-sun]'), { opacity: 0, scale: 0.6 });
    q('[data-cloud]').forEach((el, i) =>
      gsap.set(el, { opacity: 0, xPercent: i % 2 ? 70 : -70, scale: 1.3 }),
    );
    gsap.set(q('[data-glass]'), { autoAlpha: 0, y: 60, scale: 0.92 });

    let intro: gsap.core.Timeline | null = null;
    const drifts: gsap.core.Tween[] = [];
    const playIntro = () => {
      if (intro) return;
      intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      intro
        .to(q('[data-intro="sky"]'), { scale: 1, duration: 4 }, 0)
        .to(q('[data-intro="mountains"]'), { scale: 1, yPercent: 0, duration: 4.2 }, 0)
        .to(q('[data-intro="foreground"]'), { scale: 1, yPercent: 0, duration: 3.8 }, 0.1)
        // Night lifts into dawn while a warm glow blooms on the summit.
        .to(q('[data-night]'), { opacity: 0, duration: 2.6, ease: 'power2.out' }, 0)
        .to(q('[data-sun]'), { opacity: 1, scale: 1, duration: 1.6, ease: 'power2.out' }, 0.3)
        .to(q('[data-sun]'), { opacity: 0.35, duration: 2.2, ease: 'sine.inOut' }, 1.9)
        // Mist rolls in from both sides.
        .to(q('[data-cloud]'), {
          opacity: (i: number) => CLOUDS[i].opacity,
          xPercent: 0,
          scale: 1,
          duration: 3,
          ease: 'power3.out',
          stagger: 0.12,
        }, 0.4)
        // Copy rises line by line once the scene has mostly settled.
        .fromTo(
          q('[data-copy-line]'),
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.2, ease: 'power4.out', stagger: 0.12 },
          1.2,
        )
        .add(() => setNavVisible(true), 1.6)
        .add(() => {
          // Clouds keep drifting gently once they are in.
          q('[data-cloud-drift]').forEach((el, i) => {
            drifts.push(gsap.to(el, {
              x: (i % 2 ? -1 : 1) * (40 + i * 12),
              duration: 9 + i * 2,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
            }));
          });
        }, 2);
    };
    // Start as soon as the loading screen begins lifting, so the two moves overlap.
    if (window.__fernwehRevealing || window.__fernwehLoaded) playIntro();
    else window.addEventListener('fernweh:reveal', playIntro, { once: true });

    // ---- Phase 2: pinned scroll, camera zooms into the scene, glass booking panel appears ----
    const st = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: heroRef.current,
        start: 'top top',
        end: '+=180%',
        pin: true,
        scrub: 1,
      },
    });
    stRef.current = st.scrollTrigger ?? null;
    // Copy lifts and clears first, so the zoom reads cleanly.
    st.to(q('[data-copy]'), { y: -80, autoAlpha: 0, duration: 0.25, ease: 'power1.in' }, 0)
      .to(q('[data-copy-shade]'), { opacity: 0, duration: 0.3 }, 0)
      .to(q('[data-layer="sky"]'), { scale: 1.15, transformOrigin: ZOOM_ORIGIN, duration: 1 }, 0)
      .to(q('[data-layer="mountains"]'), { scale: 1.3, transformOrigin: ZOOM_ORIGIN, duration: 1 }, 0)
      // Foreground flies past the camera: grows fast and fades, revealing the valley.
      .to(q('[data-layer="foreground"]'), { scale: 2.4, transformOrigin: '50% 100%', duration: 0.55 }, 0)
      .to(q('[data-layer="foreground"]'), { opacity: 0, duration: 0.25 }, 0.3)
      // Mist rushes towards the camera, then clears.
      .to(q('[data-layer="clouds"]'), { scale: 2.2, transformOrigin: ZOOM_ORIGIN, duration: 0.75 }, 0)
      .to(q('[data-layer="clouds"]'), { opacity: 0, duration: 0.25 }, 0.5)
      .to(q('[data-shade]'), { opacity: 1, duration: 0.4 }, 0.5)
      .to(q('[data-glass]'), { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ease: 'power2.out' }, 0.6)
      .to({}, { duration: 0.15 }); // short hold before the page continues

    // ---- Pointer parallax (desktop only) ----
    let onMove: ((e: PointerEvent) => void) | null = null;
    if (window.matchMedia('(pointer: fine)').matches) {
      const movers = (Object.keys(LAYERS) as LayerKey[]).map((key) => ({
        x: gsap.quickTo(q(`[data-mouse="${key}"]`), 'x', { duration: 1.2, ease: 'power3.out' }),
        y: gsap.quickTo(q(`[data-mouse="${key}"]`), 'y', { duration: 1.2, ease: 'power3.out' }),
        amount: LAYERS[key].mouse,
      }));
      onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        movers.forEach((m) => {
          m.x(-nx * m.amount * 2);
          m.y(-ny * m.amount);
        });
      };
      window.addEventListener('pointermove', onMove);
    }

    return () => {
      window.removeEventListener('fernweh:reveal', playIntro);
      if (onMove) window.removeEventListener('pointermove', onMove);
      intro?.kill();
      drifts.forEach((d) => d.kill());
    };
  }, { scope: heroRef });

  const renderLayer = (key: LayerKey, z: number) => (
    <div data-layer={key} className="absolute inset-0 will-change-transform pointer-events-none" style={{ zIndex: z }}>
      <div data-intro={key} className="absolute inset-0">
        <div data-mouse={key} className="absolute -inset-x-[4%] -top-[6%] -bottom-[6%]">
          <Image
            src={LAYERS[key].src}
            alt={LAYERS[key].alt}
            fill
            // Larger than the box on purpose: the layers zoom up to 1.6x, so the browser
            // needs a wider source to stay sharp (picks 2048–3061px on desktop).
            sizes="(max-width: 768px) 200vw, 170vw"
            quality={90}
            loading="eager"
            fetchPriority="high"
            className="object-cover"
            style={{ objectPosition: LAYER_POSITION }}
            onLoad={onLayerLoad}
          />
        </div>
      </div>
    </div>
  );

  return (
    <section
      ref={heroRef}
      data-hero-scene
      className="relative w-full h-[100svh] overflow-hidden"
      style={{ background: 'var(--color-cream)' }}
    >
      {renderLayer('sky', 0)}
      {renderLayer('mountains', 1)}

      {/* Valley mist (between mountains and foreground) */}
      <div data-layer="clouds" className="absolute inset-0 z-[2] pointer-events-none will-change-transform">
        {CLOUDS.map((c, i) => (
          <div
            key={i}
            data-cloud
            className="absolute"
            style={{ left: `${c.left}%`, top: `${c.top}%`, width: `${c.w}%`, height: `${c.h}%` }}
          >
            <div
              data-cloud-drift
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.35) 40%, rgba(255,255,255,0) 72%)',
              }}
            />
          </div>
        ))}
      </div>

      {renderLayer('foreground', 3)}

      {/* Intro lighting: dark pre-dawn veil and a warm glow on the summit */}
      <div
        data-night
        className="absolute inset-0 z-[4] pointer-events-none opacity-0"
        style={{ background: 'linear-gradient(180deg, #0b1a2a 0%, #0d1812 100%)' }}
      />
      <div
        data-sun
        className="absolute z-[4] pointer-events-none opacity-0 mix-blend-screen"
        style={{
          left: '35%', top: '-10%', width: '50%', height: '70%',
          background: 'radial-gradient(ellipse at center, rgba(255,190,120,0.55) 0%, rgba(255,160,90,0.2) 40%, rgba(255,160,90,0) 70%)',
        }}
      />

      {/* Darkens the scene slightly behind the glass panel */}
      <div
        data-shade
        className="absolute inset-0 z-[4] pointer-events-none opacity-0"
        style={{ background: 'linear-gradient(180deg, rgba(15,77,40,0.15) 0%, rgba(0,0,0,0.35) 100%)' }}
      />

      {/* Legibility shade for the copy (bottom-left), fades away with the copy on scroll */}
      <div
        data-copy-shade
        className="absolute inset-0 z-[4] pointer-events-none"
        style={{
          background:
            'linear-gradient(0deg, rgba(8,20,13,0.78) 0%, rgba(8,20,13,0.35) 32%, rgba(8,20,13,0) 58%), linear-gradient(180deg, rgba(8,20,13,0.35) 0%, rgba(8,20,13,0) 18%)',
        }}
      />

      {/* Hero copy */}
      <div
        data-copy
        className="absolute inset-x-0 bottom-0 z-[5] px-6 md:px-[64px] pb-8 md:pb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6"
      >
        <div className="max-w-[760px]">
          <div data-copy-line className="flex items-center gap-3 mb-4 md:mb-5" style={{ opacity: 0 }}>
            <span className="h-px w-8 md:w-12 bg-[#f2a93b]" />
            <span
              className="text-[10.5px] md:text-[11.5px] tracking-[3px] uppercase text-white/85"
              style={{ fontFamily: 'var(--font-inter)' }}
            >
              Nanga Parbat · 8,126 m<span className="hidden sm:inline"> · Gilgit-Baltistan</span>
            </span>
          </div>

          <h1 className="text-white leading-[0.9]">
            <span className="block overflow-hidden pb-1">
              <span
                data-copy-line
                className="block font-alex-brush text-[#ffe2b8] text-[34px] sm:text-[44px] md:text-[56px] leading-none"
                style={{ fontFamily: 'var(--font-alex-brush)', opacity: 0 }}
              >
                Wander into the wild of
              </span>
            </span>
            <span className="block overflow-hidden">
              <span
                data-copy-line
                className="block font-anton tracking-[1px] drop-shadow-[0_6px_30px_rgba(0,0,0,0.35)]"
                style={{ fontFamily: 'var(--font-anton)', fontSize: 'clamp(48px, 9.2vw, 150px)', opacity: 0 }}
              >
                NORTHERN PAKISTAN
              </span>
            </span>
          </h1>

          <div data-copy-line className="mt-6 md:mt-8 flex flex-wrap items-center gap-3" style={{ opacity: 0 }}>
            <button
              type="button"
              onClick={scrollToPlanner}
              className="group inline-flex items-center gap-2 rounded-full bg-[#1b7a3d] hover:bg-[#155f30] transition-colors text-white text-[13.5px] font-semibold pl-6 pr-2 h-[50px] cursor-pointer"
              style={{ fontFamily: 'var(--font-inter)' }}
            >
              Plan your trip
              <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </button>
            <Link
              href="/operators"
              className="inline-flex items-center rounded-full border border-white/40 bg-white/10 backdrop-blur-md hover:bg-white/20 transition-colors text-white text-[13.5px] font-semibold px-6 h-[50px]"
              style={{ fontFamily: 'var(--font-inter)' }}
            >
              Browse operators
            </Link>
          </div>
        </div>

        {/* Right column: coordinates + scroll cue (desktop) */}
        <div data-copy-line className="hidden md:flex flex-col items-end gap-5 pb-1" style={{ opacity: 0 }}>
          <div className="text-right" style={{ fontFamily: 'var(--font-inter)' }}>
            <p className="text-[10.5px] tracking-[3px] uppercase text-white/55 mb-1">Fairy Meadows viewpoint</p>
            <p className="text-[13px] text-white/90 tabular-nums">35.2375° N · 74.5892° E</p>
          </div>
          <div className="flex items-center gap-3 text-white/75" style={{ fontFamily: 'var(--font-inter)' }}>
            <span className="text-[11px] tracking-[2.5px] uppercase">Scroll to begin</span>
            <span className="relative w-[2px] h-12 bg-white/25 overflow-hidden rounded-full">
              <span className="absolute inset-x-0 top-0 h-1/2 bg-white rounded-full animate-[heroScrollCue_1.8s_ease-in-out_infinite]" />
            </span>
          </div>
        </div>
      </div>

      {/* Glass booking panel, revealed by scrolling */}
      <div data-glass className="invisible absolute inset-0 z-[6] flex items-center justify-center px-4 pt-[72px]">
        <div className="w-full max-w-[980px] rounded-[28px] border border-white/40 bg-white/15 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.28)] p-5 sm:p-7 md:p-9">
          <p
            className="text-white/80 text-[11px] md:text-[12px] tracking-[2px] uppercase mb-2"
            style={{ fontFamily: 'var(--font-inter)' }}
          >
            Plan your journey
          </p>
          <h2
            className="font-anton text-white text-[30px] sm:text-[40px] md:text-[52px] leading-none tracking-[1px] mb-5 md:mb-7"
            style={{ fontFamily: 'var(--font-anton)' }}
          >
            Where to next?
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3">
            {FILTERS.map((f) => (
              <button
                key={f.label}
                type="button"
                className="text-left flex items-center gap-3 rounded-2xl border border-white/30 bg-white/20 hover:bg-white/30 transition-colors px-3 py-3 md:px-4 md:py-4 min-w-0 cursor-pointer"
              >
                <span className="flex-shrink-0 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center">
                  <Image src={f.icon} alt="" width={18} height={18} />
                </span>
                <span className="min-w-0">
                  <span
                    className="block text-[12px] md:text-[13px] font-semibold text-white leading-tight"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {f.label}
                  </span>
                  <span
                    className="block text-[10.5px] md:text-[11.5px] text-white/75 leading-tight truncate"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {f.placeholder}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 md:mt-6 flex justify-end">
            <button
              type="button"
              className="w-full md:w-auto bg-[#1b7a3d] hover:bg-[#155f30] transition-colors text-white font-semibold text-[14px] rounded-2xl h-[52px] px-10 flex items-center justify-center gap-2 cursor-pointer"
              style={{ fontFamily: 'var(--font-inter)' }}
            >
              <Image src="/assets/icon-explore.svg" alt="" width={18} height={18} />
              Explore
            </button>
          </div>
        </div>
      </div>

      {/* Navbar */}
      <Navbar triggerEntrance={navVisible} />
    </section>
  );
}
