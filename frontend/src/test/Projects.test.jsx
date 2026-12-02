import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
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
      },
    ]);

    render(<Projects />);

    expect(screen.getByText('Simple Calculator')).toBeInTheDocument();
    expect(screen.getByAltText('Simple Calculator')).toHaveAttribute('src', '/projects/calculator.webp');

    await waitFor(() => {
      expect(screen.getByText('Simple Calculator (API)')).toBeInTheDocument();
    });
  });
});
