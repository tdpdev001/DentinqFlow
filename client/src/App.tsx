import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { HomePage } from './pages/HomePage';
import { StubPage } from './pages/StubPage';
import { initSmoothScroll, scrollToTop, scrollToTarget } from './lib/scroll';
import { ScrollTrigger } from './lib/gsap';

/** Handles scroll restoration / deep-link anchors on route changes. */
function RouteEffects() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => {
        scrollToTarget(hash);
      }, 150);
      return () => window.clearTimeout(timer);
    }

    scrollToTop(true);
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  useEffect(() => {
    const cleanup = initSmoothScroll();
    return cleanup;
  }, []);

  return (
    <BrowserRouter>
      <RouteEffects />
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/treatments/:slug" element={<StubPage />} />
        <Route path="*" element={<StubPage />} />
      </Routes>
    </BrowserRouter>
  );
}
