import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';

let lenis: Lenis | null = null;

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Boots Lenis + syncs it with GSAP ScrollTrigger. Returns a cleanup fn. */
export function initSmoothScroll(): () => void {
  if (prefersReducedMotion()) return () => {};

  const instance = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
  });
  lenis = instance;

  instance.on('scroll', ScrollTrigger.update);

  const raf = (time: number) => {
    instance.raf(time * 1000);
  };
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(raf);
    instance.destroy();
    if (lenis === instance) lenis = null;
  };
}

export function scrollToTop(immediate = false): void {
  if (lenis) {
    lenis.scrollTo(0, { immediate });
    return;
  }
  window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
}

export function stopScroll(): void {
  lenis?.stop();
}

export function startScroll(): void {
  lenis?.start();
}

function getHeaderOffset(): number {
  if (typeof window === 'undefined') return 0;
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-h');
  const value = parseFloat(raw);
  return Number.isFinite(value) ? value : 72;
}

/** Smoothly scrolls to a selector or element, compensating for the sticky header. */
export function scrollToTarget(
  target: string | HTMLElement,
  options: { immediate?: boolean; offset?: number } = {},
): boolean {
  const element =
    typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (!element) return false;

  const offset = options.offset ?? -getHeaderOffset();

  if (lenis) {
    lenis.start();
    lenis.scrollTo(element, { offset, immediate: options.immediate, duration: 1.15 });
    return true;
  }

  const top = element.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: options.immediate ? 'auto' : 'smooth' });
  return true;
}
