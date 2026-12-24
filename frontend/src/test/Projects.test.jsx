import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import { Projects } from '../sections/Projects';
import { projectsData } from '../data/projectsData';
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

  it('supports featured filtering, search filtering, and error retry', async () => {
    const spy = vi
      .spyOn(projectService, 'fetchProjects')
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce([]);

    render(<Projects showFilters />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/Unable to refresh live projects/i);
    fireEvent.click(screen.getByRole('button', { name: 'Featured (4)' }));
    expect(screen.getByRole('button', { name: 'Featured (4)' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.change(screen.getByLabelText('Search projects'), { target: { value: 'Weather' } });
    expect(screen.getByText('React Weather App')).toBeInTheDocument();
    expect(screen.queryByText('Simple Calculator')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(2);
      expect(screen.getByText(/No projects match this view right now/i)).toBeInTheDocument();
    });
  });

  it('opens an accessible enlarged preview modal and closes on Escape', async () => {
    vi.spyOn(projectService, 'fetchProjects').mockResolvedValue(projectsData);
    render(<Projects />);

    await waitFor(() => {
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    const previewBtn = screen.getByRole('button', { name: 'Open preview for Simple Calculator' });
    previewBtn.focus();
    fireEvent.click(previewBtn);

    const dialog = screen.getByRole('dialog');
    const close = within(dialog).getByRole('button', { name: 'Close project preview' });
    expect(close).toHaveFocus();
    fireEvent.keyDown(close, { key: 'Tab', shiftKey: true });
    expect(within(dialog).getByRole('link', { name: /source code/i })).toHaveFocus();
    fireEvent.keyDown(document.activeElement, { key: 'Tab' });
    expect(close).toHaveFocus();
    expect(within(dialog).getByRole('heading', { name: 'Simple Calculator' })).toBeInTheDocument();
    expect(within(dialog).getByAltText('Simple Calculator preview')).toHaveAttribute(
      'src',
      '/projects/calculator.webp'
    );
    expect(within(dialog).getByRole('link', { name: /Live Demo/i })).toHaveAttribute(
      'href',
      'https://vishaljatav777.github.io/Calculator/'
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(previewBtn).toHaveFocus();
  });

  it('resets gallery selection and video mode each time a preview opens', async () => {
    vi.spyOn(projectService, 'fetchProjects').mockResolvedValue([{
      ...projectsData[0], title: 'Media demo', videoUrl: '/demo.mp4',
    }]);
    render(<Projects />);
    const open = await screen.findByRole('button', { name: 'Open preview for Media demo' });
    fireEvent.click(open);
    fireEvent.click(screen.getByRole('button', { name: 'Video Preview' }));
    expect(document.querySelector('video')).toHaveAttribute('src', '/demo.mp4');
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(open);
    expect(screen.getByAltText('Media demo preview')).toBeInTheDocument();
    expect(document.querySelector('video')).toBeNull();
  });
});
