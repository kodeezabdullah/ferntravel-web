'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import MobileSidebar from './MobileSidebar';

interface NavbarProps {
  /** When true the nav plays its entrance (called by HeroSection after its intro) */
  triggerEntrance?: boolean;
}

const navLinks = [
  { label: 'Destinations', href: '#' },
  { label: 'Operators', href: '/operators' },
  { label: 'How It Works', href: '#' },
];

/**
 * Two states:
 *  - top of page: fully transparent, white type, sits over the hero photo;
 *  - scrolled: compact dark glass bar (readable over both photos and cream sections).
 * It hides while scrolling down and returns on scroll up.
 */
export default function Navbar({ triggerEntrance }: NavbarProps) {
  const navRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const entered = useRef(false);

  useGSAP(() => {
    if (!navRef.current) return;
    gsap.set(navRef.current, { opacity: 0, y: -40 });
  }, []);

  useGSAP(() => {
    if (!triggerEntrance || !navRef.current) return;
    gsap.to(navRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      onComplete: () => {
        entered.current = true;
        // Hand the transform back to CSS so the hide/show transition can drive it.
        gsap.set(navRef.current, { clearProps: 'transform' });
      },
    });
  }, [triggerEntrance]);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 40);
        if (entered.current) setHidden(y > lastY && y > 240);
        lastY = y;
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showHidden = hidden && !menuOpen;

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-50 px-3 md:px-8 transition-[padding,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{
        paddingTop: scrolled ? 12 : 22,
        transform: showHidden ? 'translateY(-130%)' : undefined,
      }}
    >
      <div
        className={`mx-auto flex items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'max-w-[1180px] h-[60px] rounded-full px-3 pl-5 md:px-3 md:pl-6 bg-[#0d1812]/55 backdrop-blur-xl border border-white/15 shadow-[0_12px_40px_rgba(0,0,0,0.25)]'
            : 'max-w-[1400px] h-[64px] px-2 md:px-6 bg-transparent border border-transparent'
        }`}
      >
        {/* Logo + wordmark */}
        <Link href="/" className="flex items-center gap-2.5 group" aria-label="Fernweh home">
          <Image
            src="/assets/logo-nav.png"
            alt=""
            width={38}
            height={34}
            className="object-contain transition-transform duration-500 group-hover:-rotate-6"
          />
          <span
            className="font-anton text-white text-[21px] tracking-[2px] leading-none drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)]"
            style={{ fontFamily: 'var(--font-anton)' }}
          >
            FERNWEH
          </span>
        </Link>

        {/* Links (desktop): animated underline on hover */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="group relative px-4 py-2 text-[13.5px] font-medium text-white/85 hover:text-white transition-colors drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)]"
              style={{ fontFamily: 'var(--font-inter)' }}
            >
              {link.label}
              <span className="absolute left-4 right-4 bottom-1 h-px bg-white origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
            </a>
          ))}
        </div>

        {/* CTA (desktop) */}
        <a
          href="/login"
          className="group hidden md:inline-flex items-center gap-2 rounded-full bg-white text-[#0f4d28] pl-5 pr-1.5 h-[44px] text-[12.5px] font-semibold hover:bg-[#c8e6d0] transition-colors whitespace-nowrap"
          style={{ fontFamily: 'var(--font-inter)' }}
        >
          Log in / Sign up
          <span className="w-8 h-8 rounded-full bg-[#1b7a3d] text-white flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </a>

        {/* Hamburger (mobile) */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          className="md:hidden w-11 h-11 rounded-full flex items-center justify-center text-white bg-white/15 border border-white/25 backdrop-blur-md cursor-pointer"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {menuOpen ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M4 8h16M8 16h12" />}
          </svg>
        </button>
      </div>

      <MobileSidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        links={navLinks}
        cta={{ label: 'Log in / Sign up', href: '/login' }}
      />
    </nav>
  );
}
