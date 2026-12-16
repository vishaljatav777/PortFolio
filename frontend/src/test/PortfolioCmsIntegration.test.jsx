import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { ProjectPreviewModal } from '../components/cards/ProjectPreviewModal';
import {
  normalizeProjectGallery,
  resolveMediaImageUrl,
} from '../utils/mediaHelpers';
import * as portfolioService from '../services/portfolioService';

describe('Public Portfolio CMS Integration & Media Modal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('hydrates Hero and About (including published Experience) cleanly from live CMS payload', async () => {
    vi.spyOn(portfolioService, 'fetchPublicPortfolio').mockResolvedValue({
      ...portfolioService.DEFAULT_PORTFOLIO_CONTENT,
      profile: {
        ...portfolioService.DEFAULT_PORTFOLIO_CONTENT.profile,
        fullName: 'Vishal Jatav CMS',
        professionalTitle: 'Systems & Full-Stack Engineer',
        aboutDescription: 'Dynamic biography loaded from CMS.',
      },
      experience: [
        {
          _id: 'exp-1',
          organization: 'Tech Labs',
          role: 'Software Engineering Intern',
          startDate: 'Jan 2026',
          endDate: 'Present',
          isCurrent: true,
          description: 'Built scalable REST APIs and accessible React interfaces.',
        },
      ],
    });

    render(
      <MemoryRouter initialEntries={['/about']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(await screen.findByText('Dynamic biography loaded from CMS.')).toBeInTheDocument();
    expect(screen.getByText(/Software Engineering Intern/i)).toBeInTheDocument();
    expect(screen.getByText(/Tech Labs/i)).toBeInTheDocument();
  });

  it('supports overview, multi-image gallery switching, and video preview mode in ProjectPreviewModal', () => {
    const project = {
      id: 'flagship',
      title: 'Flagship Platform',
      description: 'Short summary card text.',
      overview: 'Detailed system architecture breakdown for modal preview.',
      image: '/projects/portfolio.webp',
      images: ['/projects/calculator.webp', '/projects/weather.webp'],
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      tags: ['React', 'Node.js'],
      liveLink: 'https://example.com',
      codeLink: 'https://github.com/example/repo',
      featured: true,
    };

    render(<ProjectPreviewModal project={project} onClose={() => {}} />);

    expect(
      screen.getByText('Detailed system architecture breakdown for modal preview.')
    ).toBeInTheDocument();

    const mainImg = screen.getByAltText('Flagship Platform preview');
    expect(mainImg).toHaveAttribute('src', '/projects/portfolio.webp');

    // Switch gallery thumbnail
    fireEvent.click(screen.getByRole('button', { name: 'View screenshot 2' }));
    expect(screen.getByAltText('Flagship Platform preview')).toHaveAttribute(
      'src',
      '/projects/calculator.webp'
    );

    // Switch to Video Preview mode
    fireEvent.click(screen.getByRole('button', { name: /Video Preview/i }));
    const iframe = screen.getByTitle('Flagship Platform video preview');
    expect(iframe).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'
    );
  });

  it('normalizes Google Drive image links, gallery ordering/captions, and renders /projects/:id case study route', () => {
    const driveShareUrl = 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view?usp=sharing';
    expect(resolveMediaImageUrl(driveShareUrl)).toBe(
      'https://drive.google.com/thumbnail?id=1AbCdEfGhIjKlMnOpQrStUvWxYz&sz=w1600'
    );

    const gallery = normalizeProjectGallery({
      image: '/projects/portfolio.webp',
      gallery: [
        { url: driveShareUrl, caption: 'Drive shot', order: 2 },
        { url: '/projects/calculator.webp', caption: 'Calc UI', order: 1 },
      ],
    });

    expect(gallery.map((g) => g.resolvedUrl)).toEqual([
      '/projects/portfolio.webp',
      '/projects/calculator.webp',
      'https://drive.google.com/thumbnail?id=1AbCdEfGhIjKlMnOpQrStUvWxYz&sz=w1600',
    ]);
    expect(gallery[1].caption).toBe('Calc UI');

    render(
      <MemoryRouter initialEntries={['/projects/portfolio-website']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'Portfolio Website', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Technical Architecture/i })).toBeInTheDocument();
  });

  it('formats case study content into readable paragraphs and scannable Lucide bullet lists', async () => {
    const projectServiceModule = await import('../services/projectService');
    vi.spyOn(projectServiceModule, 'fetchProjectById').mockResolvedValue({
      id: 'case-study-demo',
      title: 'Case Study Platform',
      description: 'Concise lead description for the case study hero.',
      overview:
        'Built a unified portfolio platform.\n- Modular React SPA\n- Validation-first Express API',
      architecture: 'React frontend communicates with Express REST services.',
      engineeringDecisions: 'Adopted strict schema validation.',
      challenges: '- Cross-site cookie restrictions\n- Slow image fallback handling',
      solutions: '- First-party Vercel /api rewrite\n- Dual Google Drive CDN fallback',
      tags: ['React', 'Express', 'MongoDB'],
      featured: true,
    });

    render(
      <MemoryRouter initialEntries={['/projects/case-study-demo']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(await screen.findByText('Case Study Platform')).toBeInTheDocument();
    expect(screen.getByText('Classification')).toBeInTheDocument();
    expect(screen.getByText('Primary Stack')).toBeInTheDocument();
    expect(screen.getByText('Built a unified portfolio platform.')).toBeInTheDocument();
    expect(screen.getByText('Modular React SPA')).toBeInTheDocument();
    expect(screen.getByText('Cross-site cookie restrictions')).toBeInTheDocument();
    expect(screen.getByText('First-party Vercel /api rewrite')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Key Challenges/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Engineered Solutions/i })).toBeInTheDocument();
  });
});
