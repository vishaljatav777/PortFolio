import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { ProjectPreviewModal } from '../components/cards/ProjectPreviewModal';
import * as portfolioService from '../services/portfolioService';

describe('Phase 6 Public Portfolio CMS Integration & Media Modal', () => {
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
});
