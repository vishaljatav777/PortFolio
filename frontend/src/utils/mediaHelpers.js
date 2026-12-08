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
