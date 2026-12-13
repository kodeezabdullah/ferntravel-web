'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Pinned reveal: a small rounded window onto the landscape opens up to full screen
 * while the photo zooms out, then the FERNWEH letters and subtitle settle in.
 */
export default function WordmarkSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(sectionRef);
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=140%',
          pin: true,
          scrub: 1,
        },
      });

      tl.fromTo(
        q('[data-window]'),
        { clipPath: 'inset(28% 32% 28% 32% round 32px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1 },
        0,
      )
        .fromTo(q('[data-window-img]'), { scale: 1.15 }, { scale: 1, duration: 1.3, ease: 'none' }, 0)
        .from(q('[data-letters]'), { scale: 2.2, autoAlpha: 0, filter: 'blur(12px)', duration: 0.7 }, 0.55)
        .from(q('[data-subline]'), { y: -40, autoAlpha: 0, duration: 0.4 }, 0.9)
        .to({}, { duration: 0.2 });
    });
    return () => mm.revert();
  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="relative w-full h-[100svh] overflow-hidden bg-[#faf7f2]">
      <div data-window className="absolute inset-0 overflow-hidden">
        <div data-window-img className="absolute inset-0 will-change-transform">
          <Image src="/assets/wordmark-bg.jpg" alt="Northern Pakistan landscape" fill quality={90} className="object-cover object-center" sizes="100vw" />
        </div>
        <div className="absolute inset-0 bg-black/35" />
      </div>

      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-4">
        <p
          data-subline
          className="font-alex-brush text-white text-[24px] sm:text-[28px] md:text-[36px] leading-none mb-6 text-center"
          style={{ fontFamily: 'var(--font-alex-brush)' }}
        >
          Your Northern Pakistan Specialist
        </p>
        <div data-letters className="w-full max-w-[320px] sm:max-w-[460px] md:max-w-[680px] h-[80px] sm:h-[120px] md:h-[175px] relative flex items-center justify-center will-change-transform">
          <Image src="/assets/fernweh-letters.png" alt="FERNWEH" width={580} height={150} className="object-contain w-full h-full" />
        </div>
      </div>
    </section>
  );
}
