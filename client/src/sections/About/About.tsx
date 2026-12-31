import { useCallback, useEffect, useMemo, useRef } from 'react';
import { aboutContent } from '../../content/home';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import styles from './About.module.css';

const DESKTOP_QUERY = '(min-width: 1200px)';

/** Opacity a word rests at before the scroll reveal reaches it. */
const WORD_DIM = 0.16;
/** How many words wide a single word's fade-in band is (reference: ~1.5). */
const WORD_BAND = 1.5;
/**
 * Desktop timeline, as fractions of the viewport height relative to the
 * section top: the first word starts lighting while the sticky stage is still
 * ~0.54vh below its pin, and the last word lands ~0.83vh into the pin travel.
 * Matches the reference edge(px) = 13.6 + 0.028 * delta.
 */
const PIN_START_VH = 0.54;
const PIN_END_VH = 0.833;
/** Non-pinned timeline: reveal is driven by the heading's viewport position. */
const FLOW_TOP_VH = 0.954;
const FLOW_SPAN_VH = 0.512;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

type StatementWord = { text: string; accent: boolean };

function splitStatement(statement: { before: string; accent: string; after: string }): StatementWord[] {
  const parts: Array<[string, boolean]> = [
    [statement.before, false],
    [statement.accent, true],
    [statement.after, false],
  ];
  const words: StatementWord[] = [];
  for (const [text, accent] of parts) {
    for (const word of text.split(/\s+/)) {
      if (word) words.push({ text: word, accent });
    }
  }
  return words;
}

export function About() {
  const reduced = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const lastOpacity = useRef<number[]>([]);

  const words = useMemo(() => splitStatement(aboutContent.statement), []);
  const spread = words.length + WORD_BAND / 2;

  // One-time entrance for the eyebrow, photo, team row and promise pills:
  // each fades/settles in as it reaches the lower edge of the viewport, the
  // same way the reference staggers them while the section scrolls up.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const targets = Array.from(
      section.querySelectorAll<HTMLElement>('[data-reveal]'),
    );
    const show = (element: HTMLElement) => {
      element.dataset.shown = 'true';
    };

    if (reduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach(show);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          show(entry.target as HTMLElement);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.06 },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [reduced]);

  // Scroll-scrubbed word reveal. On desktop the section is pinned, so progress
  // is measured across the pin track; on tablet/phone the statement simply
  // travels up the viewport and its words light up as it passes the trigger.
  const updateWords = useCallback(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    if (!section || !heading) return;

    const vh = window.innerHeight || 1;
    let q: number;

    if (window.matchMedia(DESKTOP_QUERY).matches) {
      const delta = -section.getBoundingClientRect().top;
      q = clamp01(
        (delta + PIN_START_VH * vh) / ((PIN_START_VH + PIN_END_VH) * vh),
      );
    } else {
      const top = heading.getBoundingClientRect().top;
      q = clamp01((FLOW_TOP_VH * vh - top) / (FLOW_SPAN_VH * vh));
    }

    const edge = q * spread;
    for (let index = 0; index < words.length; index += 1) {
      const element = wordRefs.current[index];
      if (!element) continue;
      const r = clamp01((edge - (index + 1)) / WORD_BAND + 0.5);
      const opacity = WORD_DIM + (1 - WORD_DIM) * r;
      if (Math.abs((lastOpacity.current[index] ?? -1) - opacity) > 0.002) {
        lastOpacity.current[index] = opacity;
        element.style.opacity = opacity.toFixed(3);
      }
    }
  }, [spread, words.length]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (reduced) {
      for (const element of wordRefs.current) {
        if (element) element.style.opacity = '1';
      }
      return;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        invalidateOnRefresh: true,
        onUpdate: updateWords,
        onRefresh: updateWords,
      });
    }, section);

    updateWords();

    // Fonts settling can shift the heading's position (non-pinned layouts).
    document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});

    return () => ctx.revert();
  }, [reduced, updateWords]);

  const { eyebrow, image, team, promises } = aboutContent;

  return (
    <section id="about" ref={sectionRef} className={styles.about} aria-labelledby="about-title">
      <div className={styles.pin}>
        <div className={`container ${styles.inner}`}>
          <div className={styles.aside}>
            <p
              className={`${styles.eyebrow} ${styles.revealEyebrow}`}
              data-reveal="eyebrow"
            >
              <span className={styles.eyebrowDot} aria-hidden="true" />
              <span>{eyebrow}</span>
            </p>

            <figure
              className={`${styles.media} ${styles.revealMedia}`}
              data-reveal="media"
            >
              <img
                src={image.src}
                alt={image.alt}
                width={1600}
                height={1067}
                loading="lazy"
                decoding="async"
              />
              <figcaption className={styles.caption}>
                <span className={styles.captionDot} aria-hidden="true" />
                <span>{image.caption}</span>
              </figcaption>
            </figure>

            <div className={`${styles.team} ${styles.revealTeam}`} data-reveal="team">
              <div className={styles.avatars} aria-hidden="true">
                {team.avatars.map((avatar) => (
                  <span className={styles.avatar} key={avatar.src}>
                    <img src={avatar.src} alt={avatar.alt} width={48} height={48} loading="lazy" />
                  </span>
                ))}
              </div>
              <div className={styles.teamText}>
                <p className={styles.teamName}>{team.name}</p>
                <p className={styles.teamDetail}>{team.detail}</p>
              </div>
            </div>
          </div>

          <div className={styles.main}>
            <h2 id="about-title" ref={headingRef} className={styles.statement}>
              {words.map((word, index) => (
                <span key={`${word.text}-${index}`}>
                  <span
                    ref={(node) => {
                      wordRefs.current[index] = node;
                    }}
                    className={`${styles.word} ${word.accent ? styles.accentWord : ''}`}
                  >
                    {word.text}
                  </span>
                  {index < words.length - 1 ? ' ' : null}
                </span>
              ))}
            </h2>

            <ul
              className={`${styles.promises} ${styles.revealPromises}`}
              data-reveal="promises"
            >
              {promises.map((promise) => (
                <li key={promise} className={styles.promise}>
                  {promise}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
