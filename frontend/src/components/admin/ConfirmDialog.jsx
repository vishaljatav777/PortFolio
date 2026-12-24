import React, { useEffect, useRef } from 'react';
import { FaExclamationTriangle } from 'react-icons/fa';
import { useScrollLock } from '../../hooks/useScrollLock';
import './ConfirmDialog.css';

export function ConfirmDialog({
  open,
  title = 'Confirm Deletion',
  message,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}) {
  const cancelBtnRef = useRef(null);
  useScrollLock(open);

  useEffect(() => {
    if (!open) return undefined;
    cancelBtnRef.current?.focus();

    const handleKey = (e) => {
      if (e.key === 'Escape' && !busy) {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="admin-dialog-backdrop"
      onClick={() => !busy && onCancel()}
      role="presentation"
    >
      <div
        className="admin-dialog-card monolith-surface"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="admin-confirm-title"
        aria-describedby="admin-confirm-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="admin-dialog-header">
          <span className="admin-dialog-icon" aria-hidden="true">
            <FaExclamationTriangle />
          </span>
          <h3 id="admin-confirm-title" className="admin-dialog-title">
            {title}
          </h3>
        </div>

        <p id="admin-confirm-desc" className="admin-dialog-message">
          {message}
        </p>

        <div className="admin-dialog-actions">
          <button
            ref={cancelBtnRef}
            type="button"
            className="admin-btn-secondary"
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </button>
          <button
            type="button"
            className="admin-btn-danger"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
