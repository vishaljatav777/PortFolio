import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  FaBars,
  FaChevronDown,
  FaFileDownload,
  FaMoon,
  FaSun,
  FaTimes,
} from 'react-icons/fa';
import { motion as Motion } from 'motion/react';
import { PRIMARY_NAV_LINKS, SECONDARY_NAV_LINKS } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { useScrollLock } from '../../hooks/useScrollLock';
import { usePortfolioContent } from '../../hooks/usePortfolioContent';
import { useIsTouchDevice, useReducedMotion } from '../../hooks/useReducedMotion';
import './Header.css';

function isRouteActive(pathname, targetPath) {
  if (targetPath === '/') return pathname === '/';
  return pathname === targetPath || pathname.startsWith(`${targetPath}/`);
}

export function Header() {
  const { pathname } = useLocation();
  const { resume } = usePortfolioContent();
  const [openMobilePath, setOpenMobilePath] = useState(null);
  const [openMorePath, setOpenMorePath] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const headerRef = useRef(null);
  const navRef = useRef(null);
  const moreButtonRef = useRef(null);
  const mobileToggleRef = useRef(null);

  const { theme, toggleTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  // Comparing against pathname automatically closes open overlays on any navigation or history change
  const isMenuOpen = openMobilePath === pathname;
  useScrollLock(isMenuOpen);
  const isMoreOpen = openMorePath === pathname;
  const isMoreActive = SECONDARY_NAV_LINKS.some((link) => isRouteActive(pathname, link.path));

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const handleViewportChange = () => {
      if (window.innerWidth > 860) {
        setOpenMobilePath(null);
      }
    };
    window.addEventListener('resize', handleViewportChange, { passive: true });

    return () => {
      window.removeEventListener('resize', handleViewportChange);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen && !isMoreOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (isMoreOpen) {
          setOpenMorePath(null);
          moreButtonRef.current?.focus();
        }
        if (isMenuOpen) {
          setOpenMobilePath(null);
          mobileToggleRef.current?.focus();
        }
      }
    };

    const handleOutsideClick = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setOpenMorePath(null);
        setOpenMobilePath(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isMenuOpen, isMoreOpen]);

  const closeAllMenus = () => {
    setOpenMobilePath(null);
    setOpenMorePath(null);
  };

  const handlePillPointerMove = (event) => {
    if (reducedMotion || isTouch || !navRef.current) return;
    const rect = navRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const xPct = (((event.clientX - rect.left) / rect.width) * 100).toFixed(1);
    const yPct = (((event.clientY - rect.top) / rect.height) * 100).toFixed(1);
    navRef.current.style.setProperty('--glass-px', `${xPct}%`);
    navRef.current.style.setProperty('--glass-py', `${yPct}%`);
  };

  const handlePillPointerLeave = () => {
    if (!navRef.current) return;
    navRef.current.style.setProperty('--glass-px', '50%');
    navRef.current.style.setProperty('--glass-py', '0%');
  };

  const renderActivePill = (active) => {
    if (!active) return null;
    if (reducedMotion) {
      return <span className="nav-pill-bg" aria-hidden="true" />;
    }
    return (
      <Motion.span
        layoutId="header-pill-indicator"
        className="nav-pill-bg"
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        aria-hidden="true"
      />
    );
  };

  return (
    <header ref={headerRef} className={`header ${scrolled ? 'header-scrolled' : ''}`}>
      {isMenuOpen && (
        <div
          className="nav-mobile-backdrop"
          onClick={closeAllMenus}
          aria-hidden="true"
        />
      )}
      <div className="header-container">
        <Link
          to="/"
          className="header-logo glass-capsule"
          onClick={closeAllMenus}
          aria-label="Vishal Jatav Home"
        >
          <span className="header-monogram" aria-hidden="true">
            VJ<span>.</span>
          </span>
        </Link>

        <nav
          ref={navRef}
          id="primary-navigation"
          className={`nav-menu glass-pill ${isMenuOpen ? 'active' : ''}`}
          aria-label="Primary"
          onMouseMove={handlePillPointerMove}
          onMouseLeave={handlePillPointerLeave}
        >
          <ul className="nav-links">
            {PRIMARY_NAV_LINKS.map((link, index) => (
              <li key={link.path} className="nav-item" style={{ '--nav-index': index }}>
                <NavLink
                  to={link.path}
                  end={link.path === '/'}
                  onClick={closeAllMenus}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  {({ isActive }) => (
                    <>
                      {renderActivePill(isActive)}
                      <span className="nav-link-text">{link.label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}

            <li
              className="nav-item nav-more-item"
              style={{ '--nav-index': PRIMARY_NAV_LINKS.length }}
            >
              <button
                ref={moreButtonRef}
                type="button"
                className={`nav-link nav-more-trigger ${isMoreActive || isMoreOpen ? 'active' : ''}`}
                aria-haspopup="menu"
                aria-expanded={isMoreOpen}
                aria-controls="more-nav-menu"
                onClick={() =>
                  setOpenMorePath((prev) => (prev === pathname ? null : pathname))
                }
              >
                {renderActivePill(isMoreActive)}
                <span className="nav-link-text">
                  More
                  <FaChevronDown
                    className={`nav-more-chevron ${isMoreOpen ? 'is-open' : ''}`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {(isMoreOpen || isMenuOpen) && (
                <div
                  id="more-nav-menu"
                  className="nav-more-dropdown glass-surface"
                  role="menu"
                  aria-label="More pages"
                >
                  {SECONDARY_NAV_LINKS.map((link) => (
                    <NavLink
                      key={link.path}
                      to={link.path}
                      role="menuitem"
                      onClick={closeAllMenus}
                      className={({ isActive }) =>
                        `nav-link nav-dropdown-link ${isActive ? 'active' : ''}`
                      }
                    >
                      <span className="nav-link-text">{link.label}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </li>
          </ul>
        </nav>

        <div className="header-controls glass-capsule">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}
          </button>

          {resume?.isVisible !== false && (
            <NavLink
              to="/resume"
              onClick={closeAllMenus}
              className={({ isActive }) => `header-resume-btn ${isActive ? 'active' : ''}`}
              aria-label="View Resume"
            >
              <FaFileDownload aria-hidden="true" />
              <span className="header-resume-label">Resume</span>
            </NavLink>
          )}

          <button
            ref={mobileToggleRef}
            type="button"
            className="hamburger-toggle"
            onClick={() => {
              setOpenMorePath(null);
              setOpenMobilePath((prev) => (prev === pathname ? null : pathname));
            }}
            aria-expanded={isMenuOpen}
            aria-controls="primary-navigation"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {isMenuOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
