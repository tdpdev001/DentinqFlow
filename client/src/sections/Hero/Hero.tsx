import { useCallback, useEffect, useMemo, useRef } from 'react';
import { heroContent } from '../../content/home';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useFitText } from '../../hooks/useFitText';
import { Button } from '../../components/ui/Button';
import { CheckIcon, MouseIcon } from '../../components/ui/Icons';
import { ToothCanvas } from './ToothCanvas';
import styles from './Hero.module.css';

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

const RING_RADIUS = 8;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function Hero() {
  const reduced = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const wordSpaceRef = useRef<HTMLDivElement>(null);
  const plaqueWordRef = useRef<HTMLSpanElement>(null);
  const brilliantWordRef = useRef<HTMLSpanElement>(null);
  const plaqueLayerRef = useRef<HTMLDivElement>(null);
  const brilliantLayerRef = useRef<HTMLDivElement>(null);
  const stageIdleRef = useRef<HTMLSpanElement>(null);
  const stageActiveRef = useRef<HTMLSpanElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const progress = useRef(0);

  const words = useMemo(() => [plaqueWordRef, brilliantWordRef], []);
  useFitText(wordSpaceRef, words, 0.93, 360, 24);

  const applyProgress = useCallback((raw: number) => {
    const p = clamp01(raw);
    progress.current = p;

    const section = sectionRef.current;
    if (!section) return;
    section.style.setProperty('--p', p.toFixed(4));

    // Word swap: "Plaque." leaves first, then "Brilliant." arrives (never overlapped).
    const tOut = smooth((p - 0.18) / 0.1);
    const tIn = smooth((p - 0.3) / 0.14);

    if (plaqueLayerRef.current) {
      plaqueLayerRef.current.style.opacity = String(1 - tOut);
      plaqueLayerRef.current.style.transform = `translate3d(0, ${(-tOut * 7).toFixed(2)}%, 0) scale(${(1 - tOut * 0.04).toFixed(4)})`;
    }
    if (brilliantLayerRef.current) {
      brilliantLayerRef.current.style.opacity = String(tIn);
      brilliantLayerRef.current.style.transform = `translate3d(0, ${((1 - tIn) * 7).toFixed(2)}%, 0) scale(${(1.035 - tIn * 0.035).toFixed(4)})`;
    }
    if (stageIdleRef.current) {
      stageIdleRef.current.style.opacity = String(1 - smooth((p - 0.2) / 0.08));
    }
    if (stageActiveRef.current) {
      const labelIn = smooth((p - 0.3) / 0.1);
      stageActiveRef.current.style.opacity = String(labelIn);
      stageActiveRef.current.style.transform = `translate3d(0, ${((1 - labelIn) * 6).toFixed(2)}px, 0)`;
    }

    // Pill state machine
    const pill = pillRef.current;
    if (pill) {
      const state = p < 0.015 ? 'idle' : p > 0.985 ? 'done' : 'scrub';
      if (pill.dataset.state !== state) pill.dataset.state = state;
    }
    const pct = Math.round(p * 100);
    if (pctRef.current) pctRef.current.textContent = `${pct}%`;
    if (ringRef.current) {
      ringRef.current.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - p));
    }
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (reduced) {
      applyProgress(1);
      return;
    }

    applyProgress(0);

    const ctx = gsap.context(() => {
      const header = document.querySelector<HTMLElement>('header');
      const getOffset = () => header?.offsetHeight ?? 72;

      ScrollTrigger.create({
        trigger: section,
        start: () => `top top+=${getOffset()}`,
        end: 'bottom bottom',
        invalidateOnRefresh: true,
        onUpdate: (self) => applyProgress(self.progress),
        onRefresh: (self) => applyProgress(self.progress),
      });
    }, section);

    // Fonts shifting word widths can change layout heights.
    document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});

    return () => ctx.revert();
  }, [applyProgress, reduced]);

  const { eyebrow, words: wordCopy, title, cta, trust } = heroContent;
  const titleWords = title.split(' ');

  return (
    <section
      ref={sectionRef}
      className={styles.hero}
      data-reduced={reduced}
      aria-labelledby="hero-title"
    >
      <div className={styles.stage}>
        <div className={styles.panel}>
          <div className={styles.topRow}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              <span>{eyebrow}</span>
            </p>

            <div className={styles.stageWord} aria-hidden="true">
              <span ref={stageIdleRef} className={styles.stageWordIdle}>
                {wordCopy.idle}
              </span>
              <span ref={stageActiveRef} className={styles.stageWordActive}>
                {wordCopy.active}
              </span>
            </div>
          </div>

          <div ref={wordSpaceRef} className={styles.wordSpace}>
            <div className={styles.kineticWord} aria-hidden="true">
              <div ref={plaqueLayerRef} className={styles.wordLayer}>
                <span ref={plaqueWordRef} className={styles.word}>
                  {wordCopy.idle}
                </span>
              </div>
              <div
                ref={brilliantLayerRef}
                className={styles.wordLayer}
                style={{ opacity: 0 }}
              >
                <span ref={brilliantWordRef} className={`${styles.word} ${styles.wordActive}`}>
                  {wordCopy.active}
                </span>
              </div>
            </div>

            <div className={styles.toothLayer}>
              <ToothCanvas progress={progress} />
            </div>

            <div ref={pillRef} className={styles.pill} data-state="idle" aria-live="polite">
              <span className={`${styles.pane} ${styles.paneIdle}`}>
                <MouseIcon size={17} />
                <span>Scroll to clean</span>
              </span>
              <span className={`${styles.pane} ${styles.paneScrub}`}>
                <svg
                  className={styles.ring}
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <circle cx="10" cy="10" r={RING_RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2" />
                  <circle
                    ref={ringRef}
                    cx="10"
                    cy="10"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={RING_CIRCUMFERENCE}
                    transform="rotate(-90 10 10)"
                  />
                </svg>
                <span>Removing plaque</span>
                <span ref={pctRef} className={styles.pct}>
                  0%
                </span>
              </span>
              <span className={`${styles.pane} ${styles.paneDone}`}>
                <span className={styles.doneBadge} aria-hidden="true">
                  <CheckIcon size={11} strokeWidth={2.6} />
                </span>
                <span>Plaque removed</span>
                <span className={styles.pct}>100%</span>
              </span>
            </div>
          </div>

          <div className={styles.bottomRow}>
            <h1 id="hero-title" className={styles.headline}>
              {titleWords.map((word, index) => (
                <span className={styles.wordMask} key={`${word}-${index}`}>
                  <span
                    className={styles.headlineWord}
                    style={{ '--i': index } as React.CSSProperties}
                  >
                    {word}
                  </span>
                </span>
              ))}
            </h1>

            <div className={styles.ctaRow}>
              <Button href={cta.href}>{cta.label}</Button>
            </div>

            <div className={styles.trustRow}>
              <div className={styles.avatars} aria-hidden="true">
                {trust.avatars.map((avatar, index) => (
                  <span className={styles.avatar} key={avatar.src} style={{ '--i': index } as React.CSSProperties}>
                    <img src={avatar.src} alt={avatar.alt} width={48} height={48} loading="eager" />
                  </span>
                ))}
              </div>
              <div className={styles.trustText}>
                <p className={styles.rating}>{trust.rating}</p>
                <p className={styles.reviews}>{trust.reviews}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
