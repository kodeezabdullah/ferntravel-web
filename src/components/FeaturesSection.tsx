'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const cards = [
  {
    num: '01',
    title: 'VERIFIED OPERATORS',
    detail: 'Every operator on Fernweh is vetted and reviewed, so you book with full confidence.',
    image: '/assets/nature-1.jpg',
  },
  {
    num: '02',
    title: 'TRAIL MAP',
    detail: 'Detailed route maps for every trek, with waypoints, difficulty, and real photos.',
    image: '/assets/nature-2.jpg',
  },
  {
    num: '03',
    title: 'DIRECT MESSAGING',
    detail: 'Chat directly with your operator before committing. No middlemen, no surprises.',
    image: '/assets/nature-3.jpg',
  },
];

/**
 * Pinned card stack: each glass card rises over the previous one, which tilts back
 * and dims. With reduced motion the cards are shown as a simple list.
 */
export default function FeaturesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(sectionRef);
      const cardEls = q('[data-feature]');

      gsap.set(cardEls.slice(1), { yPercent: 120, rotation: 6, opacity: 0 });

      const tl = gsap.timeline({
        defaults: { ease: 'power1.inOut' },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=220%',
          pin: true,
          scrub: 1,
          onUpdate: (self) => {
            const idx = Math.min(cards.length, Math.floor(self.progress * cards.length) + 1);
            if (counterRef.current) counterRef.current.textContent = String(idx).padStart(2, '0');
          },
        },
      });

      tl.from(q('[data-feature-heading] > *'), { y: 60, autoAlpha: 0, stagger: 0.05, duration: 0.3 }, 0)
        .from(cardEls[0], { y: 120, rotation: -4, autoAlpha: 0, duration: 0.4 }, 0)
        .fromTo(q('[data-feature-bg]'), { scale: 1.1 }, { scale: 1, ease: 'none', duration: 3 }, 0);

      cardEls.slice(1).forEach((card, i) => {
        const at = 0.8 + i * 1;
        tl.to(card, { yPercent: 0, rotation: 0, opacity: 1, duration: 0.7 }, at)
          .to(cardEls[i], { scale: 0.88, yPercent: -10, rotationX: 12, opacity: 0.35, duration: 0.7 }, at);
      });
      tl.to({}, { duration: 0.3 });
    });
    return () => mm.revert();
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-[100svh] motion-reduce:h-auto overflow-hidden bg-[#0f4d28]"
    >
      {/* Background photo, slowly zooming out while pinned */}
      <div data-feature-bg className="absolute inset-0 will-change-transform">
        <Image src="/assets/nature-4.jpg" alt="" fill sizes="100vw" quality={90} className="object-cover" />
      </div>
      <div className="absolute inset-0 bg-[#0f4d28]/75" />

      <div className="relative z-10 h-full max-w-[1200px] mx-auto px-6 md:px-[80px] pt-[100px] pb-10 motion-reduce:py-24 flex flex-col md:flex-row items-center md:items-center gap-8 md:gap-16">
        {/* Heading */}
        <div data-feature-heading className="w-full md:w-[42%] text-center md:text-left">
          <p className="text-[#c8e6d0] text-[12px] tracking-[2px] uppercase mb-3" style={{ fontFamily: 'var(--font-inter)' }}>
            Travel with confidence
          </p>
          <h2 className="font-anton text-white text-[40px] md:text-[72px] leading-[0.95] tracking-[1px] mb-4" style={{ fontFamily: 'var(--font-anton)' }}>
            WHY<br className="hidden md:block" /> FERNWEH
          </h2>
          <p className="motion-reduce:hidden font-anton text-white text-[22px]" style={{ fontFamily: 'var(--font-anton)' }}>
            <span ref={counterRef}>01</span>
            <span className="text-white/50"> / {String(cards.length).padStart(2, '0')}</span>
          </p>
        </div>

        {/* Card stack */}
        <div
          className="relative w-full max-w-[400px] h-[400px] md:h-[460px] motion-reduce:h-auto motion-reduce:flex motion-reduce:flex-col motion-reduce:gap-5"
          style={{ perspective: 1200 }}
        >
          {cards.map((card, i) => (
            <div
              key={card.num}
              data-feature
              className="absolute inset-0 motion-reduce:relative motion-reduce:h-[400px] rounded-[26px] border border-white/30 bg-white/15 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.35)] p-4 flex flex-col will-change-transform"
              style={{ zIndex: i + 1 }}
            >
              <div className="relative w-full flex-1 rounded-[18px] overflow-hidden mb-4">
                <Image src={card.image} alt={card.title} fill sizes="400px" quality={90} className="object-cover" />
                <span
                  className="absolute top-3 left-4 font-anton text-white text-[44px] leading-none drop-shadow"
                  style={{ fontFamily: 'var(--font-anton)' }}
                >
                  {card.num}
                </span>
              </div>
              <h3 className="font-anton text-white text-[22px] leading-none tracking-[0.5px] mb-2 px-1" style={{ fontFamily: 'var(--font-anton)' }}>
                {card.title}
              </h3>
              <p className="text-[12.5px] text-white/80 leading-[1.6] px-1 pb-1" style={{ fontFamily: 'var(--font-inter)' }}>
                {card.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
