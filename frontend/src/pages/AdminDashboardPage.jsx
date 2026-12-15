import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaArrowRight, FaSyncAlt } from 'react-icons/fa';
import { AdminLayout } from '../components/admin/AdminLayout';
import { AdminProfilePanel } from '../components/admin/AdminProfilePanel';
import { AdminProjectsPanel } from '../components/admin/AdminProjectsPanel';
import { AdminEntityManager } from '../components/admin/AdminEntityManager';
import { AdminResumePanel } from '../components/admin/AdminResumePanel';
import { AdminInboxPanel } from '../components/admin/AdminInboxPanel';
import { AdminSecurityPanel } from '../components/admin/AdminSecurityPanel';
import { ENTITY_PANEL_CONFIGS } from '../components/admin/entityConfigs';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { fetchAdminOverviewRequest } from '../services/adminService';
import './AdminDashboardPage.css';

function formatAuditTimestamp(value) {
  if (!value) return 'Just now';
  try {
    return new Date(value).toLocaleString();
  } catch {
    return String(value);
  }
}

export function AdminDashboardPage() {
  const { isAuthenticated, markUnauthenticated } = useAdminAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const validTabIds = ['overview', 'profile', 'projects', 'skills', 'education', 'experience', 'achievements', 'faqs', 'resume', 'inbox', 'security'];
  const requestedTab = searchParams.get('tab');
  const activeSection = validTabIds.includes(requestedTab) ? requestedTab : 'overview';
  const setActiveSection = useCallback(
    (nextTab) => {
      if (nextTab === 'overview') {
        setSearchParams({}, { replace: true });
      } else {
        setSearchParams({ tab: nextTab }, { replace: true });
      }
    },
    [setSearchParams]
  );
  const [overview, setOverview] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [overviewError, setOverviewError] = useState('');
  const inFlightOverviewRef = useRef(null);

  const loadOverview = useCallback(async () => {
    if (!isAuthenticated) return;
    if (inFlightOverviewRef.current) {
      await inFlightOverviewRef.current;
      return;
    }

    setLoadingOverview(true);
    setOverviewError('');

    const task = fetchAdminOverviewRequest()
      .then((data) => {
        setOverview(data);
      })
      .catch((err) => {
        if (Number(err?.status) === 401) {
          markUnauthenticated?.();
          return;
        }
        setOverviewError(err.message || 'Unable to load dashboard telemetry.');
      })
      .finally(() => {
        inFlightOverviewRef.current = null;
        setLoadingOverview(false);
      });

    inFlightOverviewRef.current = task;
    await task;
  }, [isAuthenticated, markUnauthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    loadOverview();
  }, [isAuthenticated, loadOverview]);

  const inboxBadgeCount =
    (overview?.inbox?.unreadContacts || 0) + (overview?.inbox?.pendingRatings || 0);

  const projectStats = overview?.projects || { total: 0, published: 0, draft: 0 };
  const sectionStats = overview?.sections || {
    skills: 0,
    publishedSkills: 0,
    education: 0,
    experience: 0,
    achievements: 0,
    faqs: 0,
  };
  const inboxStats = overview?.inbox || {
    unreadContacts: 0,
    totalContacts: 0,
    pendingRatings: 0,
    totalRatings: 0,
  };

  const shortcuts = [
    {
      id: 'profile',
      title: 'Profile & Bio',
      detail: 'Identity, hero statement, About story, contact & social links.',
      meta: 'Singleton Record',
    },
    {
      id: 'projects',
      title: 'Projects Showcase',
      detail: 'Flagships, case study overviews, media URLs, draft/publish state.',
      meta: `${projectStats.total} Records`,
    },
    {
      id: 'skills',
      title: 'Technical Skills',
      detail: 'Categorized capabilities, icon keys, ordering & visibility.',
      meta: `${sectionStats.skills} Skills`,
    },
    {
      id: 'education',
      title: 'Education',
      detail: 'Institutions, qualifications, field of study, academic timeline.',
      meta: `${sectionStats.education} Entries`,
    },
    {
      id: 'experience',
      title: 'Experience',
      detail: 'Roles, organizations, dates, engineering stack & visibility.',
      meta: `${sectionStats.experience} Entries`,
    },
    {
      id: 'achievements',
      title: 'Achievements',
      detail: 'Certifications, awards, issuers & verification credentials.',
      meta: `${sectionStats.achievements} Milestones`,
    },
    {
      id: 'faqs',
      title: 'Contact FAQs',
      detail: 'Questions, answers & ordering for the Contact FAQ accordion.',
      meta: `${sectionStats.faqs || 0} FAQs`,
    },
    {
      id: 'resume',
      title: 'Resume Config',
      detail: 'Google Drive source URL, download link & public visibility.',
      meta: 'Document Config',
    },
    {
      id: 'inbox',
      title: 'Inbox & Ratings',
      detail: 'Review contact inquiries and moderate visitor portfolio ratings.',
      meta: `${inboxBadgeCount} Attention`,
    },
    {
      id: 'security',
      title: 'Account Security',
      detail: 'Update administrator password and revoke active console sessions.',
      meta: 'Auth & Sessions',
    },
  ];

  const renderSectionContent = () => {
    if (activeSection === 'profile') {
      return <AdminProfilePanel onMutation={loadOverview} />;
    }
    if (activeSection === 'projects') {
      return <AdminProjectsPanel onMutation={loadOverview} />;
    }
    if (ENTITY_PANEL_CONFIGS[activeSection]) {
      return (
        <AdminEntityManager
          key={activeSection}
          config={ENTITY_PANEL_CONFIGS[activeSection]}
          onMutation={loadOverview}
        />
      );
    }
    if (activeSection === 'resume') {
      return <AdminResumePanel onMutation={loadOverview} />;
    }
    if (activeSection === 'inbox') {
      return <AdminInboxPanel onMutation={loadOverview} />;
    }
    if (activeSection === 'security') {
      return <AdminSecurityPanel onMutation={loadOverview} />;
    }

    return (
      <div className="admin-overview-stack">
        <div className="admin-overview-toolbar">
          <div>
            <h2 className="admin-section-heading">Portfolio Command Overview</h2>
            <p className="admin-section-copy">
              Live database counts, content shortcuts, and recent administrative activity.
            </p>
          </div>
          <button
            type="button"
            className="admin-refresh-btn"
            onClick={loadOverview}
            disabled={loadingOverview}
          >
            <FaSyncAlt className={loadingOverview ? 'is-spinning' : ''} aria-hidden="true" />
            <span>{loadingOverview ? 'Syncing...' : 'Refresh Stats'}</span>
          </button>
        </div>

        {overviewError && (
          <div className="admin-error-banner" role="alert">
            <span>{overviewError}</span>
            <button type="button" className="admin-retry-link" onClick={loadOverview}>
              Retry
            </button>
          </div>
        )}

        <div className="admin-kpi-grid" aria-label="Portfolio project and inbox KPIs">
          <div className="admin-kpi-card monolith-surface">
            <span className="admin-kpi-label">Total Projects</span>
            <span className="admin-kpi-value">{projectStats.total}</span>
          </div>
          <div className="admin-kpi-card monolith-surface">
            <span className="admin-kpi-label">Published Projects</span>
            <span className="admin-kpi-value is-accent">{projectStats.published}</span>
          </div>
          <div className="admin-kpi-card monolith-surface">
            <span className="admin-kpi-label">Draft Projects</span>
            <span className="admin-kpi-value">{projectStats.draft}</span>
          </div>
          <div className="admin-kpi-card monolith-surface">
            <span className="admin-kpi-label">Unread Messages</span>
            <span className="admin-kpi-value">{inboxStats.unreadContacts}</span>
          </div>
          <div className="admin-kpi-card monolith-surface">
            <span className="admin-kpi-label">Pending Ratings</span>
            <span className="admin-kpi-value">{inboxStats.pendingRatings}</span>
          </div>
        </div>

        <section className="admin-panel" aria-labelledby="admin-shortcuts-heading">
          <div className="admin-panel-head">
            <h3 id="admin-shortcuts-heading">Content Management Modules</h3>
          </div>
          <div className="admin-shortcuts-grid">
            {shortcuts.map((card) => (
              <button
                key={card.id}
                type="button"
                className="admin-shortcut-card monolith-surface"
                onClick={() => setActiveSection(card.id)}
              >
                <div className="admin-shortcut-top">
                  <span className="admin-shortcut-meta">{card.meta}</span>
                  <FaArrowRight className="admin-shortcut-arrow" aria-hidden="true" />
                </div>
                <h4 className="admin-shortcut-title">{card.title}</h4>
                <p className="admin-shortcut-detail">{card.detail}</p>
              </button>
            ))}
          </div>
        </section>

        <section
          className="admin-panel monolith-surface admin-audit-panel"
          aria-labelledby="admin-audit-heading"
        >
          <div className="admin-panel-head">
            <h3 id="admin-audit-heading">Recent Content &amp; Security Updates</h3>
          </div>
          {Array.isArray(overview?.recentUpdates) && overview.recentUpdates.length > 0 ? (
            <ul className="admin-audit-list">
              {overview.recentUpdates.map((item, idx) => (
                <li key={`${item._id || item.createdAt}-${idx}`} className="admin-audit-row">
                  <div className="admin-audit-badges">
                    <span className="admin-audit-action">{item.action}</span>
                    <span className="admin-audit-entity">{item.entityType}</span>
                  </div>
                  <span className="admin-audit-summary">{item.summary}</span>
                  <span className="admin-audit-time">{formatAuditTimestamp(item.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="admin-empty-copy">
              {loadingOverview
                ? 'Loading recent audit ledger...'
                : 'No administrative audit activity recorded yet.'}
            </p>
          )}
        </section>
      </div>
    );
  };

  return (
    <AdminLayout
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      inboxBadgeCount={inboxBadgeCount}
    >
      {renderSectionContent()}
    </AdminLayout>
  );
}

export default AdminDashboardPage;
