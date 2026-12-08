import React, { useCallback, useEffect, useState } from 'react';
import { FaArchive, FaCheck, FaEnvelopeOpen, FaStar, FaTimes, FaTrash } from 'react-icons/fa';
import {
  deleteAdminContact,
  deleteAdminRating,
  fetchAdminContacts,
  fetchAdminRatings,
  updateAdminContactStatus,
  updateAdminRatingModeration,
} from '../../services/adminService';
import { ConfirmDialog } from './ConfirmDialog';
import './AdminCmsPanels.css';

export function AdminInboxPanel({ onMutation }) {
  const [subTab, setSubTab] = useState('contacts'); // 'contacts' | 'ratings'
  const [contacts, setContacts] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'contact'|'rating', item }
  const [deleting, setDeleting] = useState(false);

  const loadInboxData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [contactRows, ratingRows] = await Promise.all([
        fetchAdminContacts(),
        fetchAdminRatings(),
      ]);
      setContacts(Array.isArray(contactRows) ? contactRows : []);
      setRatings(Array.isArray(ratingRows) ? ratingRows : []);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to load inbox and ratings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInboxData();
  }, [loadInboxData]);

  const handleContactStatus = async (id, status) => {
    setErrorMsg('');
    try {
      await updateAdminContactStatus(id, status);
      await loadInboxData();
      onMutation?.();
      setSuccessMsg(`Message marked as ${status}.`);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update contact status.');
    }
  };

  const handleRatingModeration = async (id, moderationStatus) => {
    setErrorMsg('');
    try {
      await updateAdminRatingModeration(id, moderationStatus);
      await loadInboxData();
      onMutation?.();
      setSuccessMsg(`Rating marked as ${moderationStatus}.`);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to moderate rating.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setErrorMsg('');
    try {
      if (deleteTarget.type === 'contact') {
        await deleteAdminContact(deleteTarget.item._id);
        setSuccessMsg('Contact message deleted.');
      } else {
        await deleteAdminRating(deleteTarget.item._id);
        setSuccessMsg('Rating entry deleted.');
      }
      setDeleteTarget(null);
      await loadInboxData();
      onMutation?.();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete entry.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-cms-stack">
      <div className="admin-cms-head">
        <div>
          <h2 className="admin-section-heading">Inbox &amp; Rating Moderation</h2>
          <p className="admin-section-copy">
            Review visitor inquiries from the Contact page and moderate portfolio feedback ratings.
          </p>
        </div>

        <div className="admin-tabs-bar" role="tablist" aria-label="Inbox sections">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'contacts'}
            className={`admin-tab-btn ${subTab === 'contacts' ? 'is-active' : ''}`}
            onClick={() => setSubTab('contacts')}
          >
            Messages ({contacts.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'ratings'}
            className={`admin-tab-btn ${subTab === 'ratings' ? 'is-active' : ''}`}
            onClick={() => setSubTab('ratings')}
          >
            Ratings ({ratings.length})
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="admin-banner admin-banner-success" role="status">
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="admin-banner admin-banner-error" role="alert">
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <p className="admin-empty-copy">Loading submissions...</p>
      ) : subTab === 'contacts' ? (
        contacts.length === 0 ? (
          <div className="monolith-surface admin-record-row">
            <p className="admin-empty-copy">No contact messages recorded yet.</p>
          </div>
        ) : (
          <div className="admin-records-list">
            {contacts.map((c) => (
              <div key={c._id} className="admin-record-row monolith-surface">
                <div className="admin-record-main">
                  <div className="admin-record-title-row">
                    <h3 className="admin-record-title">{c.name}</h3>
                    <span
                      className={`admin-badge ${
                        c.status === 'new'
                          ? 'admin-badge-draft'
                          : c.status === 'read'
                            ? 'admin-badge-published'
                            : 'admin-badge-hidden'
                      }`}
                    >
                      {c.status}
                    </span>
                    <span className="admin-record-sub">{c.email}</span>
                  </div>
                  <p className="admin-record-sub">{c.message}</p>
                </div>

                <div className="admin-record-actions">
                  {c.status !== 'read' && (
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      onClick={() => handleContactStatus(c._id, 'read')}
                    >
                      <FaEnvelopeOpen aria-hidden="true" />
                      <span>Mark Read</span>
                    </button>
                  )}
                  {c.status !== 'archived' && (
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      onClick={() => handleContactStatus(c._id, 'archived')}
                    >
                      <FaArchive aria-hidden="true" />
                      <span>Archive</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="admin-btn-danger"
                    onClick={() => setDeleteTarget({ type: 'contact', item: c })}
                  >
                    <FaTrash aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : ratings.length === 0 ? (
        <div className="monolith-surface admin-record-row">
          <p className="admin-empty-copy">No portfolio ratings submitted yet.</p>
        </div>
      ) : (
        <div className="admin-records-list">
          {ratings.map((r) => (
            <div key={r._id} className="admin-record-row monolith-surface">
              <div className="admin-record-main">
                <div className="admin-record-title-row">
                  <h3 className="admin-record-title">
                    <FaStar style={{ color: 'var(--accent-primary)', marginRight: '0.35rem' }} aria-hidden="true" />
                    {r.rating} / 5
                  </h3>
                  <span
                    className={`admin-badge ${
                      r.moderationStatus === 'approved'
                        ? 'admin-badge-published'
                        : r.moderationStatus === 'rejected'
                          ? 'admin-badge-hidden'
                          : 'admin-badge-draft'
                    }`}
                  >
                    {r.moderationStatus}
                  </span>
                </div>
                <p className="admin-record-sub">
                  {r.feedback ? r.feedback : 'No written feedback left.'}
                </p>
              </div>

              <div className="admin-record-actions">
                {r.moderationStatus !== 'approved' && (
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={() => handleRatingModeration(r._id, 'approved')}
                  >
                    <FaCheck aria-hidden="true" />
                    <span>Approve</span>
                  </button>
                )}
                {r.moderationStatus !== 'rejected' && (
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={() => handleRatingModeration(r._id, 'rejected')}
                  >
                    <FaTimes aria-hidden="true" />
                    <span>Reject</span>
                  </button>
                )}
                <button
                  type="button"
                  className="admin-btn-danger"
                  onClick={() => setDeleteTarget({ type: 'rating', item: r })}
                >
                  <FaTrash aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Confirm Deletion"
        message={
          deleteTarget?.type === 'contact'
            ? `Delete inquiry from "${deleteTarget?.item?.name}"?`
            : `Delete ${deleteTarget?.item?.rating}★ rating entry?`
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default AdminInboxPanel;
