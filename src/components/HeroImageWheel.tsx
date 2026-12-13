'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';

// Existing site images, each used twice (duplicates are intentional).
const BASE_IMAGES = [
  '/assets/hero-bg.jpg',
  '/assets/hunza-valley.jpg',
  '/assets/skardu-peek.jpg',
  '/assets/nature-1.jpg',
  '/assets/nature-2.jpg',
  '/assets/nature-3.jpg',
  '/assets/nature-4.jpg',
  '/assets/nature-5.jpg',
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function HeroImageWheel() {
  const ringRef = useRef<HTMLDivElement>(null);
  const [images, setImages] = useState<string[]>([]);
  const [dims, setDims] = useState({ w: 200, h: 270 });

  // Random order is chosen on the client only, to avoid a hydration mismatch.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const w = window.innerWidth < 768 ? 110 : 200;
      setDims({ w, h: Math.round(w * 1.35) });
      setImages(shuffle([...BASE_IMAGES, ...BASE_IMAGES]));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring || images.length === 0) return;

    const cards = ring.querySelectorAll<HTMLElement>('[data-card]');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let tl: gsap.core.Timeline | null = null;
    let idle: gsap.core.Tween | null = null;

    gsap.set(cards, { opacity: 0, scale: 0.5, y: 80 });
    gsap.set(ring, { rotationY: 0, rotationX: -22 });

    const start = () => {
      if (reduceMotion) {
        gsap.set(cards, { opacity: 1, scale: 1, y: 0 });
        gsap.set(ring, { rotationX: -6, rotationY: -20 });
        return;
      }
      tl = gsap.timeline({
        onComplete: () => {
          // After settling, keep a very slow drift so the wheel stays alive.
          idle = gsap.to(ring, { rotationY: '-=360', duration: 120, ease: 'none', repeat: -1 });
        },
      });
      // Cards appear one by one while the wheel spins horizontally.
      tl.to(cards, { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.18 }, 0);
      tl.to(ring, { rotationY: -540, duration: 5.2, ease: 'power3.out' }, 0);
      // Tilt settles down into its resting angle.
      tl.to(ring, { rotationX: -6, duration: 3, ease: 'power2.inOut' }, 2.2);
    };

    window.addEventListener('fernweh:loaded', start, { once: true });
    return () => {
      window.removeEventListener('fernweh:loaded', start);
      tl?.kill();
      idle?.kill();
    };
  }, [images]);

  const count = images.length || 1;
  const radius = Math.round(dims.w / 2 / Math.tan(Math.PI / count)) + 40;

  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-[46%] z-[15] pointer-events-none"
      style={{ perspective: 1800, height: 0 }}
    >
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 0,
          width: 0,
          height: 0,
          transformStyle: 'preserve-3d',
          transform: `translateZ(${-radius}px)`,
        }}
      >
        <div ref={ringRef} style={{ transformStyle: 'preserve-3d', position: 'absolute' }}>
          {images.map((src, i) => (
            <div
              key={`${src}-${i}`}
              style={{
                position: 'absolute',
                width: dims.w,
                height: dims.h,
                left: -dims.w / 2,
                top: -dims.h / 2,
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'hidden',
                transform: `rotateY(${(360 / count) * i}deg) translateZ(${radius}px)`,
              }}
            >
              <div
                data-card
                className="relative w-full h-full overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/30"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <Image src={src} alt="" fill sizes="220px" className="object-cover" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
