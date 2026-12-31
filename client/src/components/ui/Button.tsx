import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { ToothIcon } from './Icons';
import { scrollToTarget } from '../../lib/scroll';
import styles from './Button.module.css';

type Variant = 'primary' | 'light' | 'nav';
type CommonProps = {
  children: ReactNode;
  variant?: Variant;
  icon?: ReactNode;
  className?: string;
};

type AsAnchor = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & { href: string };
type AsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { href?: undefined };

type ButtonProps = AsAnchor | AsButton;

export function Button(props: ButtonProps) {
  const { children, variant = 'primary', icon, className, ...rest } = props;
  const variantClass =
    variant === 'light' ? styles.light : variant === 'nav' ? styles.nav : '';
  const classes = [styles.pill, variantClass, className].filter(Boolean).join(' ');
  const glyph = icon ?? <ToothIcon size={20} />;

  if ('href' in props && typeof props.href === 'string') {
    const { href, onClick, ...anchorRest } = rest as AnchorHTMLAttributes<HTMLAnchorElement> & {
      href: string;
    };
    const handleClick: AnchorHTMLAttributes<HTMLAnchorElement>['onClick'] = (event) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      if (href.startsWith('#')) {
        const found = scrollToTarget(href);
        if (found) {
          event.preventDefault();
          window.history.replaceState(null, '', href);
        }
      }
    };

    return (
      <a href={href} className={classes} onClick={handleClick} {...anchorRest}>
        <span className={styles.iconChip} aria-hidden="true">
          {glyph}
        </span>
        <span className={styles.label}>{children}</span>
      </a>
    );
  }

  const { type = 'button', ...buttonRest } = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type={type} className={classes} {...buttonRest}>
      <span className={styles.iconChip} aria-hidden="true">
        {glyph}
      </span>
      <span className={styles.label}>{children}</span>
    </button>
  );
}
