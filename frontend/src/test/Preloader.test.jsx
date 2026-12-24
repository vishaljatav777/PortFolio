import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Preloader } from '../components/common/Preloader';
import { ProjectPreviewModal } from '../components/cards/ProjectPreviewModal';
import { AppRoutes } from '../App';
import * as projectService from '../services/projectService';

describe('Preloader', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(projectService, 'fetchProjects').mockResolvedValue([]);
    document.body.style.overflow = '';
    document.documentElement.removeAttribute('data-theme');
    window.matchMedia = vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    document.body.style.overflow = '';
    document.documentElement.removeAttribute('data-theme');
  });

  it('renders the Code Transformation sequence, locks body scroll, transitions smoothly in 2-3s, and unmounts cleanly', () => {
    const onComplete = vi.fn();
    render(<Preloader onComplete={onComplete} />);

    const status = screen.getByRole('status', { name: /Loading portfolio/i });
    expect(status).toBeInTheDocument();
    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(document.body.style.overflow).toBe('hidden');

    // Stage 1-3 visual identity & syntax fragments (no percentages or three-dot loaders)
    expect(screen.getByText('const')).toBeInTheDocument();
    expect(screen.getByText('{ }')).toBeInTheDocument();
    expect(screen.getByText('=>')).toBeInTheDocument();
    expect(screen.getByText('< />')).toBeInTheDocument();
    expect(screen.getByText('VISHAL JATAV')).toBeInTheDocument();
    expect(status.textContent).not.toMatch(/%|\.\.\./);

    // Still active during medium ~2.2s sequence
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(status).not.toHaveClass('preloader-exiting');

    // Stage 4 reveal begins after ~2.2s
    act(() => {
      vi.advanceTimersByTime(750);
    });
    expect(status).toHaveClass('preloader-exiting');
    expect(status).toHaveAttribute('aria-busy', 'false');

    // Unmounts cleanly after exit transition
    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(screen.queryByRole('status', { name: /Loading portfolio/i })).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('keeps the document locked until all overlapping overlays close', () => {
    const loader = render(<Preloader />);
    const preview = render(<ProjectPreviewModal project={{ title: 'Preview' }} onClose={vi.fn()} />);
    loader.unmount();
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');
    preview.unmount();
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.body.style.overflow).toBe('');
  });

  it('supports light and dark theme contexts without errors', () => {
    document.documentElement.setAttribute('data-theme', 'light');
    const { rerender } = render(<Preloader />);
    expect(screen.getByRole('status', { name: /Loading portfolio/i })).toBeInTheDocument();

    document.documentElement.setAttribute('data-theme', 'dark');
    rerender(<Preloader />);
    expect(screen.getByRole('status', { name: /Loading portfolio/i })).toBeInTheDocument();
  });

  it('provides a rapid non-animated fallback when prefers-reduced-motion is enabled', () => {
    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });

    render(<Preloader />);
    expect(screen.getByRole('status', { name: /Loading portfolio/i })).toBeInTheDocument();
    expect(screen.getByText('VISHAL JATAV')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(360);
    });
    expect(screen.queryByRole('status', { name: /Loading portfolio/i })).not.toBeInTheDocument();
  });

  it('does not re-trigger on route navigation once dismissed', () => {
    function AppWithPreloader() {
      return (
        <MemoryRouter initialEntries={['/']}>
          <Preloader />
          <AppRoutes />
        </MemoryRouter>
      );
    }

    render(<AppWithPreloader />);

    act(() => {
      vi.advanceTimersByTime(2700);
    });
    expect(screen.queryByRole('status', { name: /Loading portfolio/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Projects' }));
    expect(screen.getByRole('heading', { name: /All Projects/i })).toBeInTheDocument();
    expect(screen.queryByRole('status', { name: /Loading portfolio/i })).not.toBeInTheDocument();
  });

  it('completes normally within 2-3s even when backend API requests never resolve', () => {
    vi.spyOn(projectService, 'fetchProjects').mockImplementation(() => new Promise(() => {}));

    render(
      <MemoryRouter initialEntries={['/']}>
        <Preloader />
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('status', { name: /Loading portfolio/i })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2700);
    });

    expect(screen.queryByRole('status', { name: /Loading portfolio/i })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Vishal Jatav/i })).toBeInTheDocument();
  });
});
