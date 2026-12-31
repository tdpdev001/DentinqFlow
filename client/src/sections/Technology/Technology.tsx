import { useLayoutEffect, useRef, useState } from 'react';
import { Eyebrow } from '../../components/ui/Eyebrow';
import { CheckIcon } from '../../components/ui/Icons';
import { technologyContent } from '../../content/home';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import styles from './Technology.module.css';

const { title, steps } = technologyContent;

export function Technology() {
  const runway = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const root = runway.current!;
    const media = gsap.matchMedia();
    media.add('(min-width: 1200px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)', () => {
      const update = ({ progress }: ScrollTrigger) => {
        setActive(Math.min(steps.length - 1, Math.floor(progress * steps.length)));
      };
      ScrollTrigger.create({
        trigger: root,
        start: 'top 140px',
        end: 'clamp(bottom 700px)',
        onUpdate: update,
        onRefresh: update,
      });
    });
    return () => media.revert();
  }, []);

  return (
    <section className={styles.section} id="technology" aria-labelledby="technology-title">
      <div className="container">
        <header className={styles.heading}>
          <Eyebrow className={styles.label}>Technology</Eyebrow>
          <h2 id="technology-title">{title}</h2>
        </header>
        <div ref={runway} className={styles.runway}>
          <div className={styles.stage}>
            {steps.map((step, index) => (
              <article key={step.image} data-active={active === index} className={styles.step}>
                <figure>
                  <img src={`/images/technology/${step.image}.jpg`} alt={step.alt}
                    width="1440" height="1260" loading="lazy" />
                  <figcaption>0{index + 1} &nbsp;{step.caption}</figcaption>
                </figure>
                <div className={styles.details}>
                  <span className={styles.number}>0{index + 1}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                  <ul>
                    {step.points.map(point => (
                      <li key={point}><CheckIcon size={22} />{point}</li>
                    ))}
                  </ul>
                  <span className={styles.tag}>{step.tag}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
