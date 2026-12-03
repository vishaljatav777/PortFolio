import React, { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { ScrollToTopButton } from '../../sections/ScrollToTopButton';
import { usePageMeta } from '../../hooks/usePageMeta';

/**
 * Shared application shell wrapping all routed pages with consistent navigation,
 * footer, error boundary, metadata sync, and accessible focus/scroll restoration.
 */
export function Layout() {
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  const isFirstRender = useRef(true);

  usePageMeta(pathname);

  useEffect(() => {
    window.scrollTo(0, 0);

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="portfolio-app">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Header />
      <main id="main-content" ref={mainRef} tabIndex={-1} className="main-content">
        <ErrorBoundary>
          <div key={pathname} className="route-transition">
            <Outlet />
          </div>
        </ErrorBoundary>
      </main>
      <Footer />
      <ScrollToTopButton />
    </div>
  );
}

export default Layout;
