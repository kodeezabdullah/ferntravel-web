'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Pinned scene: the trek pass rises out of the page in 3D, the second ticket fans
 * out, and the copy reveals line by line. A giant outline word drifts behind.
 */
export default function EntranceTicketSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(sectionRef);
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=150%',
          pin: true,
          scrub: 1,
        },
      });

      tl.fromTo(q('[data-ticket-word]'), { xPercent: 10 }, { xPercent: -30, ease: 'none', duration: 1.6 }, 0)
        .from(q('[data-ticket-line]'), { y: 50, autoAlpha: 0, stagger: 0.08, duration: 0.4 }, 0)
        .from(q('[data-ticket="base"]'), { rotationX: 70, y: 220, autoAlpha: 0, duration: 0.6 }, 0.1)
        .from(q('[data-ticket="top"]'), { rotationX: 70, y: 260, autoAlpha: 0, duration: 0.6 }, 0.2)
        .to(q('[data-ticket="top"]'), { rotation: 18, y: -20, x: 20, scale: 1.04, duration: 0.5 }, 0.8)
        .to(q('[data-ticket="base"]'), { rotation: -4, duration: 0.5 }, 0.8)
        .to({}, { duration: 0.3 });
    });
    return () => mm.revert();
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-[100svh] motion-reduce:h-auto overflow-hidden bg-[#faf7f2]"
    >
      {/* Giant outline word drifting behind */}
      <p
        data-ticket-word
        aria-hidden="true"
        className="absolute top-1/2 -translate-y-1/2 left-0 font-anton leading-none whitespace-nowrap select-none pointer-events-none"
        style={{
          fontFamily: 'var(--font-anton)',
          fontSize: 'clamp(120px, 24vw, 420px)',
          color: 'transparent',
          WebkitTextStroke: '2px rgba(27,122,61,0.14)',
        }}
      >
        TREK PASS · TRAIL ACCESS
      </p>

      <div className="relative z-10 h-full px-6 md:px-[100px] pt-[96px] pb-10 motion-reduce:py-24 flex flex-col md:flex-row items-center justify-center md:justify-between gap-8 md:gap-0">
        {/* Copy */}
        <div className="w-full md:max-w-[500px] text-center md:text-left flex flex-col items-center md:items-start">
          <p data-ticket-line className="text-[#1b7a3d] text-[12px] font-semibold tracking-[0.72px] mb-3 md:mb-4" style={{ fontFamily: 'var(--font-inter)' }}>
            TRAIL ACCESS
          </p>
          <h2 className="font-anton text-[#3d3229] text-[36px] md:text-[56px] leading-[1.05] mb-4 md:mb-6" style={{ fontFamily: 'var(--font-anton)' }}>
            <span data-ticket-line className="block">FAIRY MEADOWS</span>
            <span data-ticket-line className="block text-[#1b7a3d]">TREK PASS</span>
          </h2>
          <p data-ticket-line className="text-[13.5px] text-[#8a8a85] leading-[1.6] mb-6 md:mb-10 max-w-[440px]" style={{ fontFamily: 'var(--font-inter)' }}>
            Every registered trail comes with a verified route, difficulty rating,
            and directions from Islamabad or Lahore, all confirmed before you set out.
          </p>
          <div data-ticket-line>
            <button className="bg-[#1b7a3d] hover:bg-[#155f30] transition-colors text-white text-[13px] font-semibold rounded-full px-8 h-[50px] cursor-pointer">
              View on App
            </button>
          </div>
        </div>

        {/* Tickets (multiply blend keeps the paper texture natural on cream) */}
        <div
          className="relative flex-shrink-0 w-full max-w-[340px] md:max-w-none md:w-[520px] h-[220px] md:h-[400px]"
          style={{ perspective: 1000, mixBlendMode: 'multiply' }}
        >
          <div data-ticket="base" className="absolute inset-0 flex items-center justify-center will-change-transform" style={{ transformOrigin: '50% 100%' }}>
            <Image src="/assets/ticket.png" alt="Trek Pass" width={480} height={260} className="max-w-[90%] md:max-w-full h-auto object-contain" />
          </div>
          <div
            data-ticket="top"
            className="absolute inset-0 flex items-center justify-center will-change-transform"
            style={{ transformOrigin: '50% 100%', filter: 'drop-shadow(-14px 18px 30px rgba(0,0,0,0.28))' }}
          >
            <Image src="/assets/ticket.png" alt="" width={480} height={260} className="max-w-[90%] md:max-w-full h-auto object-contain" />
          </div>
        </div>
      </div>
    </section>
  );
}
