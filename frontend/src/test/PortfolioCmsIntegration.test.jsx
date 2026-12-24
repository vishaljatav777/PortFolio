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
import * as projectService from '../services/projectService';

describe('Public Portfolio CMS Integration & Media Modal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('does not load a default resume before visibility is known or link to a hidden resume', async () => {
    vi.spyOn(portfolioService, 'fetchPublicPortfolio').mockResolvedValue({
      ...portfolioService.DEFAULT_PORTFOLIO_CONTENT,
      resume: { isVisible: false },
    });
    render(
      <MemoryRouter initialEntries={['/resume']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(screen.queryByTitle(/Resume PDF Preview/i)).toBeNull();
    expect(await screen.findByText(/resume preview is currently hidden/i)).toBeInTheDocument();
    expect(screen.queryByTitle(/Resume PDF Preview/i)).toBeNull();
    expect(screen.queryByRole('link', { name: /resume/i })).toBeNull();
  });

  it('honors a case study 404 over a saved project and clears its canonical URL', async () => {
    vi.spyOn(projectService, 'fetchProjectById').mockRejectedValue({ status: 404 });
    render(
      <MemoryRouter initialEntries={['/projects/calculator']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(await screen.findByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument();
    expect(screen.queryByText('Simple Calculator')).toBeNull();
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  });

  it('distinguishes a slow or failed request from a 404 and retries a video-only case study', async () => {
    vi.spyOn(projectService, 'fetchProjectById')
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce({ id: 'demo', title: 'Demo', videoUrl: '/demo.mp4' });
    render(
      <MemoryRouter initialEntries={['/projects/demo']}>
        <AppRoutes />
      </MemoryRouter>
    );
    expect(screen.getByText(/Loading project/i)).toBeInTheDocument();
    expect(screen.queryByText('Page Not Found')).toBeNull();
    fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));
    expect(await screen.findByRole('heading', { name: 'Demo' })).toBeInTheDocument();
    expect(document.querySelector('video')).toHaveAttribute('src', '/demo.mp4');
    expect(screen.queryByRole('button', { name: /Gallery/i })).toBeNull();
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
      customSections: [
        {
          title: 'Database Indexing',
          body: '- Compound status index on projects\n- 90-day TTL on admin audit logs',
          order: 1,
        },
      ],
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
    expect(screen.getByRole('heading', { name: /Database Indexing/i })).toBeInTheDocument();
    expect(screen.getByText('Compound status index on projects')).toBeInTheDocument();
  });

  it('switches thumbnail selector images to Drive CDN fallback and stops cleanly after second failure', async () => {
    const driveUrl1 = 'https://drive.google.com/file/d/1ThumbOneId123456/view';
    const driveUrl2 = 'https://drive.google.com/file/d/1ThumbTwoId123456/view';
    const modalProject = {
      id: 'drive-thumb-test',
      title: 'Drive Gallery App',
      description: 'Verifies secondary CDN fallback on thumbnail selectors.',
      image: driveUrl1,
      images: [driveUrl2],
      tags: ['React'],
    };

    const { unmount } = render(<ProjectPreviewModal project={modalProject} onClose={() => {}} />);

    const thumb2Btn = screen.getByRole('button', { name: 'View screenshot 2' });
    const thumb2Img = thumb2Btn.querySelector('img');
    expect(thumb2Img).toHaveAttribute(
      'src',
      'https://drive.google.com/thumbnail?id=1ThumbTwoId123456&sz=w1600'
    );

    // Primary error -> CDN fallback
    fireEvent.error(thumb2Img);
    expect(thumb2Btn.querySelector('img')).toHaveAttribute(
      'src',
      'https://lh3.googleusercontent.com/d/1ThumbTwoId123456=w1600'
    );

    // Fallback error -> broken indicator without infinite loop
    fireEvent.error(thumb2Btn.querySelector('img'));
    expect(thumb2Btn.querySelector('img')).toBeNull();
    unmount();

    const projectServiceModule = await import('../services/projectService');
    vi.spyOn(projectServiceModule, 'fetchProjectById').mockResolvedValue(modalProject);
    render(
      <MemoryRouter initialEntries={['/projects/drive-thumb-test']}>
        <AppRoutes />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { name: 'Drive Gallery App', level: 1 });
    const detailThumb2Btn = screen.getByRole('button', { name: 'View screenshot 2' });
    const detailThumb2Img = detailThumb2Btn.querySelector('img');
    expect(detailThumb2Img).toHaveAttribute(
      'src',
      'https://drive.google.com/thumbnail?id=1ThumbTwoId123456&sz=w1600'
    );
    fireEvent.error(detailThumb2Img);
    expect(detailThumb2Btn.querySelector('img')).toHaveAttribute(
      'src',
      'https://lh3.googleusercontent.com/d/1ThumbTwoId123456=w1600'
    );
    fireEvent.error(detailThumb2Btn.querySelector('img'));
    expect(detailThumb2Btn.querySelector('img')).toBeNull();
  });

  it('spans final custom section full width for odd counts >= 3 while preserving even and 1-2 layouts', async () => {
    const projectServiceModule = await import('../services/projectService');

    for (const count of [0, 1, 2, 3, 4, 7, 8]) {
      const customSections = Array.from({ length: count }, (_, idx) => ({
        title: `Custom Note ${idx + 1}`,
        body: `Details for note ${idx + 1}`,
        order: idx,
      }));

      vi.spyOn(projectServiceModule, 'fetchProjectById').mockResolvedValue({
        id: `grid-count-${count}`,
        title: `Grid Count ${count}`,
        description: 'Verifies grid spanning across custom section counts.',
        customSections,
        tags: ['React'],
      });

      const { unmount } = render(
        <MemoryRouter initialEntries={[`/projects/grid-count-${count}`]}>
          <AppRoutes />
        </MemoryRouter>
      );

      await screen.findByRole('heading', { name: `Grid Count ${count}`, level: 1 });

      for (let i = 0; i < count; i += 1) {
        const heading = screen.getByRole('heading', { name: `Custom Note ${i + 1}`, level: 2 });
        const card = heading.closest('article');
        const expectFull = count === 1 || (count >= 3 && count % 2 === 1 && i === count - 1);
        if (expectFull) {
          expect(card).toHaveClass('project-detail-full');
        } else {
          expect(card).not.toHaveClass('project-detail-full');
        }
      }

      unmount();
      vi.restoreAllMocks();
    }
  });
});
