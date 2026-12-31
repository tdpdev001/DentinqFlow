import { useLayoutEffect, type RefObject } from 'react';

/**
 * Scales each word so it fills a share of the container width (fluid display type).
 * Words are measured at 100px and resized proportionally whenever the container
 * resizes or fonts finish loading.
 */
export function useFitText(
  containerRef: RefObject<HTMLElement | null>,
  wordRefs: RefObject<HTMLElement | null>[],
  fill = 0.93,
  max = 300,
  min = 24,
): void {
  useLayoutEffect(() => {
    const fit = () => {
      const container = containerRef.current;
      if (!container) return;
      const available = container.clientWidth;
      if (!available) return;

      for (const ref of wordRefs) {
        const el = ref.current;
        if (!el) continue;
        el.style.fontSize = '100px';
        const natural = el.scrollWidth;
        if (!natural) continue;
        const size = Math.max(min, Math.min((available * fill) / natural * 100, max));
        el.style.fontSize = `${size.toFixed(2)}px`;
      }
    };

    fit();

    const ro = new ResizeObserver(fit);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', fit);

    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(fit).catch(() => {});
    }

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
    // wordRefs is expected to be a stable array of refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, fill, max, min]);
}
