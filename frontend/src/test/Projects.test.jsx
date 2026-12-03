import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { Projects } from '../sections/Projects';
import * as projectService from '../services/projectService';

describe('Projects', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders local projects immediately with WebP preview images and updates from API', async () => {
    vi.spyOn(projectService, 'fetchProjects').mockResolvedValue([
      {
        id: 'calculator',
        title: 'Simple Calculator (API)',
        description: 'Updated from API',
        tags: ['HTML', 'CSS'],
        image: '/projects/calculator.webp',
        liveLink: 'https://example.com',
        codeLink: 'https://github.com/example',
        featured: true,
      },
    ]);

    render(<Projects />);

    expect(screen.getByText('Simple Calculator')).toBeInTheDocument();
    expect(screen.getByAltText('Simple Calculator')).toHaveAttribute('src', '/projects/calculator.webp');

    await waitFor(() => {
      expect(screen.getByText('Simple Calculator (API)')).toBeInTheDocument();
    });
  });

  it('supports featured filtering, empty state, and error retry', async () => {
    const spy = vi
      .spyOn(projectService, 'fetchProjects')
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce([]);

    render(<Projects showFilters />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/Unable to refresh live projects/i);
    fireEvent.click(screen.getByRole('button', { name: 'Featured (4)' }));
    expect(screen.getByRole('button', { name: 'Featured (4)' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(2);
      expect(screen.getByText(/No projects match this view right now/i)).toBeInTheDocument();
    });
  });
});
