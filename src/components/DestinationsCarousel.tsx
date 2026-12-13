'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const destinations = [
  {
    id: 1,
    name: 'HUNZA VALLEY TREK',
    watermark: 'HUNZA',
    days: '5 Days',
    region: 'Gilgit-Baltistan',
    stops: 'Karimabad [2N] | Passu Cones [1N] | Attabad Lake [1N] | Khunjerab Pass [1N]',
    image: '/assets/hunza-valley.jpg',
  },
  {
    id: 2,
    name: 'SKARDU EXPEDITION',
    watermark: 'SKARDU',
    days: '7 Days',
    region: 'Gilgit-Baltistan',
    stops: 'Skardu City [2N] | Deosai Plains [2N] | Sheosar Lake [1N] | Satpara Lake [2N]',
    image: '/assets/skardu-peek.jpg',
  },
  {
    id: 3,
    name: 'FAIRY MEADOWS TREK',
    watermark: 'FAIRY',
    days: '4 Days',
    region: 'Diamer, KPK',
    stops: 'Raikot Bridge [1N] | Fairy Meadows [2N] | Nanga Parbat Base Camp [1N]',
    image: '/assets/hero-bg.jpg',
  },
];

/**
 * Pinned horizontal journey: vertical scroll slides the destinations sideways.
 * Inside each slide the photo, the giant name and the glass card move at different
 * speeds for depth. With reduced motion the slides simply stack vertically.
 */
export default function DestinationsCarousel() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(sectionRef);
      const track = trackRef.current!;
      const distance = () => track.scrollWidth - window.innerWidth;
      const count = destinations.length;

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${distance() + window.innerHeight * 0.6}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(count, Math.max(1, Math.round(self.progress * (count - 1)) + 1));
            if (counterRef.current) counterRef.current.textContent = String(idx).padStart(2, '0');
          },
        },
      });

      // First slide's card and title settle in as the section arrives.
      tl.from(q('[data-slide="0"] [data-card]'), { y: 80, autoAlpha: 0, duration: 0.12 }, 0)
        .from(q('[data-slide="0"] [data-mark]'), { yPercent: 40, autoAlpha: 0, duration: 0.12 }, 0)
        .to(track, { x: () => -distance(), duration: 1 }, 0.1)
        .fromTo(progressRef.current, { scaleX: 1 / count }, { scaleX: 1, duration: 1 }, 0.1)
        // Photos drift slower than the track, names faster: parallax inside each slide.
        .fromTo(q('[data-slide-img]'), { xPercent: -4 }, { xPercent: 4, duration: 1 }, 0.1)
        .fromTo(q('[data-mark]'), { xPercent: 25 }, { xPercent: -25, duration: 1 }, 0.1)
        .to({}, { duration: 0.08 });
    });
    return () => mm.revert();
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-[100svh] motion-reduce:h-auto overflow-hidden bg-[#0d1812]"
    >
      {/* Section header, stays in place while slides move */}
      <div className="absolute top-[92px] md:top-[104px] left-0 right-0 z-20 px-6 md:px-[80px] flex items-end justify-between pointer-events-none">
        <div>
          <p
            className="font-alex-brush text-white/80 text-[26px] md:text-[32px] leading-none mb-1"
            style={{ fontFamily: 'var(--font-alex-brush)' }}
          >
            Plan Your Trip
          </p>
          <h2
            className="font-anton text-white text-[34px] md:text-[52px] leading-none tracking-[1px]"
            style={{ fontFamily: 'var(--font-anton)' }}
          >
            POPULAR JOURNEYS
          </h2>
        </div>
        <p className="motion-reduce:hidden font-anton text-white text-[20px] md:text-[28px]" style={{ fontFamily: 'var(--font-anton)' }}>
          <span ref={counterRef}>01</span>
          <span className="text-white/50"> / {String(destinations.length).padStart(2, '0')}</span>
        </p>
      </div>

      {/* Horizontal track */}
      <div ref={trackRef} className="flex h-full w-max motion-reduce:w-full motion-reduce:flex-col">
        {destinations.map((dest, i) => (
          <article
            key={dest.id}
            data-slide={i}
            className="relative w-screen h-[100svh] flex-shrink-0 overflow-hidden"
          >
            <div data-slide-img className="absolute inset-y-0 -inset-x-[6%] will-change-transform">
              <Image
                src={dest.image}
                alt={dest.name}
                fill
                sizes="112vw"
                quality={90}
                className="object-cover"
                loading={i === 0 ? 'eager' : 'lazy'}
              />
            </div>
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.05) 40%, rgba(0,0,0,0.55) 100%)' }}
            />

            {/* Giant name moving faster than the photo */}
            <p
              data-mark
              className="absolute left-0 right-0 bottom-[30%] md:bottom-[8%] text-center font-anton text-white/25 leading-none select-none pointer-events-none whitespace-nowrap will-change-transform"
              style={{ fontFamily: 'var(--font-anton)', fontSize: 'clamp(90px, 22vw, 380px)' }}
            >
              {dest.watermark}
            </p>

            {/* Glass info card */}
            <div
              data-card
              className="absolute left-4 right-4 bottom-6 md:left-[80px] md:right-auto md:bottom-[12%] md:w-[440px] rounded-[24px] border border-white/35 bg-white/15 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.3)] p-5 md:p-7 text-white"
            >
              <h3 className="font-anton text-[24px] md:text-[30px] leading-none tracking-[0.5px] mb-3" style={{ fontFamily: 'var(--font-anton)' }}>
                {dest.name}
              </h3>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {[dest.days, dest.region].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/20 border border-white/30 px-3 py-1 text-[11.5px]"
                    style={{ fontFamily: 'var(--font-inter)' }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="text-[12px] font-semibold mb-1" style={{ fontFamily: 'var(--font-inter)' }}>Destination:</p>
              <p className="text-[12.5px] text-white/80 leading-[1.6] mb-5" style={{ fontFamily: 'var(--font-inter)' }}>
                {dest.stops}
              </p>
              <button className="bg-[#1b7a3d] hover:bg-[#155f30] transition-colors text-white text-[13px] font-semibold rounded-full px-7 h-11 cursor-pointer">
                Explore in App
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Progress bar */}
      <div className="motion-reduce:hidden absolute left-6 right-6 md:left-[80px] md:right-[80px] bottom-0 md:bottom-6 h-[3px] bg-white/20 z-20 rounded-full overflow-hidden">
        <div ref={progressRef} className="h-full bg-white origin-left" style={{ transform: 'scaleX(0.333)' }} />
      </div>
    </section>
  );
}
