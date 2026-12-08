import React, { useEffect, useState } from 'react';
import { FaPlus, FaSave, FaTrash } from 'react-icons/fa';
import { fetchAdminProfile, saveAdminProfile } from '../../services/adminService';
import { AVAILABLE_ICON_KEYS } from '../../utils/iconRegistry';
import { AdminMediaField } from './AdminMediaField';
import './AdminCmsPanels.css';

const EMPTY_PROFILE = {
  fullName: '',
  professionalTitle: '',
  heroGreeting: '',
  shortIntroduction: '',
  aboutHeadline: '',
  aboutDescription: '',
  philosophyQuote: '',
  locationBadge: '',
  profileImage: '',
  aboutImage: '',
  email: '',
  phone: '',
  location: '',
  socialLinks: [],
  highlights: [],
  interests: [],
  status: 'published',
};

export function AdminProfilePanel({ onMutation }) {
  const [form, setForm] = useState(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;
    fetchAdminProfile()
      .then((data) => {
        if (!active || !data) return;
        setForm({
          ...EMPTY_PROFILE,
          ...data,
          socialLinks: Array.isArray(data.socialLinks) ? data.socialLinks : [],
          highlights: Array.isArray(data.highlights) ? data.highlights : [],
          interests: Array.isArray(data.interests) ? data.interests : [],
        });
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message || 'Failed to load profile.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSocialChange = (idx, key, value) => {
    setForm((prev) => {
      const next = [...prev.socialLinks];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, socialLinks: next };
    });
  };

  const handleAddSocial = () => {
    setForm((prev) => ({
      ...prev,
      socialLinks: [...prev.socialLinks, { name: '', url: '', iconKey: 'globe' }],
    }));
  };

  const handleRemoveSocial = (idx) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const updated = await saveAdminProfile(form);
      if (updated) {
        setForm((prev) => ({ ...prev, ...updated }));
      }
      setSuccessMsg('Portfolio profile and social links saved.');
      onMutation?.();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="admin-empty-copy">Loading profile configuration...</p>;
  }

  return (
    <div className="admin-cms-stack">
      <div className="admin-cms-head">
        <div>
          <h2 className="admin-section-heading">Profile, Biography &amp; Social Channels</h2>
          <p className="admin-section-copy">
            Update public identity headings, About narrative, portraits, contact info, and external social links.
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
          <div className="admin-field">
            <label htmlFor="prof-fullname" className="admin-field-label">Full Name</label>
            <input
              id="prof-fullname"
              type="text"
              className="admin-input"
              value={form.fullName}
              onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="prof-title" className="admin-field-label">Professional Title</label>
            <input
              id="prof-title"
              type="text"
              className="admin-input"
              value={form.professionalTitle}
              onChange={(e) => setForm((p) => ({ ...p, professionalTitle: e.target.value }))}
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="prof-greeting" className="admin-field-label">Hero Greeting Eyebrow</label>
            <input
              id="prof-greeting"
              type="text"
              className="admin-input"
              value={form.heroGreeting}
              onChange={(e) => setForm((p) => ({ ...p, heroGreeting: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="prof-badge" className="admin-field-label">Location / Education Plate</label>
            <input
              id="prof-badge"
              type="text"
              className="admin-input"
              value={form.locationBadge}
              onChange={(e) => setForm((p) => ({ ...p, locationBadge: e.target.value }))}
            />
          </div>

          <div className="admin-field admin-form-col-full">
            <label htmlFor="prof-short-intro" className="admin-field-label">Short Introduction</label>
            <textarea
              id="prof-short-intro"
              className="admin-textarea"
              value={form.shortIntroduction}
              onChange={(e) => setForm((p) => ({ ...p, shortIntroduction: e.target.value }))}
              required
            />
          </div>

          <div className="admin-field admin-form-col-full">
            <label htmlFor="prof-about-desc" className="admin-field-label">About Description</label>
            <textarea
              id="prof-about-desc"
              className="admin-textarea"
              rows={6}
              value={form.aboutDescription}
              onChange={(e) => setForm((p) => ({ ...p, aboutDescription: e.target.value }))}
              required
            />
          </div>

          <div className="admin-field admin-form-col-full">
            <label htmlFor="prof-quote" className="admin-field-label">Engineering Philosophy Quote</label>
            <input
              id="prof-quote"
              type="text"
              className="admin-input"
              value={form.philosophyQuote}
              onChange={(e) => setForm((p) => ({ ...p, philosophyQuote: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="prof-email" className="admin-field-label">Contact Email</label>
            <input
              id="prof-email"
              type="email"
              className="admin-input"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="prof-phone" className="admin-field-label">Phone (Optional)</label>
            <input
              id="prof-phone"
              type="text"
              className="admin-input"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="prof-location" className="admin-field-label">City / Region (Optional)</label>
            <input
              id="prof-location"
              type="text"
              className="admin-input"
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="prof-status" className="admin-field-label">Profile Status</label>
            <select
              id="prof-status"
              className="admin-select"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          <AdminMediaField
            id="prof-img"
            label="Profile Image URL (Blank uses built-in asset)"
            value={form.profileImage}
            onChange={(val) => setForm((p) => ({ ...p, profileImage: val }))}
            emptyHint="Currently using the bundled profile portrait WebP."
          />

          <AdminMediaField
            id="prof-about-img"
            label="About Portrait URL (Blank uses built-in asset)"
            value={form.aboutImage}
            onChange={(val) => setForm((p) => ({ ...p, aboutImage: val }))}
            emptyHint="Currently using the bundled About portrait WebP."
          />

          <div className="admin-field admin-form-col-full">
            <div className="admin-cms-head" style={{ marginBottom: '0.4rem' }}>
              <span className="admin-field-label">Social Links</span>
              <button type="button" className="admin-btn-secondary" onClick={handleAddSocial}>
                <FaPlus aria-hidden="true" />
                <span>Add Social Link</span>
              </button>
            </div>

            <div className="admin-repeater-box">
              {form.socialLinks.length === 0 ? (
                <p className="admin-empty-copy">No social links configured.</p>
              ) : (
                form.socialLinks.map((social, idx) => (
                  <div key={`social-${idx}`} className="admin-repeater-row">
                    <input
                      type="text"
                      className="admin-input"
                      aria-label={`Social ${idx + 1} name`}
                      placeholder="GitHub / LinkedIn"
                      value={social.name}
                      onChange={(e) => handleSocialChange(idx, 'name', e.target.value)}
                      required
                    />
                    <input
                      type="url"
                      className="admin-input"
                      aria-label={`Social ${idx + 1} URL`}
                      placeholder="https://..."
                      value={social.url}
                      onChange={(e) => handleSocialChange(idx, 'url', e.target.value)}
                      required
                    />
                    <select
                      className="admin-select"
                      aria-label={`Social ${idx + 1} icon`}
                      value={social.iconKey || 'globe'}
                      onChange={(e) => handleSocialChange(idx, 'iconKey', e.target.value)}
                    >
                      {AVAILABLE_ICON_KEYS.map((key) => (
                        <option key={key} value={key}>
                          {key}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="admin-btn-danger"
                      aria-label={`Remove ${social.name || `social ${idx + 1}`}`}
                      onClick={() => handleRemoveSocial(idx)}
                    >
                      <FaTrash aria-hidden="true" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="admin-form-actions">
          <button type="submit" className="admin-btn-primary" disabled={saving}>
            <FaSave aria-hidden="true" />
            <span>{saving ? 'Saving Profile...' : 'Save Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminProfilePanel;
