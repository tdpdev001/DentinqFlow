import { Fragment, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { ArrowUpRightIcon } from '../../components/ui/Icons';
import { treatmentsContent } from '../../content/home';
import { gsap } from '../../lib/gsap';
import { scrollToTarget } from '../../lib/scroll';
import styles from './Treatments.module.css';

const { title, cards, consultation } = treatmentsContent;

export function Treatments() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const root = section.current!;
    const row = track.current!;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-visible', '');
          observer.unobserve(entry.target);
        }
      });
      for (const item of root.querySelectorAll('[data-enter]')) observer.observe(item);
      return () => observer.disconnect();
    });

    media.add('(min-width: 1200px) and (min-height: 750px) and (prefers-reduced-motion: no-preference)', () => {
      row.scrollLeft = 0;
      const travel = () => row.scrollWidth - row.clientWidth;
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root, start: 'top top', end: 'bottom bottom',
          scrub: true, invalidateOnRefresh: true,
        },
      });
      timeline.to(row, { x: () => -travel() })
        .fromTo(fill.current, { scaleX: 0 }, { scaleX: 1 }, 0);

      // Tab navigation must bring offscreen cards into the pinned viewport.
      const followFocus = (event: FocusEvent) => {
        const link = event.target as HTMLElement;
        if (!link.matches(':focus-visible')) return;
        const card = link.closest<HTMLElement>('[data-enter]')!;
        const progress = Math.min(1, card.offsetLeft / travel());
        scrollToTarget(root, {
          immediate: true, offset: progress * (root.offsetHeight - window.innerHeight),
        });
      };
      row.addEventListener('focusin', followFocus);
      return () => row.removeEventListener('focusin', followFocus);
    });
    return () => media.revert();
  }, []);

  return (
    <section id="treatments" ref={section} className={styles.section} aria-labelledby="treatments-title">
      <div className={styles.stage}>
        <div className={`container ${styles.inner}`}>
          <header className={styles.header} data-enter="">
            <div>
              <p className={styles.label}>Treatments</p>
              <h2 id="treatments-title">
                {title.split(' ').map((word, i) => (
                  <Fragment key={word}>
                    {i ? ' ' : ''}<span style={{ transitionDelay: `${i * 60}ms` }}>{word}</span>
                  </Fragment>
                ))}
              </h2>
            </div>
            <div className={styles.progress} aria-hidden="true">
              Scroll to explore
              <div><span ref={fill} /></div>
            </div>
          </header>
          <div className={styles.track} ref={track}>
            {cards.map((card, i) => (
              <Link key={card.slug} className={styles.card} to={`/treatments/${card.slug}`}
                data-enter="" style={{ transitionDelay: `${i * 70}ms` }}>
                <div className={styles.photo}>
                  <img src={`/images/treatments/${card.image}.jpg`} alt={card.alt}
                    width="960" height="800" loading="lazy" />
                </div>
                <div className={styles.content}>
                  <div className={styles.meta}><span>0{i + 1}</span>{card.duration}</div>
                  <div><h3>{card.title}</h3><p>{card.description}</p></div>
                  <div className={styles.action}>
                    View treatment
                    <span><ArrowUpRightIcon size={24} strokeWidth={1.6} /></span>
                  </div>
                </div>
              </Link>
            ))}
            <div className={styles.consult} data-enter="">
              <div><p>{consultation.label}</p><h3>{consultation.title}</h3></div>
              <div>
                <p>{consultation.description}</p>
                <Button variant="light" className={styles.book} href="#book">Book a visit</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
