import React, { useCallback, useEffect, useState } from 'react';
import { FaEdit, FaEye, FaEyeSlash, FaPlus, FaTrash } from 'react-icons/fa';
import {
  createAdminCollectionItem,
  deleteAdminCollectionItem,
  fetchAdminCollection,
  updateAdminCollectionItem,
} from '../../services/adminService';
import { AdminMediaField } from './AdminMediaField';
import { ConfirmDialog } from './ConfirmDialog';
import './AdminCmsPanels.css';

export function AdminEntityManager({ config, onMutation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [editingId, setEditingId] = useState(null); // null | 'new' | Mongo _id
  const [formValues, setFormValues] = useState(config.initialValues);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchAdminCollection(config.resource);
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(err.message || `Failed to load ${config.plural.toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
  }, [config.resource, config.plural]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const openCreateForm = () => {
    setFormValues({ ...config.initialValues });
    setEditingId('new');
    setErrorMsg('');
    setSuccessMsg('');
  };

  const openEditForm = (item) => {
    const mapped = config.mapToForm
      ? config.mapToForm(item)
      : { ...config.initialValues, ...item };
    setFormValues(mapped);
    setEditingId(item._id);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleFieldChange = (field, rawValue) => {
    setFormValues((prev) => ({
      ...prev,
      [field.name]: field.type === 'checkbox' ? Boolean(rawValue) : rawValue,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    const payload = config.mapToPayload ? config.mapToPayload(formValues) : { ...formValues };
    if (payload.order !== undefined) {
      payload.order = Number(payload.order) || 0;
    }

    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (editingId === 'new') {
        await createAdminCollectionItem(config.resource, payload);
        setSuccessMsg(`${config.singular} created successfully.`);
      } else {
        await updateAdminCollectionItem(config.resource, editingId, payload);
        setSuccessMsg(`${config.singular} updated successfully.`);
      }
      setEditingId(null);
      await loadItems();
      onMutation?.();
    } catch (err) {
      setErrorMsg(err.message || `Unable to save ${config.singular.toLowerCase()}.`);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggleStatus = async (item) => {
    if (saving || togglingId) return;
    const nextStatus = item.status === 'draft' ? 'published' : 'draft';
    setTogglingId(item._id);
    setErrorMsg('');
    try {
      await updateAdminCollectionItem(config.resource, item._id, { status: nextStatus }, { partial: true });
      await loadItems();
      onMutation?.();
      setSuccessMsg(`${config.singular} marked as ${nextStatus}.`);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to update publication status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setErrorMsg('');
    try {
      await deleteAdminCollectionItem(config.resource, deleteTarget._id);
      setDeleteTarget(null);
      await loadItems();
      onMutation?.();
      setSuccessMsg(`${config.singular} deleted.`);
    } catch (err) {
      setErrorMsg(err.message || `Unable to delete ${config.singular.toLowerCase()}.`);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-cms-stack">
      <div className="admin-cms-head">
        <div>
          <h2 className="admin-section-heading">{config.plural} Manager</h2>
          <p className="admin-section-copy">{config.subtitle}</p>
        </div>
        <div className="admin-cms-head-actions">
          <button type="button" className="admin-btn-primary" onClick={openCreateForm}>
            <FaPlus aria-hidden="true" />
            <span>Add {config.singular}</span>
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

      {editingId !== null && (
        <form className="admin-form-card monolith-surface" onSubmit={handleSubmit}>
          <h3 className="admin-record-title">
            {editingId === 'new' ? `New ${config.singular}` : `Edit ${config.singular}`}
          </h3>

          <div className="admin-form-grid">
            {config.fields.map((field) => {
              const fieldId = `${config.resource}-${field.name}`;
              const val = formValues[field.name];

              if (field.type === 'checkbox') {
                return (
                  <div key={field.name} className="admin-checkbox-label">
                    <input
                      id={fieldId}
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) => handleFieldChange(field, e.target.checked)}
                    />
                    <label htmlFor={fieldId}>{field.label}</label>
                  </div>
                );
              }

              if (field.mediaKind) {
                return (
                  <AdminMediaField
                    key={field.name}
                    id={fieldId}
                    label={field.label}
                    kind={field.mediaKind}
                    value={val ?? ''}
                    onChange={(nextVal) => handleFieldChange(field, nextVal)}
                    placeholder={field.placeholder || ''}
                  />
                );
              }

              return (
                <div
                  key={field.name}
                  className={`admin-field ${field.fullWidth ? 'admin-form-col-full' : ''}`}
                >
                  <label htmlFor={fieldId} className="admin-field-label">
                    {field.label}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      id={fieldId}
                      className="admin-textarea"
                      value={val ?? ''}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
                      required={field.required}
                      placeholder={field.placeholder || ''}
                    />
                  ) : field.type === 'select' ? (
                    <select
                      id={fieldId}
                      className="admin-select"
                      value={val ?? ''}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
                    >
                      {(field.options || []).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={fieldId}
                      type={field.type || 'text'}
                      className="admin-input"
                      value={val ?? ''}
                      onChange={(e) => handleFieldChange(field, e.target.value)}
                      required={field.required}
                      placeholder={field.placeholder || ''}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="admin-form-actions">
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setEditingId(null)}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="admin-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId === 'new' ? `Create ${config.singular}` : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="admin-empty-copy">Loading {config.plural.toLowerCase()}...</p>
      ) : items.length === 0 ? (
        <div className="monolith-surface admin-record-row">
          <p className="admin-empty-copy">
            No {config.plural.toLowerCase()} stored in database yet. Click &ldquo;Add {config.singular}&rdquo; to create one.
          </p>
        </div>
      ) : (
        <div className="admin-records-list">
          {items.map((item) => (
            <div key={item._id} className="admin-record-row monolith-surface">
              <div className="admin-record-main">
                <div className="admin-record-title-row">
                  <h3 className="admin-record-title">{item[config.titleKey]}</h3>
                  <span
                    className={`admin-badge ${
                      item.status === 'draft' ? 'admin-badge-draft' : 'admin-badge-published'
                    }`}
                  >
                    {item.status === 'draft' ? 'Draft' : 'Published'}
                  </span>
                  {item.isVisible === false && (
                    <span className="admin-badge admin-badge-hidden">Hidden</span>
                  )}
                </div>
                <p className="admin-record-sub">{config.getSummary(item)}</p>
              </div>

              <div className="admin-record-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => handleQuickToggleStatus(item)}
                  disabled={togglingId === item._id}
                  title={item.status === 'draft' ? 'Publish item' : 'Move to draft'}
                >
                  {item.status === 'draft' ? <FaEye aria-hidden="true" /> : <FaEyeSlash aria-hidden="true" />}
                  <span>{item.status === 'draft' ? 'Publish' : 'Unpublish'}</span>
                </button>
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => openEditForm(item)}
                >
                  <FaEdit aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className="admin-btn-danger"
                  onClick={() => setDeleteTarget(item)}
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
        title={`Delete ${config.singular}`}
        message={`Are you sure you want to permanently remove "${deleteTarget?.[config.titleKey] || ''}"? This cannot be undone.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default AdminEntityManager;
