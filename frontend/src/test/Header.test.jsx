import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { PRIMARY_NAV_LINKS, SECONDARY_NAV_LINKS } from '../constants';

describe('Header', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.body.style.overflow = '';
  });

  it('renders centered primary links, utility controls, and active route indication', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <Header />
      </MemoryRouter>
    );

    for (const link of PRIMARY_NAV_LINKS) {
      expect(screen.getByRole('link', { name: link.label })).toHaveAttribute('href', link.path);
    }

    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'View Resume' })).toHaveAttribute('href', '/resume');
  });

  it('opens More dropdown for secondary links, tracks active secondary route, and closes on Escape', () => {
    render(
      <MemoryRouter initialEntries={['/education']}>
        <Header />
      </MemoryRouter>
    );

    const moreButton = screen.getByRole('button', { name: /More/i });
    expect(moreButton).toHaveClass('active');
    expect(moreButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(moreButton);
    expect(moreButton).toHaveAttribute('aria-expanded', 'true');

    for (const link of SECONDARY_NAV_LINKS) {
      expect(screen.getByRole('menuitem', { name: link.label })).toHaveAttribute('href', link.path);
    }
    expect(screen.getByRole('menuitem', { name: 'Education' })).toHaveAttribute('aria-current', 'page');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(moreButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('menu', { name: 'More pages' })).not.toBeInTheDocument();
  });

  it('toggles mobile navigation sheet, locks body scroll, and closes on Escape or outside click', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Header />
      </MemoryRouter>
    );

    const toggle = screen.getByRole('button', { name: 'Open menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false');
    expect(document.body.style.overflow).toBe('');

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.mouseDown(document.body);
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false');
    expect(document.body.style.overflow).toBe('');
  });

  it('closes mobile drawer and unlocks body scroll when viewport widens past mobile breakpoint', () => {
    window.innerWidth = 375;
    render(
      <MemoryRouter initialEntries={['/']}>
        <Header />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
    expect(document.body.style.overflow).toBe('hidden');

    window.innerWidth = 1024;
    fireEvent(window, new Event('resize'));
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false');
    expect(document.body.style.overflow).toBe('');
  });

  it('toggles between dark and light themes via accessible button and persists data-theme', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Header />
      </MemoryRouter>
    );

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    const themeButton = screen.getByRole('button', { name: 'Switch to light theme' });

    fireEvent.click(themeButton);
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument();
  });
});
