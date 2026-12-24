import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useMatch } from 'react-router-dom';
import { motion as Motion } from 'motion/react';
import { Header } from './Header';
import { Footer } from './Footer';
import { ScrollProgressBar } from './ScrollProgressBar';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { ScrollToTopButton } from '../../sections/ScrollToTopButton';
import { PortfolioContentProvider } from '../../context/PortfolioContentContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { PAGE_TRANSITION_VARIANTS, REDUCED_PAGE_VARIANTS } from '../../motion/presets';

const CustomCursor = lazy(() => import('./CustomCursor'));

/**
 * Shared application shell wrapping all routed pages with navigation, top scroll progress,
 * optional desktop luxury cursor, error boundary, metadata sync, and smooth route reveal.
 */
export function Layout() {
  const { pathname } = useLocation();
  const [initialPath] = useState(() => pathname);
  const [hasNavigated, setHasNavigated] = useState(false);
  const mainRef = useRef(null);
  const isFirstRender = useRef(true);
  const reducedMotion = useReducedMotion();

  // Case studies set their metadata once they know whether the project exists.
  const projectRoute = useMatch('/projects/:id');
  usePageMeta(projectRoute ? null : pathname);

  useEffect(() => {
    window.scrollTo(0, 0);

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setHasNavigated(true);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  const routeVariants = reducedMotion ? REDUCED_PAGE_VARIANTS : PAGE_TRANSITION_VARIANTS;
  const skipEntry = reducedMotion || (!hasNavigated && pathname === initialPath);

  return (
    <PortfolioContentProvider>
      <div className="portfolio-app">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ScrollProgressBar />
        <Suspense fallback={null}>
          <CustomCursor />
        </Suspense>
        <Header />
        <main id="main-content" ref={mainRef} tabIndex={-1} className="main-content">
          <ErrorBoundary key={pathname}>
            <Motion.div
              className="route-transition"
              variants={routeVariants}
              initial={skipEntry ? false : 'initial'}
              animate="animate"
            >
              <Outlet />
            </Motion.div>
          </ErrorBoundary>
        </main>
        <Footer />
        <ScrollToTopButton />
      </div>
    </PortfolioContentProvider>
  );
}

export default Layout;
