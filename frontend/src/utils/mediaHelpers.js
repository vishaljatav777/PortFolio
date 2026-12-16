import { extractGoogleDriveFileId } from './resumeDrive';

export const CURATED_PROJECT_ASSETS = [
  { label: 'Portfolio WebP', url: '/projects/portfolio.webp' },
  { label: 'Calculator WebP', url: '/projects/calculator.webp' },
  { label: 'E-Learning WebP', url: '/projects/elearning.webp' },
  { label: 'Weather WebP', url: '/projects/weather.webp' },
];

export function isSafeMediaUrl(rawUrl) {
  const input = String(rawUrl || '').trim();
  if (!input) return false;
  if (input.startsWith('/') && !input.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(input);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Resolves image URLs for reliable <img> rendering, converting public Google Drive
 * sharing/preview URLs into Drive CDN thumbnail URLs while preserving normal URLs.
 */
export function resolveMediaImageUrl(rawUrl) {
  const input = String(rawUrl || '').trim();
  if (!isSafeMediaUrl(input)) return '';
  const driveFileId = extractGoogleDriveFileId(input);
  if (driveFileId) {
    return `https://drive.google.com/thumbnail?id=${driveFileId}&sz=w1600`;
  }
  return input;
}

export function getGoogleDriveImageFallbackUrl(rawUrl) {
  const driveFileId = extractGoogleDriveFileId(rawUrl);
  return driveFileId ? `https://lh3.googleusercontent.com/d/${driveFileId}=w1600` : '';
}

export function isGoogleDriveUrl(rawUrl) {
  return Boolean(extractGoogleDriveFileId(rawUrl));
}

/**
 * Returns the active image src for a gallery item given tracked failure state.
 * Returns empty string when both primary and fallback URLs have failed.
 */
export function getResolvedGallerySrc(brokenImages, item) {
  if (!item?.resolvedUrl) return '';
  const failurePhase = brokenImages?.[item.resolvedUrl];
  if (failurePhase === 'failed') return '';
  if (failurePhase === 'fallback' && item.fallbackUrl) {
    return item.fallbackUrl;
  }
  return item.resolvedUrl;
}

/**
 * Computes next per-image failure phase without risking infinite fallback loops.
 */
export function getNextImageFailureState(prevMap, item) {
  if (!item?.resolvedUrl) return prevMap;
  const current = prevMap?.[item.resolvedUrl];
  if (current === 'failed') return prevMap;
  if (!current && item.fallbackUrl && item.fallbackUrl !== item.resolvedUrl) {
    return { ...prevMap, [item.resolvedUrl]: 'fallback' };
  }
  return { ...prevMap, [item.resolvedUrl]: 'failed' };
}

/**
 * Merges primary project image, structured gallery items ({ url, caption, order }),
 * and legacy images[] strings into a sorted, deduplicated gallery array.
 */
export function normalizeProjectGallery(project) {
  if (!project || typeof project !== 'object') return [];
  const entries = [];
  const seen = new Set();

  const pushItem = (rawUrl, caption = '', order = entries.length) => {
    const raw = String(rawUrl || '').trim();
    const resolvedUrl = resolveMediaImageUrl(raw);
    if (!resolvedUrl) return;
    const dedupeKey = resolvedUrl.toLowerCase();
    if (seen.has(dedupeKey)) return;
    seen.add(dedupeKey);
    entries.push({
      url: raw,
      resolvedUrl,
      fallbackUrl: getGoogleDriveImageFallbackUrl(raw),
      caption: String(caption || '').trim(),
      order: Number.isFinite(Number(order)) ? Number(order) : entries.length,
    });
  };

  if (project.image) {
    pushItem(project.image, '', -1000);
  }

  if (Array.isArray(project.gallery)) {
    const sorted = [...project.gallery].sort(
      (a, b) => (Number(a?.order) || 0) - (Number(b?.order) || 0)
    );
    sorted.forEach((item, idx) => {
      if (item && typeof item === 'object') {
        pushItem(item.url, item.caption || '', item.order ?? idx);
      } else if (typeof item === 'string') {
        pushItem(item, '', idx);
      }
    });
  }

  if (Array.isArray(project.images)) {
    project.images.forEach((url, idx) => pushItem(url, '', idx + 100));
  }

  return entries;
}

export function resolveVideoSource(rawUrl) {
  const input = String(rawUrl || '').trim();
  if (!input || !isSafeMediaUrl(input)) {
    return { kind: 'invalid', src: '', label: 'Enter an https:// or / relative video URL' };
  }

  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(input)) {
    return { kind: 'video', src: input, label: 'Direct Video Stream' };
  }

  try {
    const parsed = new URL(input, 'https://localhost');
    const host = parsed.hostname.toLowerCase();

    if (host.includes('youtube.com') || host === 'youtu.be') {
      let videoId = '';
      if (host === 'youtu.be') {
        videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] || '';
      } else {
        videoId = parsed.searchParams.get('v') || '';
      }

      if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return {
          kind: 'iframe',
          src: `https://www.youtube-nocookie.com/embed/${videoId}`,
          label: 'YouTube Embed',
        };
      }
    }

    if (host.includes('vimeo.com')) {
      const idPart = parsed.pathname.replace(/^\/+/, '').split('/').pop() || '';
      if (/^\d{4,15}$/.test(idPart)) {
        return {
          kind: 'iframe',
          src: `https://player.vimeo.com/video/${idPart}`,
          label: 'Vimeo Embed',
        };
      }
    }
  } catch {
    // Fall through to link fallback
  }

  return { kind: 'link', src: input, label: 'External Video Link' };
}
