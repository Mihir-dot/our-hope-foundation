'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

const SHOW_DELAY_MS = 140;

function NavigationEffectsInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearShowTimer = () => {
    if (showTimer.current) {
      clearTimeout(showTimer.current);
      showTimer.current = null;
    }
  };

  useEffect(() => {
    clearShowTimer();
    if (typeof window === 'undefined') return;
    window.history.scrollRestoration = 'manual';
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    setLoading(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
        return;
      }
      if (anchor.hasAttribute('download') || anchor.target === '_blank') return;

      try {
        const url = new URL(href, window.location.href);
        if (url.origin !== window.location.origin) return;
        const next = `${url.pathname}${url.search}`;
        const current = `${window.location.pathname}${window.location.search}`;
        if (next === current) return;
        clearShowTimer();
        // Fast navs never flash a loader; slow ones get a thin top bar.
        showTimer.current = setTimeout(() => setLoading(true), SHOW_DELAY_MS);
      } catch {
        /* ignore invalid href */
      }
    };

    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      clearShowTimer();
    };
  }, []);

  return (
    <div
      className={`route-progress ${loading ? 'is-active' : ''}`}
      aria-hidden={!loading}
      aria-busy={loading}
      role="status"
    >
      <span className="route-progress-bar" />
    </div>
  );
}

export function NavigationEffects() {
  return (
    <Suspense fallback={null}>
      <NavigationEffectsInner />
    </Suspense>
  );
}
