import { Link, useLocation } from 'react-router-dom';
import { Eyebrow } from '../components/ui/Eyebrow';
import styles from './StubPage.module.css';

/** Temporary page used for routes that are scheduled for later phases. */
export function StubPage() {
  const { pathname } = useLocation();
  const title = pathname
    .split('/')
    .filter(Boolean)
    .map((part) => part.replace(/-/g, ' '))
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' / ');

  return (
    <main className={styles.wrap}>
      <div className="container">
        <Eyebrow>Coming in a later phase</Eyebrow>
        <h1 className={styles.title}>{title || 'Page'}</h1>
        <p className={styles.copy}>
          This route is reserved for the next pages of the site. For now, the home
          page is where the work is happening.
        </p>
        <Link to="/" className={styles.back}>
          Back to home
        </Link>
      </div>
    </main>
  );
}
