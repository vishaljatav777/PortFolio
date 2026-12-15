import React, { useState } from 'react';
import { FaFilm, FaImage, FaTimes } from 'react-icons/fa';
import {
  getGoogleDriveImageFallbackUrl,
  isGoogleDriveUrl,
  isSafeMediaUrl,
  resolveMediaImageUrl,
  resolveVideoSource,
} from '../../utils/mediaHelpers';
import './AdminMediaField.css';

export function AdminMediaField({
  id,
  label,
  value = '',
  onChange,
  kind = 'image',
  placeholder = '',
  curatedAssets = [],
  emptyHint = '',
}) {
  const [failedSrc, setFailedSrc] = useState('');
  const [usedFallbackFor, setUsedFallbackFor] = useState('');
  const trimmed = String(value || '').trim();
  const safe = isSafeMediaUrl(trimmed);
  const isDrive = kind === 'image' && isGoogleDriveUrl(trimmed);
  const primaryImageSrc = kind === 'image' ? resolveMediaImageUrl(trimmed) : '';
  const fallbackImageSrc = isDrive ? getGoogleDriveImageFallbackUrl(trimmed) : '';
  const activeImageSrc =
    usedFallbackFor === trimmed && fallbackImageSrc ? fallbackImageSrc : primaryImageSrc;
  const hasLoadError = Boolean(trimmed && activeImageSrc && failedSrc === activeImageSrc);

  const videoMeta = kind === 'video' && trimmed ? resolveVideoSource(trimmed) : null;

  const handleImageError = () => {
    if (fallbackImageSrc && usedFallbackFor !== trimmed) {
      setUsedFallbackFor(trimmed);
      return;
    }
    setFailedSrc(activeImageSrc);
  };

  return (
    <div className="admin-field admin-media-field">
      <div className="admin-media-label-row">
        <label htmlFor={id} className="admin-field-label">
          {label}
        </label>
        {trimmed && (
          <button
            type="button"
            className="admin-media-clear"
            onClick={() => onChange('')}
            aria-label={`Clear ${label}`}
          >
            <FaTimes aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <input
        id={id}
        type="text"
        className="admin-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />

      {curatedAssets.length > 0 && (
        <div className="admin-media-picks" role="group" aria-label={`Built-in assets for ${label}`}>
          <span className="admin-media-picks-label">Built-in WebPs:</span>
          {curatedAssets.map((asset) => (
            <button
              key={asset.url}
              type="button"
              className={`admin-media-pick-btn ${trimmed === asset.url ? 'is-selected' : ''}`}
              onClick={() => onChange(asset.url)}
            >
              {asset.label}
            </button>
          ))}
        </div>
      )}

      {!trimmed && emptyHint && <span className="admin-media-hint">{emptyHint}</span>}

      {trimmed && !safe && (
        <div className="admin-media-status is-error" role="status">
          URL must start with <code>https://</code>, <code>http://</code>, or <code>/</code>.
        </div>
      )}

      {trimmed && safe && kind === 'image' && (
        <div className="admin-media-preview-box">
          {!hasLoadError ? (
            <img
              src={activeImageSrc}
              alt={`${label} preview`}
              className="admin-media-thumb"
              onError={handleImageError}
            />
          ) : (
            <div className="admin-media-broken">
              <FaImage aria-hidden="true" />
              <span>Preview unavailable</span>
            </div>
          )}
          <div className="admin-media-meta">
            <span className={`admin-media-pill ${hasLoadError ? 'is-warn' : 'is-ok'}`}>
              {hasLoadError
                ? 'Check image URL / Drive permissions'
                : isDrive
                  ? 'Google Drive image resolved (ensure link is public)'
                  : 'Image URL valid'}
            </span>
            <span className="admin-media-url-text">{activeImageSrc}</span>
          </div>
        </div>
      )}

      {trimmed && safe && kind === 'video' && videoMeta && (
        <div className="admin-media-preview-box">
          <div className="admin-media-video-badge">
            <FaFilm aria-hidden="true" />
            <span>{videoMeta.label}</span>
          </div>
          <div className="admin-media-meta">
            <span className="admin-media-url-text">{videoMeta.src || trimmed}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminMediaField;
