import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaBars,
  FaExternalLinkAlt,
  FaMoon,
  FaSignOutAlt,
  FaSun,
  FaTimes,
} from 'react-icons/fa';
import { ADMIN_SECTIONS } from './adminNavigation';
import { useTheme } from '../../hooks/useTheme';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import './AdminLayout.css';

export function AdminLayout({ activeSection, onSelectSection, inboxBadgeCount = 0, children }) {
  const { admin, logout } = useAdminAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth > 960) setMobileMenuOpen(false);
    };

    document.addEventListener('keydown', handleKey);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileMenuOpen]);

  const handleNavClick = (sectionId) => {
    onSelectSection(sectionId);
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="admin-shell">
      <aside
        id="admin-sidebar"
        className={`admin-sidebar monolith-surface ${mobileMenuOpen ? 'is-open' : ''}`}
        aria-label="Admin dashboard sections"
      >
        <div className="admin-sidebar-header">
          <div className="admin-brand">
            <span className="admin-brand-monogram" aria-hidden="true">VJ</span>
            <div>
              <span className="admin-brand-title">Sovereign CMS</span>
              <span className="admin-brand-sub">Executive Console</span>
            </div>
          </div>
          <button
            type="button"
            className="admin-mobile-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <FaTimes aria-hidden="true" />
          </button>
        </div>

        <nav className="admin-nav-list">
          {ADMIN_SECTIONS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-item ${active ? 'is-active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="admin-nav-icon" aria-hidden="true" />
                <span>{item.label}</span>
                {item.id === 'inbox' && inboxBadgeCount > 0 && (
                  <span className="admin-nav-badge">{inboxBadgeCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          {admin?.email && (
            <div className="admin-session-card">
              <span className="admin-session-label">Signed in as</span>
              <span className="admin-session-email">{admin.email}</span>
            </div>
          )}

          <div className="admin-footer-actions">
            <Link to="/" className="admin-utility-link">
              <FaExternalLinkAlt aria-hidden="true" />
              <span>View Live Portfolio</span>
            </Link>

            <button
              type="button"
              className="admin-signout-btn"
              onClick={handleLogout}
              disabled={signingOut}
            >
              <FaSignOutAlt aria-hidden="true" />
              <span>{signingOut ? 'Signing Out...' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </aside>

      {mobileMenuOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-toggle"
              aria-controls="admin-sidebar"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle admin navigation"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <FaBars aria-hidden="true" />
            </button>
            <div>
              <span className="editorial-kicker">Private Workspace</span>
              <h1 className="admin-topbar-title">
                {ADMIN_SECTIONS.find((s) => s.id === activeSection)?.label || 'Overview'}
              </h1>
            </div>
          </div>

          <div className="admin-topbar-right">
            <button
              type="button"
              className="admin-theme-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </header>

        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}

export default AdminLayout;
