import { useEffect } from 'react';
import { NOT_FOUND_META, ROUTE_META, SITE_URL } from '../constants';

function upsertMetaTag(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.appendChild(element);
  }
  for (const [key, value] of Object.entries(attributes)) {
    element.setAttribute(key, value);
  }
}

function upsertLinkTag(rel, href) {
  let link = document.head.querySelector(`link[rel="${rel}"]`);
  if (!href) {
    if (link) link.remove();
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Synchronizes document title, meta description, Open Graph, Twitter, robots,
 * and canonical URL tags whenever the active route changes.
 */
export function usePageMeta(pathname) {
  useEffect(() => {
    if (pathname === null) return;
    const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const meta =
      ROUTE_META[normalizedPath] ||
      (/^\/projects\/[^/]+$/.test(normalizedPath)
        ? {
            title: 'Project Case Study | Vishal Jatav',
            description:
              'Technical architecture, implementation highlights, and media showcase for a portfolio engineering project.',
            canonicalPath: normalizedPath,
            robots: 'index, follow',
          }
        : NOT_FOUND_META);
    const canonicalUrl = meta.canonicalPath ? `${SITE_URL}${meta.canonicalPath}` : '';

    document.title = meta.title;

    upsertMetaTag('meta[name="description"]', { name: 'description', content: meta.description });
    upsertMetaTag('meta[name="robots"]', { name: 'robots', content: meta.robots || 'index, follow' });
    upsertMetaTag('meta[property="og:title"]', { property: 'og:title', content: meta.title });
    upsertMetaTag('meta[property="og:description"]', { property: 'og:description', content: meta.description });
    upsertMetaTag('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl || SITE_URL });
    upsertMetaTag('meta[name="twitter:title"]', { name: 'twitter:title', content: meta.title });
    upsertMetaTag('meta[name="twitter:description"]', { name: 'twitter:description', content: meta.description });

    upsertLinkTag('canonical', canonicalUrl);
  }, [pathname]);
}

export default usePageMeta;
