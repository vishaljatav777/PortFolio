import React, { useState } from 'react';
import { FaKey, FaShieldAlt, FaSignOutAlt } from 'react-icons/fa';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import './AdminCmsPanels.css';

function isStrongPassword(password) {
  if (typeof password !== 'string' || password.length < 12 || password.length > 128) {
    return false;
  }
  return (
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

export function AdminSecurityPanel({ onMutation }) {
  const { admin, expiresAt, changePassword, revokeAllSessions } = useAdminAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [confirmRevokeAll, setConfirmRevokeAll] = useState(false);
  const [revokingAll, setRevokingAll] = useState(false);

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    if (savingPassword) return;

    setErrorMsg('');
    setSuccessMsg('');

    if (currentPassword.length < 8) {
      setErrorMsg('Please enter your current password.');
      return;
    }

    if (!isStrongPassword(newPassword)) {
      setErrorMsg(
        'New password must be 12-128 characters and include uppercase, lowercase, numeric, and special characters.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }

    if (newPassword === currentPassword) {
      setErrorMsg('New password must differ from your current password.');
      return;
    }

    setSavingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccessMsg(
        'Admin password updated. Previous sessions on other devices have been revoked.'
      );
      onMutation?.();
    } catch (err) {
      setErrorMsg(err.message || 'Unable to update admin password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleRevokeAll = async () => {
    if (revokingAll) return;
    setRevokingAll(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await revokeAllSessions();
    } catch (err) {
      setErrorMsg(err.message || 'Unable to revoke active sessions.');
      setRevokingAll(false);
    }
  };

  return (
    <div className="admin-cms-stack">
      <div className="admin-cms-head">
        <div>
          <h2 className="admin-section-heading">Account Security &amp; Sessions</h2>
          <p className="admin-section-copy">
            Rotate administrator credentials or immediately revoke all active console sessions.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="admin-banner admin-banner-error" role="alert">
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="admin-banner admin-banner-success" role="status">
          <span>{successMsg}</span>
        </div>
      )}

      <form className="admin-form-card monolith-surface" onSubmit={handlePasswordSubmit} noValidate>
        <div className="admin-panel-head">
          <h3>
            <FaKey aria-hidden="true" /> Update Administrator Password
          </h3>
        </div>

        <div className="admin-form-grid">
          <div className="admin-field admin-form-col-full">
            <label htmlFor="admin-current-password" className="admin-field-label">
              Current Password
            </label>
            <input
              id="admin-current-password"
              type="password"
              autoComplete="current-password"
              className="admin-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="admin-new-password" className="admin-field-label">
              New Password
            </label>
            <input
              id="admin-new-password"
              type="password"
              autoComplete="new-password"
              className="admin-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="admin-confirm-password" className="admin-field-label">
              Confirm New Password
            </label>
            <input
              id="admin-confirm-password"
              type="password"
              autoComplete="new-password"
              className="admin-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <p className="admin-section-copy">
          Changing your password increments tokenVersion, revokes all prior sessions, and refreshes
          your current session automatically.
        </p>

        <div className="admin-cms-head-actions">
          <button type="submit" className="admin-btn-primary" disabled={savingPassword}>
            <FaKey aria-hidden="true" />
            <span>{savingPassword ? 'Updating Password...' : 'Update Password'}</span>
          </button>
        </div>
      </form>

      <section className="admin-form-card monolith-surface" aria-labelledby="admin-revoke-heading">
        <div className="admin-panel-head">
          <h3 id="admin-revoke-heading">
            <FaShieldAlt aria-hidden="true" /> Active Session Controls
          </h3>
        </div>

        <p className="admin-section-copy">
          Signed in as <strong>{admin?.email || 'administrator'}</strong>
          {expiresAt ? ` · Session expires ${new Date(expiresAt).toLocaleString()}` : ''}. Revoking
          all sessions terminates access across all browsers and requires a fresh login.
        </p>

        {!confirmRevokeAll ? (
          <div className="admin-cms-head-actions">
            <button
              type="button"
              className="admin-btn-danger"
              onClick={() => setConfirmRevokeAll(true)}
            >
              <FaSignOutAlt aria-hidden="true" />
              <span>Revoke All Sessions</span>
            </button>
          </div>
        ) : (
          <div className="admin-banner admin-banner-error" role="alert">
            <span>
              Confirm global sign-out? This revokes all sessions including this browser.
            </span>
            <div className="admin-cms-head-actions">
              <button
                type="button"
                className="admin-btn-danger"
                onClick={handleRevokeAll}
                disabled={revokingAll}
              >
                {revokingAll ? 'Revoking...' : 'Confirm Revoke All'}
              </button>
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => setConfirmRevokeAll(false)}
                disabled={revokingAll}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminSecurityPanel;
