import React, { useCallback, useEffect, useState } from 'react';
import { FaEdit, FaEye, FaEyeSlash, FaPlus, FaStar, FaTrash } from 'react-icons/fa';
import {
  createAdminProject,
  deleteAdminProject,
  fetchAdminProjects,
  updateAdminProject,
} from '../../services/adminService';
import {
  CURATED_PROJECT_ASSETS,
  getGoogleDriveImageFallbackUrl,
  isSafeMediaUrl,
  resolveMediaImageUrl,
} from '../../utils/mediaHelpers';
import { AdminMediaField } from './AdminMediaField';
import { ConfirmDialog } from './ConfirmDialog';
import './AdminCmsPanels.css';

const MAX_CUSTOM_SECTIONS = 8;

const EMPTY_PROJECT_FORM = {
  id: '',
  title: '',
  description: '',
  overview: '',
  architecture: '',
  engineeringDecisions: '',
  challenges: '',
  solutions: '',
  sectionGroup: 'signature',
  tagsText: '',
  liveLink: '',
  codeLink: '',
  image: '',
  imagesText: '',
  gallery: [],
  customSections: [],
  videoUrl: '',
  featured: false,
  order: 0,
  status: 'published',
  isVisible: true,
};

function SafeGalleryThumb({ url, alt }) {
  const [phase, setPhase] = useState('primary'); // 'primary' | 'fallback' | 'broken'

  const primarySrc = resolveMediaImageUrl(url);
  const fallbackSrc = getGoogleDriveImageFallbackUrl(url);
  const src = phase === 'fallback' && fallbackSrc ? fallbackSrc : primarySrc;

  if (!src || phase === 'broken') {
    return (
      <span className="admin-gallery-thumb-broken" title="Image preview unavailable">
        Unavailable
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className="admin-media-thumb"
      onError={() => {
        if (phase === 'primary' && fallbackSrc) {
          setPhase('fallback');
        } else {
          setPhase('broken');
        }
      }}
    />
  );
}

export function AdminProjectsPanel({ onMutation }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [editingKey, setEditingKey] = useState(null); // null | 'new' | project._id or slug
  const [form, setForm] = useState(EMPTY_PROJECT_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingKey, setTogglingKey] = useState(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchAdminProjects();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to load projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleOpenNew = () => {
    setForm(EMPTY_PROJECT_FORM);
    setEditingKey('new');
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleOpenEdit = (project) => {
    setForm({
      id: project.id || '',
      title: project.title || '',
      description: project.description || '',
      overview: project.overview || '',
      architecture: project.architecture || '',
      engineeringDecisions: project.engineeringDecisions || '',
      challenges: project.challenges || '',
      solutions: project.solutions || '',
      sectionGroup: project.sectionGroup === 'experiment' ? 'experiment' : 'signature',
      tagsText: Array.isArray(project.tags) ? project.tags.join(', ') : '',
      liveLink: project.liveLink || '',
      codeLink: project.codeLink || '',
      image: project.image || '',
      imagesText: Array.isArray(project.images) ? project.images.join('\n') : '',
      gallery: Array.isArray(project.gallery)
        ? project.gallery.map((g, i) => ({
            url: g?.url || '',
            caption: g?.caption || '',
            order: g?.order ?? i,
          }))
        : [],
      customSections: Array.isArray(project.customSections)
        ? project.customSections.map((sec, i) => ({
            title: sec?.title || '',
            body: sec?.body || '',
            order: sec?.order ?? i,
          }))
        : [],
      videoUrl: project.videoUrl || '',
      featured: Boolean(project.featured),
      order: project.order ?? 0,
      status: project.status === 'draft' ? 'draft' : 'published',
      isVisible: project.isVisible !== false,
    });
    setEditingKey(project._id || project.id);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleGalleryChange = (idx, key, val) => {
    setForm((prev) => {
      const next = [...prev.gallery];
      next[idx] = { ...next[idx], [key]: val };
      return { ...prev, gallery: next };
    });
  };

  const handleAddGalleryItem = () => {
    setForm((prev) => ({
      ...prev,
      gallery: [...prev.gallery, { url: '', caption: '', order: prev.gallery.length }],
    }));
  };

  const handleRemoveGalleryItem = (idx) => {
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== idx),
    }));
  };

  const handleCustomSectionChange = (idx, key, val) => {
    setForm((prev) => {
      const next = [...prev.customSections];
      next[idx] = { ...next[idx], [key]: val };
      return { ...prev, customSections: next };
    });
  };

  const handleAddCustomSection = () => {
    setForm((prev) => {
      if ((prev.customSections || []).length >= MAX_CUSTOM_SECTIONS) {
        return prev;
      }
      return {
        ...prev,
        customSections: [
          ...prev.customSections,
          { title: '', body: '', order: prev.customSections.length },
        ],
      };
    });
  };

  const handleRemoveCustomSection = (idx) => {
    setForm((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    const payload = {
      id: form.id.trim().toLowerCase(),
      title: form.title.trim(),
      description: form.description.trim(),
      overview: form.overview.trim(),
      architecture: form.architecture.trim(),
      engineeringDecisions: form.engineeringDecisions.trim(),
      challenges: form.challenges.trim(),
      solutions: form.solutions.trim(),
      sectionGroup: form.sectionGroup === 'experiment' ? 'experiment' : 'signature',
      tags: form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      liveLink: form.liveLink.trim(),
      codeLink: form.codeLink.trim(),
      image: form.image.trim(),
      images: form.imagesText
        .split('\n')
        .map((u) => u.trim())
        .filter(Boolean),
      gallery: (form.gallery || [])
        .filter((item) => item.url && item.url.trim())
        .map((item, idx) => ({
          url: item.url.trim(),
          caption: (item.caption || '').trim(),
          order: Number(item.order ?? idx) || 0,
        })),
      customSections: (form.customSections || [])
        .filter((sec) => sec.title && sec.title.trim())
        .map((sec, idx) => ({
          title: sec.title.trim(),
          body: (sec.body || '').trim(),
          order: Number(sec.order ?? idx) || 0,
        })),
      videoUrl: form.videoUrl.trim(),
      featured: Boolean(form.featured),
      order: Number(form.order) || 0,
      status: form.status,
      isVisible: Boolean(form.isVisible),
    };

    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (editingKey === 'new') {
        await createAdminProject(payload);
        setSuccessMsg(`Created project "${payload.title}".`);
      } else {
        await updateAdminProject(editingKey, payload);
        setSuccessMsg(`Updated project "${payload.title}".`);
      }
      setEditingKey(null);
      await loadProjects();
      onMutation?.();
    } catch (err) {
      setErrorMsg(err.message || 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (project) => {
    const rowKey = project._id || project.id;
    if (saving || togglingKey) return;
    const nextStatus = project.status === 'draft' ? 'published' : 'draft';
    setTogglingKey(rowKey);
    setErrorMsg('');
    try {
      await updateAdminProject(rowKey, { status: nextStatus }, { partial: true });
      await loadProjects();
      onMutation?.();
      setSuccessMsg(`"${project.title}" marked as ${nextStatus}.`);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to update publication state.');
    } finally {
      setTogglingKey(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setErrorMsg('');
    try {
      await deleteAdminProject(deleteTarget._id || deleteTarget.id);
      setDeleteTarget(null);
      await loadProjects();
      onMutation?.();
      setSuccessMsg('Project deleted.');
    } catch (err) {
      setErrorMsg(err.message || 'Unable to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-cms-stack">
      <div className="admin-cms-head">
        <div>
          <h2 className="admin-section-heading">Projects Showcase Manager</h2>
          <p className="admin-section-copy">
            Manage project thumbnails, case-study overviews, gallery URLs, videos, links, and draft/published visibility.
          </p>
        </div>
        <button type="button" className="admin-btn-primary" onClick={handleOpenNew}>
          <FaPlus aria-hidden="true" />
          <span>New Project</span>
        </button>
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

      {editingKey !== null && (
        <form className="admin-form-card monolith-surface" onSubmit={handleSubmit}>
          <h3 className="admin-record-title">
            {editingKey === 'new' ? 'Create Project' : 'Edit Project'}
          </h3>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="proj-id" className="admin-field-label">Slug ID</label>
              <input
                id="proj-id"
                type="text"
                className="admin-input"
                placeholder="e.g. flagship-analytics"
                value={form.id}
                onChange={(e) => setForm((p) => ({ ...p, id: e.target.value }))}
                required
              />
            </div>

            <div className="admin-field">
              <label htmlFor="proj-title" className="admin-field-label">Project Title</label>
              <input
                id="proj-title"
                type="text"
                className="admin-input"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </div>

            <div className="admin-field admin-form-col-full">
              <label htmlFor="proj-desc" className="admin-field-label">Summary Description</label>
              <textarea
                id="proj-desc"
                className="admin-textarea"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                required
              />
            </div>

            <div className="admin-field admin-form-col-full">
              <label htmlFor="proj-overview" className="admin-field-label">Detailed Overview (Modal / Case Study)</label>
              <textarea
                id="proj-overview"
                className="admin-textarea"
                value={form.overview}
                onChange={(e) => setForm((p) => ({ ...p, overview: e.target.value }))}
                placeholder="Architecture notes, key trade-offs, outcomes..."
              />
            </div>

            <div className="admin-field admin-form-col-full">
              <label htmlFor="proj-architecture" className="admin-field-label">Technical Architecture (Detail Page)</label>
              <textarea
                id="proj-architecture"
                className="admin-textarea"
                value={form.architecture}
                onChange={(e) => setForm((p) => ({ ...p, architecture: e.target.value }))}
                placeholder="System components, data flow, API boundaries..."
              />
            </div>

            <div className="admin-field admin-form-col-full">
              <label htmlFor="proj-decisions" className="admin-field-label">Engineering Decisions (Detail Page)</label>
              <textarea
                id="proj-decisions"
                className="admin-textarea"
                value={form.engineeringDecisions}
                onChange={(e) => setForm((p) => ({ ...p, engineeringDecisions: e.target.value }))}
                placeholder="Why key frameworks, storage, or patterns were selected..."
              />
            </div>

            <div className="admin-field">
              <label htmlFor="proj-challenges" className="admin-field-label">Challenges Faced (Detail Page)</label>
              <textarea
                id="proj-challenges"
                className="admin-textarea"
                value={form.challenges}
                onChange={(e) => setForm((p) => ({ ...p, challenges: e.target.value }))}
                placeholder="Technical bottlenecks or constraints..."
              />
            </div>

            <div className="admin-field">
              <label htmlFor="proj-solutions" className="admin-field-label">Solutions Implemented (Detail Page)</label>
              <textarea
                id="proj-solutions"
                className="admin-textarea"
                value={form.solutions}
                onChange={(e) => setForm((p) => ({ ...p, solutions: e.target.value }))}
                placeholder="How each challenge was engineered and verified..."
              />
            </div>

            <div className="admin-field admin-form-col-full">
              <div className="admin-cms-head" style={{ marginBottom: '0.4rem' }}>
                <div>
                  <span className="admin-field-label">
                    Project-Specific Custom Sections (Optional Case Study Cards)
                  </span>
                  <span
                    id="custom-sections-limit-note"
                    className={`admin-limit-note ${
                      (form.customSections || []).length >= MAX_CUSTOM_SECTIONS ? 'is-limit' : ''
                    }`}
                    aria-live="polite"
                  >
                    {(form.customSections || []).length >= MAX_CUSTOM_SECTIONS
                      ? `Maximum of ${MAX_CUSTOM_SECTIONS} custom sections reached.`
                      : `${(form.customSections || []).length} / ${MAX_CUSTOM_SECTIONS} custom sections`}
                  </span>
                </div>
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={handleAddCustomSection}
                  disabled={(form.customSections || []).length >= MAX_CUSTOM_SECTIONS}
                  aria-describedby="custom-sections-limit-note"
                >
                  <FaPlus aria-hidden="true" />
                  <span>Add Custom Section</span>
                </button>
              </div>
              <div className="admin-repeater-box">
                {(form.customSections || []).length === 0 ? (
                  <p className="admin-empty-copy">
                    No custom sections added yet. Add project-specific notes (e.g. Database Schema, Security Model, Real-Time Flow).
                  </p>
                ) : (
                  form.customSections.map((sec, idx) => (
                    <div key={`csec-${idx}`} className="admin-repeater-section-card">
                      <div className="admin-repeater-section-head">
                        <input
                          type="text"
                          className="admin-input"
                          aria-label={`Custom section ${idx + 1} title`}
                          placeholder="Section title (e.g. WebSocket Synchronization)"
                          value={sec.title}
                          onChange={(e) => handleCustomSectionChange(idx, 'title', e.target.value)}
                          required
                        />
                        <input
                          type="number"
                          className="admin-input"
                          aria-label={`Custom section ${idx + 1} order`}
                          value={sec.order ?? idx}
                          onChange={(e) => handleCustomSectionChange(idx, 'order', e.target.value)}
                        />
                        <button
                          type="button"
                          className="admin-btn-danger"
                          aria-label={`Remove custom section ${idx + 1}`}
                          onClick={() => handleRemoveCustomSection(idx)}
                        >
                          <FaTrash aria-hidden="true" />
                        </button>
                      </div>
                      <textarea
                        className="admin-textarea"
                        aria-label={`Custom section ${idx + 1} content`}
                        placeholder="Add paragraphs or '-' bullet points for scannable case study formatting..."
                        value={sec.body}
                        onChange={(e) => handleCustomSectionChange(idx, 'body', e.target.value)}
                      />
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="admin-field admin-form-col-full">
              <label htmlFor="proj-tags" className="admin-field-label">Technologies (comma-separated)</label>
              <input
                id="proj-tags"
                type="text"
                className="admin-input"
                placeholder="React, Node.js, MongoDB"
                value={form.tagsText}
                onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
              />
            </div>

            <AdminMediaField
              id="proj-image"
              label="Primary Thumbnail URL"
              value={form.image}
              onChange={(val) => setForm((p) => ({ ...p, image: val }))}
              placeholder="/projects/portfolio.webp or https://..."
              curatedAssets={CURATED_PROJECT_ASSETS}
            />

            <AdminMediaField
              id="proj-video"
              label="Video Preview URL (Optional)"
              kind="video"
              value={form.videoUrl}
              onChange={(val) => setForm((p) => ({ ...p, videoUrl: val }))}
              placeholder="https://youtube.com/... or https://.../demo.mp4"
            />

            <div className="admin-field admin-form-col-full">
              <div className="admin-cms-head" style={{ marginBottom: '0.4rem' }}>
                <span className="admin-field-label">Ordered Gallery Screenshots &amp; Captions (Supports Google Drive Links)</span>
                <button type="button" className="admin-btn-secondary" onClick={handleAddGalleryItem}>
                  <FaPlus aria-hidden="true" />
                  <span>Add Gallery Image</span>
                </button>
              </div>
              <div className="admin-repeater-box">
                {(form.gallery || []).length === 0 ? (
                  <p className="admin-empty-copy">
                    No captioned gallery items yet. Add ordered items here or list quick URLs below.
                  </p>
                ) : (
                  form.gallery.map((gItem, idx) => {
                    const hasSafeGalleryUrl = isSafeMediaUrl(gItem.url);
                    return (
                      <div key={`gal-${idx}`} className="admin-repeater-gallery-item">
                        <div className="admin-repeater-row">
                          <input
                            type="url"
                            className="admin-input"
                            aria-label={`Gallery ${idx + 1} URL`}
                            placeholder="https://drive.google.com/file/d/.../view or /projects/..."
                            value={gItem.url}
                            onChange={(e) => handleGalleryChange(idx, 'url', e.target.value)}
                          />
                          <input
                            type="text"
                            className="admin-input"
                            aria-label={`Gallery ${idx + 1} caption`}
                            placeholder="Screenshot caption (optional)"
                            value={gItem.caption}
                            onChange={(e) => handleGalleryChange(idx, 'caption', e.target.value)}
                          />
                          <input
                            type="number"
                            className="admin-input"
                            aria-label={`Gallery ${idx + 1} order`}
                            value={gItem.order ?? idx}
                            onChange={(e) => handleGalleryChange(idx, 'order', e.target.value)}
                          />
                          <button
                            type="button"
                            className="admin-btn-danger"
                            aria-label={`Remove gallery item ${idx + 1}`}
                            onClick={() => handleRemoveGalleryItem(idx)}
                          >
                            <FaTrash aria-hidden="true" />
                          </button>
                        </div>
                        {gItem.url.trim() && (
                          <div className="admin-repeater-preview-row">
                            {hasSafeGalleryUrl ? (
                              <SafeGalleryThumb
                                key={gItem.url.trim()}
                                url={gItem.url.trim()}
                                alt={gItem.caption || `Gallery preview ${idx + 1}`}
                              />
                            ) : (
                              <span className="admin-gallery-thumb-broken">
                                Unsafe or invalid URL protocol
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="admin-field admin-form-col-full">
              <label htmlFor="proj-images" className="admin-field-label">Additional Gallery Image URLs (one per line)</label>
              <textarea
                id="proj-images"
                className="admin-textarea"
                value={form.imagesText}
                onChange={(e) => setForm((p) => ({ ...p, imagesText: e.target.value }))}
                placeholder="/projects/shot-1.webp"
              />
              {(() => {
                const galleryUrls = form.imagesText
                  .split('\n')
                  .map((u) => u.trim())
                  .filter(isSafeMediaUrl);
                if (galleryUrls.length === 0) return null;
                return (
                  <div className="admin-gallery-strip" aria-label="Additional gallery thumbnails">
                    {galleryUrls.map((url, idx) => (
                      <SafeGalleryThumb
                        key={`${url}-${idx}`}
                        url={url}
                        alt={`Gallery item ${idx + 1}`}
                      />
                    ))}
                  </div>
                );
              })()}
            </div>

            <div className="admin-field">
              <label htmlFor="proj-live" className="admin-field-label">Live Project URL</label>
              <input
                id="proj-live"
                type="url"
                className="admin-input"
                placeholder="https://..."
                value={form.liveLink}
                onChange={(e) => setForm((p) => ({ ...p, liveLink: e.target.value }))}
              />
            </div>

            <div className="admin-field">
              <label htmlFor="proj-code" className="admin-field-label">GitHub Repository URL</label>
              <input
                id="proj-code"
                type="url"
                className="admin-input"
                placeholder="https://github.com/..."
                value={form.codeLink}
                onChange={(e) => setForm((p) => ({ ...p, codeLink: e.target.value }))}
              />
            </div>

            <div className="admin-field">
              <label htmlFor="proj-order" className="admin-field-label">Display Order</label>
              <input
                id="proj-order"
                type="number"
                className="admin-input"
                value={form.order}
                onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
              />
            </div>

            <div className="admin-field">
              <label htmlFor="proj-group" className="admin-field-label">Showcase Group</label>
              <select
                id="proj-group"
                className="admin-select"
                value={form.sectionGroup}
                onChange={(e) => setForm((p) => ({ ...p, sectionGroup: e.target.value }))}
              >
                <option value="signature">Signature Builds</option>
                <option value="experiment">More Experiments</option>
              </select>
            </div>

            <div className="admin-field">
              <label htmlFor="proj-status" className="admin-field-label">Publication Status</label>
              <select
                id="proj-status"
                className="admin-select"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div className="admin-form-col-full admin-checkbox-row">
              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                />
                <span>Featured on Home Spotlight</span>
              </label>

              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  checked={form.isVisible}
                  onChange={(e) => setForm((p) => ({ ...p, isVisible: e.target.checked }))}
                />
                <span>Visible on Public Showcase</span>
              </label>
            </div>
          </div>

          <div className="admin-form-actions">
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setEditingKey(null)}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="admin-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingKey === 'new' ? 'Create Project' : 'Save Project'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="admin-empty-copy">Loading projects...</p>
      ) : projects.length === 0 ? (
        <div className="monolith-surface admin-record-row">
          <p className="admin-empty-copy">No projects found in MongoDB yet.</p>
        </div>
      ) : (
        <div className="admin-records-list">
          {projects.map((proj) => (
            <div key={proj._id || proj.id} className="admin-record-row monolith-surface">
              <div className="admin-record-main">
                <div className="admin-record-title-row">
                  <h3 className="admin-record-title">{proj.title}</h3>
                  <span
                    className={`admin-badge ${
                      proj.status === 'draft' ? 'admin-badge-draft' : 'admin-badge-published'
                    }`}
                  >
                    {proj.status === 'draft' ? 'Draft' : 'Published'}
                  </span>
                  {proj.featured && (
                    <span className="admin-badge admin-badge-draft">
                      <FaStar style={{ marginRight: '0.3rem' }} aria-hidden="true" />
                      Featured
                    </span>
                  )}
                  {proj.isVisible === false && (
                    <span className="admin-badge admin-badge-hidden">Hidden</span>
                  )}
                </div>
                <p className="admin-record-sub">
                  Slug: <code>{proj.id}</code> • Order #{proj.order ?? 0} • {(proj.tags || []).slice(0, 5).join(', ')}
                </p>
              </div>

              <div className="admin-record-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => handleToggleStatus(proj)}
                  disabled={togglingKey === (proj._id || proj.id)}
                >
                  {proj.status === 'draft' ? <FaEye aria-hidden="true" /> : <FaEyeSlash aria-hidden="true" />}
                  <span>{proj.status === 'draft' ? 'Publish' : 'Unpublish'}</span>
                </button>
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => handleOpenEdit(proj)}
                >
                  <FaEdit aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className="admin-btn-danger"
                  onClick={() => setDeleteTarget(proj)}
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
        title="Delete Project"
        message={`Are you sure you want to permanently remove "${deleteTarget?.title || ''}"? This cannot be undone.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default AdminProjectsPanel;
