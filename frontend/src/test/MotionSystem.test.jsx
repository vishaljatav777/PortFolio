import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Magnet } from '../components/animations/Magnet';
import { SpotlightCard } from '../components/animations/SpotlightCard';
import { CustomCursor } from '../components/layout/CustomCursor';
import { ScrollProgressBar } from '../components/layout/ScrollProgressBar';
import {
  MOTION_DURATIONS,
  MOTION_EASINGS,
  PAGE_TRANSITION_VARIANTS,
  REDUCED_PAGE_VARIANTS,
} from '../motion/presets';

function mockMediaQueries(activeQueries = []) {
  const set = new Set(activeQueries);
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: set.has(query),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

describe('Cinematic Luxury Motion System', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defines coherent motion durations, cubic-bezier easings, and reduced-motion page presets', () => {
    expect(MOTION_DURATIONS.fast).toBe(0.18);
    expect(MOTION_DURATIONS.normal).toBe(0.35);
    expect(MOTION_DURATIONS.cinematic).toBe(0.7);
    expect(MOTION_EASINGS.ease).toEqual([0.22, 1, 0.36, 1]);
    expect(PAGE_TRANSITION_VARIANTS.initial.filter).toContain('blur(');
    expect(PAGE_TRANSITION_VARIANTS.animate.filter).toBe('blur(0px)');
    expect(REDUCED_PAGE_VARIANTS.initial).toEqual({ opacity: 1 });
  });

  it('renders enhanced Button variants with shimmer, optional trailing arrow, and accessible links', () => {
    render(
      <MemoryRouter>
        <Button to="/projects" variant="primary" withArrow>
          View Work
        </Button>
        <Button variant="secondary" disabled>
          Disabled CTA
        </Button>
      </MemoryRouter>
    );

    const link = screen.getByRole('link', { name: 'View Work' });
    expect(link).toHaveAttribute('href', '/projects');
    expect(link).toHaveClass('btn', 'btn-primary', 'btn-shimmer', 'btn-with-arrow');

    const disabledBtn = screen.getByRole('button', { name: 'Disabled CTA' });
    expect(disabledBtn).toBeDisabled();
    expect(disabledBtn).toHaveClass('btn-secondary');
  });

  it('renders CustomCursor only on desktop fine-pointer devices and disables on touch or reduced motion', () => {
    // 1. Desktop fine pointer
    mockMediaQueries(['(pointer: fine)']);
    const { container, unmount } = render(<CustomCursor />);
    expect(container.querySelector('.luxury-cursor-layer')).toBeInTheDocument();
    expect(container.querySelector('.luxury-cursor-dot')).toBeInTheDocument();
    expect(container.querySelector('.luxury-cursor-ring')).toBeInTheDocument();

    fireEvent.mouseMove(document, { clientX: 200, clientY: 160 });
    unmount();

    // 2. Touch coarse pointer
    mockMediaQueries(['(pointer: coarse)']);
    const touchRender = render(<CustomCursor />);
    expect(touchRender.container.querySelector('.luxury-cursor-layer')).not.toBeInTheDocument();
    touchRender.unmount();

    // 3. Reduced motion preference on desktop
    mockMediaQueries(['(pointer: fine)', '(prefers-reduced-motion: reduce)']);
    const reducedRender = render(<CustomCursor />);
    expect(reducedRender.container.querySelector('.luxury-cursor-layer')).not.toBeInTheDocument();
  });

  it('renders top ScrollProgressBar and disables Magnet displacement on touchscreens', () => {
    mockMediaQueries(['(pointer: fine)']);
    const desktopMagnet = render(
      <>
        <ScrollProgressBar />
        <Magnet>
          <button type="button">Magnetic Action</button>
        </Magnet>
      </>
    );

    expect(desktopMagnet.container.querySelector('.scroll-progress-track')).toBeInTheDocument();
    expect(desktopMagnet.container.querySelector('[data-magnetic="true"]')).toBeInTheDocument();
    desktopMagnet.unmount();

    mockMediaQueries(['(pointer: coarse)']);
    const mobileMagnet = render(
      <Magnet>
        <button type="button">Touch Action</button>
      </Magnet>
    );
    expect(mobileMagnet.container.querySelector('[data-magnetic="true"]')).not.toBeInTheDocument();
  });

  it('skips SpotlightCard pointer coordinate DOM updates on touch devices', () => {
    mockMediaQueries(['(pointer: coarse)']);
    const { container } = render(
      <SpotlightCard>
        <span>Touch Card</span>
      </SpotlightCard>
    );

    const card = container.querySelector('.rb-spotlight-card');
    expect(card).toBeInTheDocument();
    fireEvent.mouseMove(card, { clientX: 50, clientY: 60 });
    expect(card.style.getPropertyValue('--mouse-x')).toBe('');
  });

  it('supports semantic Button variants, page-specific animations, and loading status states', () => {
    render(
      <MemoryRouter>
        <Button variant="download" animation="document-progress" status="loading">
          Preparing PDF...
        </Button>
        <Button variant="project" animation="directional-reveal" to="/projects/calculator">
          Case Study
        </Button>
      </MemoryRouter>
    );

    const loadingBtn = screen.getByRole('button', { name: 'Preparing PDF...' });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
    expect(loadingBtn).toHaveClass('btn-download', 'btn-anim-document-progress', 'is-loading');

    const projectLink = screen.getByRole('link', { name: 'Case Study' });
    expect(projectLink).toHaveClass('btn-project', 'btn-anim-directional-reveal');
  });
});
