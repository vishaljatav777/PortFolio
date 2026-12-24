import React, { useEffect, useState } from 'react';
import { FaSave } from 'react-icons/fa';
import { fetchAdminResume, saveAdminResume } from '../../services/adminService';
import { resolveResumeSources } from '../../utils/resumeDrive';
import './AdminCmsPanels.css';

const EMPTY_RESUME = {
  sourceUrl: '',
  downloadUrl: '',
  externalUrl: '',
  filename: 'Vishal_Resume.pdf',
  lastUpdatedLabel: '',
  documentFormat: 'PDF (Google Drive)',
  summaryNote: '',
  highlightsText: '',
  isVisible: true,
};

function toResumeForm(data) {
  const sources = resolveResumeSources(data.sourceUrl);
  // Older records stored generated links in the optional override fields.
  return {
    ...EMPTY_RESUME,
    ...data,
    downloadUrl: data.downloadUrl === sources.downloadUrl ? '' : data.downloadUrl || '',
    externalUrl: data.externalUrl === sources.externalUrl ? '' : data.externalUrl || '',
    highlightsText: Array.isArray(data.highlights) ? data.highlights.join('\n') : '',
  };
}

export function AdminResumePanel({ onMutation }) {
  const [form, setForm] = useState(EMPTY_RESUME);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;
    fetchAdminResume()
      .then((data) => {
        if (active && data) {
          setForm(toResumeForm(data));
        }
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message || 'Failed to load resume configuration.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const derived = resolveResumeSources(form.sourceUrl);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!derived.isValid) {
      setErrorMsg(derived.errorReason);
      setSuccessMsg('');
      return;
    }
    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const updated = await saveAdminResume({
        ...form,
        highlights: String(form.highlightsText || '')
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      });
      if (updated) {
        setForm(toResumeForm(updated));
      }
      setSuccessMsg('Resume configuration saved.');
      onMutation?.();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save resume configuration.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="admin-empty-copy">Loading resume settings...</p>;
  }

  return (
    <div className="admin-cms-stack">
      <div className="admin-cms-head">
        <div>
          <h2 className="admin-section-heading">Resume Configuration</h2>
          <p className="admin-section-copy">
            Update the Google Drive resume preview link, download URL, filename, and public visibility.
          </p>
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

      <form className="admin-form-card monolith-surface" onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <div className="admin-field admin-form-col-full">
            <label htmlFor="res-source" className="admin-field-label">
              Google Drive or PDF Source URL
            </label>
            <input
              id="res-source"
              type="text"
              className="admin-input"
              value={form.sourceUrl}
              onChange={(e) => setForm((p) => ({ ...p, sourceUrl: e.target.value }))}
              required
              placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
            />
            {form.sourceUrl && (
              <span className="admin-record-sub" style={{ marginTop: '0.25rem' }}>
                {derived.isValid
                  ? `Preview URL: ${derived.previewUrl}`
                  : derived.errorReason}
              </span>
            )}
          </div>

          <div className="admin-field">
            <label htmlFor="res-download" className="admin-field-label">Direct Download URL (Optional Override)</label>
            <input
              id="res-download"
              type="text"
              className="admin-input"
              value={form.downloadUrl}
              onChange={(e) => setForm((p) => ({ ...p, downloadUrl: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="res-external" className="admin-field-label">Open-in-Tab URL (Optional Override)</label>
            <input
              id="res-external"
              type="url"
              className="admin-input"
              value={form.externalUrl}
              onChange={(e) => setForm((p) => ({ ...p, externalUrl: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="res-filename" className="admin-field-label">Download Filename</label>
            <input
              id="res-filename"
              type="text"
              className="admin-input"
              value={form.filename}
              onChange={(e) => setForm((p) => ({ ...p, filename: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="res-updated" className="admin-field-label">Document Revision / Last Updated</label>
            <input
              id="res-updated"
              type="text"
              className="admin-input"
              placeholder="e.g. Updated Dec 2026"
              value={form.lastUpdatedLabel}
              onChange={(e) => setForm((p) => ({ ...p, lastUpdatedLabel: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="res-format" className="admin-field-label">Document Format Label</label>
            <input
              id="res-format"
              type="text"
              className="admin-input"
              placeholder="PDF (Google Drive)"
              value={form.documentFormat}
              onChange={(e) => setForm((p) => ({ ...p, documentFormat: e.target.value }))}
            />
          </div>

          <div className="admin-field admin-form-col-full">
            <label htmlFor="res-summary" className="admin-field-label">Document Summary Note</label>
            <input
              id="res-summary"
              type="text"
              className="admin-input"
              value={form.summaryNote}
              onChange={(e) => setForm((p) => ({ ...p, summaryNote: e.target.value }))}
            />
          </div>

          <div className="admin-field admin-form-col-full">
            <label htmlFor="res-highlights" className="admin-field-label">Resume Highlights (one bullet per line)</label>
            <textarea
              id="res-highlights"
              className="admin-textarea"
              value={form.highlightsText}
              onChange={(e) => setForm((p) => ({ ...p, highlightsText: e.target.value }))}
            />
          </div>

          <div className="admin-checkbox-label">
            <input
              id="res-visible"
              type="checkbox"
              checked={Boolean(form.isVisible)}
              onChange={(e) => setForm((p) => ({ ...p, isVisible: e.target.checked }))}
            />
            <label htmlFor="res-visible">Resume Page Visible to Public</label>
          </div>
        </div>

        <div className="admin-form-actions">
          <button type="submit" className="admin-btn-primary" disabled={saving}>
            <FaSave aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Resume Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminResumePanel;
