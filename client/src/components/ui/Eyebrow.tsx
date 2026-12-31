interface EyebrowProps {
  children: string;
  tone?: 'dark' | 'light' | 'accent';
  className?: string;
}

import styles from './Eyebrow.module.css';

export function Eyebrow({ children, tone = 'dark', className }: EyebrowProps) {
  const classes = [
    styles.eyebrow,
    tone === 'light' ? styles.light : '',
    tone === 'accent' ? styles.accent : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <p className={classes}>
      <span className={styles.dot} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
