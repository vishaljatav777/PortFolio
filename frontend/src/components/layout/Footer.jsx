import React, { useEffect, useRef, useState } from 'react';
import { Link, useInRouterContext } from 'react-router-dom';
import { FaEnvelope, FaEye, FaMapMarkerAlt, FaStar, FaUsers } from 'react-icons/fa';
import { NAV_LINKS } from '../../constants';
import { usePortfolioContent } from '../../hooks/usePortfolioContent';
import { Magnet } from '../animations';
import {
  registerPortfolioVisit,
  sendAnalyticsHeartbeat,
} from '../../services/analyticsService';
import './Footer.css';

const POLL_INTERVAL_MS = 45000;

const FOOTER_ROUTES = [
  ...NAV_LINKS,
  { label: 'Resume', path: '/resume' },
];

function FooterNavLink({ to, className, ariaLabel, children }) {
  const inRouter = useInRouterContext();
  if (inRouter) {
    return (
      <Link to={to} className={className} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }
  return (
    <a href={to} className={className} aria-label={ariaLabel}>
      {children}
    </a>
  );
}

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { profile, resume } = usePortfolioContent();
  const footerRoutes = resume?.isVisible === false ? NAV_LINKS : FOOTER_ROUTES;
  const displayName = profile.fullName || 'Vishal Jatav';
  const displayTitle = profile.professionalTitle || 'Full-Stack Software Engineer';
  const displayEmail = profile.email || 'vishal.jatav.it@gmail.com';
  const displayLocation = profile.location || 'Bhopal, Madhya Pradesh, India';
  const displaySocials = profile.socialLinks || [];
  const [stats, setStats] = useState(null);
  const [unavailable, setUnavailable] = useState(false);

  const inFlightRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const initVisit = async () => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      try {
        const data = await registerPortfolioVisit();
        if (!mountedRef.current) return;
        setStats(data);
        setUnavailable(false);
      } catch {
        if (!mountedRef.current) return;
        setUnavailable(true);
      } finally {
        inFlightRef.current = false;
      }
    };

    const pollHeartbeat = async () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      try {
        const data = await sendAnalyticsHeartbeat();
        if (!mountedRef.current) return;
        setStats(data);
        setUnavailable(false);
      } catch {
        // Keep last known stats smoothly if a transient poll fails
        if (!mountedRef.current) return;
        setStats((prev) => {
          if (!prev) setUnavailable(true);
          return prev;
        });
      } finally {
        inFlightRef.current = false;
      }
    };

    initVisit();
    const intervalId = window.setInterval(pollHeartbeat, POLL_INTERVAL_MS);

    return () => {
      mountedRef.current = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const totalVisitsText = stats ? Number(stats.totalVisits || 0).toLocaleString() : '—';
  const uniqueText = stats ? Number(stats.uniqueVisitors || 0).toLocaleString() : '—';
  const activeText = stats ? Number(stats.activeVisitors || 0).toLocaleString() : '—';

  const handleScrollToTop = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-main-grid">
          <div className="footer-brand-col">
            <div className="footer-brand-mark">
              <span className="footer-monogram" aria-hidden="true">VJ</span>
              <div>
                <span className="footer-brand-name">{displayName}</span>
                <span className="footer-brand-role">{displayTitle}</span>
              </div>
            </div>

            <p className="footer-brand-statement">
              Full-stack software developer building accessible React applications and Node.js backend services.
            </p>

            <div className="footer-contact-list">
              <a href={`mailto:${displayEmail}`} className="footer-contact-item">
                <FaEnvelope aria-hidden="true" />
                <span>{displayEmail}</span>
              </a>
              <span className="footer-contact-item footer-contact-location">
                <FaMapMarkerAlt aria-hidden="true" />
                <span>{displayLocation}</span>
              </span>
            </div>
          </div>

          <nav className="footer-nav-col" aria-label="Footer navigation">
            <span className="footer-col-heading">Navigation</span>
            <ul className="footer-nav-list">
              {footerRoutes.map((route) => (
                <li key={route.path}>
                  <FooterNavLink
                    to={route.path}
                    className="footer-nav-link"
                    ariaLabel={`Go to ${route.label} page`}
                  >
                    {route.label}
                  </FooterNavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-connect-col">
            <span className="footer-col-heading">Connect &amp; Feedback</span>
            <div className="footer-social">
              {displaySocials.map((item) => {
                const IconComponent = item.icon;
                return (
                  <Magnet key={item.name} padding={32} magnetStrength={5}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit Vishal's ${item.name}`}
                      className="social-icon-link"
                    >
                      <IconComponent />
                    </a>
                  </Magnet>
                );
              })}
            </div>

            <FooterNavLink to="/contact" className="footer-feedback-link">
              <FaStar className="footer-feedback-icon" aria-hidden="true" />
              <span>Share Portfolio Feedback &rarr;</span>
            </FooterNavLink>
          </div>
        </div>

        <div className="footer-telemetry-band">
          <div
            className="footer-analytics-bar"
            aria-label="Live portfolio visitor statistics"
          >
            {unavailable && !stats ? (
              <div className="footer-stat-fallback">
                <FaEye aria-hidden="true" />
                <span>Live visitor telemetry unavailable</span>
              </div>
            ) : (
              <>
                <div className="footer-stat-pill">
                  <FaUsers className="footer-stat-icon" aria-hidden="true" />
                  <div className="footer-stat-copy">
                    <span className="footer-stat-label">Total Visitors</span>
                    <span className="footer-stat-value">{totalVisitsText}</span>
                  </div>
                </div>

                <div className="footer-stat-divider" aria-hidden="true" />

                <div className="footer-stat-pill">
                  <FaEye className="footer-stat-icon" aria-hidden="true" />
                  <div className="footer-stat-copy">
                    <span className="footer-stat-label">Unique</span>
                    <span className="footer-stat-value">{uniqueText}</span>
                  </div>
                </div>

                <div className="footer-stat-divider" aria-hidden="true" />

                <div
                  className="footer-stat-pill"
                  title="Approximate active visitors within the last 3 minutes"
                >
                  <span className="footer-live-dot" aria-hidden="true" />
                  <div className="footer-stat-copy">
                    <span className="footer-stat-label">Online Now (approx.)</span>
                    <span className="footer-stat-value footer-stat-live">{activeText}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="footer-bottom-bar">
          <div className="footer-bottom-columns">
            <div className="footer-bottom-left">
              <p className="footer-bottom-primary">&copy; {currentYear} Vishal Jatav</p>
              <p className="footer-bottom-secondary">All rights reserved.</p>
            </div>

            <div className="footer-bottom-right">
              <p className="footer-bottom-primary">Full-Stack Developer</p>
              <p className="footer-bottom-secondary">Building digital experiences.</p>
            </div>
          </div>

          <div className="footer-bottom-row">
            <button
              type="button"
              className="footer-back-to-top"
              onClick={handleScrollToTop}
              aria-label="Back to top"
            >
              <span>Back to top</span>
              <span className="footer-back-arrow" aria-hidden="true">
                &uarr;
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
