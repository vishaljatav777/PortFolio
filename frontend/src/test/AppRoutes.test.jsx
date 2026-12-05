import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

describe('AppRoutes', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
  });

  it('renders dedicated pages for all seven routes and custom 404 page', () => {
    const routeExpectations = [
      { path: '/', heading: /Vishal Jatav/i },
      { path: '/about', heading: /About Me/i },
      { path: '/education', heading: /Education/i },
      { path: '/skills', heading: /Technical Skills/i },
      { path: '/projects', heading: /All Projects/i },
      { path: '/achievements', heading: /My Achievements/i },
      { path: '/contact', heading: /Get In Touch/i },
      { path: '/resume', heading: /My Resume/i },
    ];

    for (const { path, heading } of routeExpectations) {
      const { unmount } = render(
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
        </MemoryRouter>
      );
      expect(screen.getByRole('heading', { name: heading, level: 1 })).toBeInTheDocument();
      unmount();
    }

    render(
      <MemoryRouter initialEntries={['/missing-route']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /Page Not Found/i, level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Go Home/i })).toHaveAttribute('href', '/');
  });

  it('renders Home with intro, 3 featured project previews, and CTAs without stacking all sections', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Engineering Focus/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore All Projects/i })).toHaveAttribute('href', '/projects');
    expect(screen.getByRole('link', { name: /Get In Touch/i })).toHaveAttribute('href', '/contact');
    expect(screen.queryByRole('heading', { name: /Education/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Technical Skills/i })).not.toBeInTheDocument();
  });

  it('navigates between routes via shared header links', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('link', { name: 'Skills' }));
    expect(screen.getByRole('heading', { name: /Technical Skills/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Skills' })).toHaveAttribute('aria-current', 'page');

    fireEvent.click(screen.getByRole('link', { name: 'View Resume' }));
    expect(screen.getByRole('heading', { name: /My Resume/i })).toBeInTheDocument();
    expect(document.title).toBe('My Resume | Vishal Jatav');
  });

  it('updates document title, meta description, canonical link, and robots per route', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/about']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(document.title).toBe('About | Vishal Jatav');
    expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute(
      'content',
      expect.stringContaining('MANIT Bhopal')
    );
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://port-folio-psi-coral.vercel.app/about'
    );
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
    unmount();

    render(
      <MemoryRouter initialEntries={['/unknown']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(document.title).toBe('Page Not Found | Vishal Jatav');
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
