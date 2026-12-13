'use client';

import { useRef, useEffect } from 'react';
import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const testimonials = [
  {
    quote:
      '"Booked Fairy Meadows through Fernweh and the whole experience felt trustworthy from start to finish. The operator was verified, our guide was excellent, and everything matched exactly what was described in the app — no surprises along the way."',
    name: 'Ayesha K.',
    stars: '★★★★★',
    avatar: '/assets/avatar-ayesha.jpg',
  },
  {
    quote:
      '"Loved being able to message the operator directly before booking anything. Got all my questions answered about the route and gear beforehand, and there were genuinely no surprises once we were actually on the trip."',
    name: 'Bilal R.',
    stars: '★★★★☆',
    avatar: '/assets/avatar-bilal.jpg',
  },
  {
    quote:
      '"The trail map made planning our Skardu trip so much easier than I expected. We found routes and viewpoints we would never have known about otherwise, all mapped out clearly with real photos and directions."',
    name: 'Sana M.',
    stars: '★★★★★',
    avatar: '/assets/avatar-sana.jpg',
  },
  {
    quote:
      '"Submitted a trail near Kel Valley myself and it got verified within just a few days. It\'s genuinely satisfying to see it live on the map now, knowing other travelers will discover it because of that submission."',
    name: 'Hamza T.',
    stars: '★★★★★',
    avatar: '/assets/avatar-hamza.jpg',
  },
  {
    quote:
      '"Compared three different operators side by side before making a decision, and the ratings and reviews were spot on with what we actually experienced. Made choosing so much less stressful than usual."',
    name: 'Zara F.',
    stars: '★★★★☆',
    avatar: '/assets/avatar-zara.jpg',
  },
  {
    quote:
      '"First time booking a northern trip entirely online and it actually felt trustworthy the whole way through. Communication was clear, everything was as promised, and I\'ll definitely be using it again soon."',
    name: 'Usman A.',
    stars: '★★★★★',
    avatar: '/assets/avatar-usman.jpg',
  },
];

// Duplicate for seamless loop
const allCards = [...testimonials, ...testimonials];

export default function TestimonialsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(sectionRef);
      // Heading and track rise in, tied to scroll position.
      gsap.timeline({
        scrollTrigger: { trigger: sectionRef.current, start: 'top 85%', end: 'top 25%', scrub: 1 },
      })
        .fromTo(q('[data-testi-bg]'), { scale: 1.3 }, { scale: 1.05, ease: 'none', duration: 1 }, 0)
        .from(q('.heading-reveal'), { y: 70, autoAlpha: 0, stagger: 0.15, duration: 0.6 }, 0)
        .from(q('[data-testi-track]'), { y: 120, rotationX: 25, autoAlpha: 0, duration: 0.8 }, 0.2);

      // Marquee speeds up with scroll velocity, then eases back to normal.
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const tween = tweenRef.current;
          if (!tween || tween.paused()) return;
          const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 6);
          gsap.to(tween, { timeScale: boost, duration: 0.2, overwrite: true });
          gsap.to(tween, { timeScale: 1, duration: 1.2, delay: 0.2, ease: 'power2.out' });
        },
      });
    });
    return () => mm.revert();
  }, { scope: sectionRef });

  // Infinite scroll — runs outside GSAP scope because it controls a tween continuously
  useEffect(() => {
    if (!trackRef.current) return;

    const cardWidth = 260 + 24; // card width + gap
    const totalSetWidth = testimonials.length * cardWidth;

    const tween = gsap.to(trackRef.current, {
      x: -totalSetWidth,
      duration: 28,
      ease: 'none',
      repeat: -1,
      modifiers: {
        x: (x) => `${parseFloat(x) % totalSetWidth}px`,
      },
    });

    tweenRef.current = tween;

    return () => {
      tween.kill();
    };
  }, []);

  const pauseScroll = () => tweenRef.current?.pause();
  const resumeScroll = () => tweenRef.current?.resume();

  return (
    <section ref={sectionRef} className="relative w-full py-24 md:py-28 overflow-hidden bg-[#0d1812]">
      {/* Blurred landscape behind the glass cards (static blur, cheap to render) */}
      <div data-testi-bg className="absolute inset-0 will-change-transform">
        <Image src="/assets/nature-5.jpg" alt="" fill sizes="100vw" className="object-cover blur-[6px]" />
      </div>
      <div className="absolute inset-0 bg-[#0d1812]/55" />

      {/* Headings */}
      <div className="relative text-center mb-12 px-8">
        <p
          className="font-alex-brush text-white/80 text-[48px] leading-none mb-2 heading-reveal"
          style={{ fontFamily: 'var(--font-alex-brush)' }}
        >
          Reviews
        </p>
        <h2
          className="font-anton text-white text-[34px] md:text-[48px] leading-none tracking-[1px] heading-reveal"
          style={{ fontFamily: 'var(--font-anton)' }}
        >
          WHAT TRAVELERS SAY ABOUT US
        </h2>
      </div>

      {/* Marquee track */}
      <div
        data-testi-track
        className="relative overflow-hidden"
        style={{ perspective: 1000 }}
        onMouseEnter={pauseScroll}
        onMouseLeave={resumeScroll}
      >
        <div ref={trackRef} className="testimonials-track px-[60px]">
          {allCards.map((t, i) => (
            <div
              key={i}
              className="flex-shrink-0 bg-white/12 border border-white/25 rounded-[20px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.25)]"
              style={{ width: 260, height: 360 }}
            >
              {/* Quote */}
              <p
                className="text-[11.5px] italic text-white/85 leading-[1.58] px-6 pt-6 pb-4"
                style={{ fontFamily: 'var(--font-inter)', height: 244 }}
              >
                {t.quote}
              </p>

              {/* Reviewer */}
              <div className="flex items-center gap-3 px-6 pb-4">
                {/* Avatar box */}
                <div className="w-10 h-10 rounded-full flex-shrink-0 bg-[#c8e6d0] flex items-center justify-center overflow-hidden border-2 border-[#1b7a3d]/20">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="8" r="4" fill="#1b7a3d" opacity="0.7"/>
                    <path d="M4 20c0-4 3.582-7 8-7s8 3 8 7" stroke="#1b7a3d" strokeWidth="1.8" strokeLinecap="round" opacity="0.7"/>
                  </svg>
                </div>
                <div>
                  <p
                    className="text-[13px] font-medium text-white leading-none mb-1"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {t.name}
                  </p>
                  <p
                    className="text-[11px] text-[#f2a93b] leading-none"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {t.stars}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
