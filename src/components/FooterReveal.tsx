'use client';

import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Footer slides up from underneath the page as it scrolls into view. */
export default function FooterReveal({ children }: { children: ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        innerRef.current,
        { yPercent: -45, opacity: 0.4 },
        {
          yPercent: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: { trigger: wrapRef.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
        },
      );
    });
    return () => mm.revert();
  }, { scope: wrapRef });

  return (
    <div ref={wrapRef} className="relative overflow-hidden bg-[#0d1812]">
      <div ref={innerRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}
