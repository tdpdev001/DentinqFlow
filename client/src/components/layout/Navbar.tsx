import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { site, navLinks, type NavLink } from '../../content/home';
import { prefersReducedMotion, scrollToTarget, startScroll, stopScroll } from '../../lib/scroll';
import { Button } from '../ui/Button';
import { CloseIcon, MenuIcon, ToothIcon } from '../ui/Icons';
import styles from './Navbar.module.css';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => buttonRef.current?.focus());
    }
  }, []);

  // Close the menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // The overlay menu only exists below the desktop breakpoint.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1200px)');
    const onChange = () => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Escape closes, and scroll is locked while the menu is open.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close(true);
        return;
      }
      if (event.key !== 'Tab') return;

      const button = buttonRef.current;
      const menu = document.getElementById('site-menu');
      if (!button || !menu) return;

      const focusables: HTMLElement[] = [
        button,
        ...Array.from(menu.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')),
      ];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      } else if (
        event.shiftKey &&
        (active === first || !active || !focusables.includes(active))
      ) {
        event.preventDefault();
        last.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    stopScroll();
    const previousOverflow = document.body.style.overflow;
    if (prefersReducedMotion()) document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      startScroll();
      document.body.style.overflow = previousOverflow;
    };
  }, [open, close]);

  const handleNav = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, link: NavLink) => {
      close();
      if (!link.hash) return;

      const id = link.to.split('#')[1];
      if (!id) return;

      if (location.pathname === '/') {
        event.preventDefault();
        if (scrollToTarget(`#${id}`)) {
          window.history.replaceState(null, '', `/#${id}`);
        }
      } else {
        event.preventDefault();
        navigate('/');
        window.setTimeout(() => scrollToTarget(`#${id}`), 350);
      }
    },
    [close, location.pathname, navigate],
  );

  const links = useMemo(() => navLinks, []);

  return (
    <header className={styles.header} data-open={open}>
      <div className={`container ${styles.barInner}`}>
        <Link
          to="/"
          className={styles.brand}
          aria-label={`${site.name} home`}
          onClick={() => close()}
        >
          <span className={styles.mark} aria-hidden="true">
            <ToothIcon size={21} strokeWidth={1.9} />
          </span>
          <span className={styles.wordmark}>{site.name}</span>
        </Link>

        <nav className={styles.desktopNav} aria-label="Main navigation">
          <ul className={styles.navList}>
            {links.map((link) => (
              <li key={link.label}>
                {link.hash ? (
                  <a
                    className={styles.navLink}
                    href={link.to}
                    onClick={(event) => handleNav(event, link)}
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link className={styles.navLink} to={link.to}>
                    {link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <span className={styles.desktopCta}>
            <Button href="#book" variant="nav">
              Book a visit
            </Button>
          </span>

          <button
            ref={buttonRef}
            type="button"
            className={styles.menuButton}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      <div
        id="site-menu"
        className={styles.menu}
        data-open={open}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="container">
          <nav aria-label="Menu">
            <ul className={styles.menuList}>
              {links.map((link, index) => (
                <li key={link.label} style={{ '--i': index } as React.CSSProperties}>
                  {link.hash ? (
                    <a
                      className={styles.menuLink}
                      href={link.to}
                      onClick={(event) => handleNav(event, link)}
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      className={styles.menuLink}
                      to={link.to}
                      onClick={() => close()}
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.menuCta}>
            <Button href="#book" onClick={() => close()}>
              Book a visit
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
