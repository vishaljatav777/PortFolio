import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ResumePage } from '../pages/ResumePage';
import { AdminResumePanel } from '../components/admin/AdminResumePanel';
import * as adminService from '../services/adminService';
import { extractGoogleDriveFileId, resolveResumeSources } from '../utils/resumeDrive';

const SUPPLIED_DRIVE_URL =
  'https://drive.google.com/file/d/1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9/view?usp=drive_link';

describe('Google Drive Resume Integration & ResumePage', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
  });

  it('clears previously generated URLs on source changes and preserves explicit overrides', async () => {
    const { downloadUrl, externalUrl } = resolveResumeSources(SUPPLIED_DRIVE_URL);
    vi.spyOn(adminService, 'fetchAdminResume').mockResolvedValue({
      sourceUrl: SUPPLIED_DRIVE_URL, downloadUrl, externalUrl,
    });
    const save = vi.spyOn(adminService, 'saveAdminResume').mockImplementation(async (data) => data);
    render(<AdminResumePanel />);
    const input = await screen.findByLabelText('Google Drive or PDF Source URL');
    fireEvent.change(input, { target: { value: '/Resume.pdf' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Resume Settings' }));
    await screen.findByText('Resume configuration saved.');
    expect(save).toHaveBeenCalledWith(expect.objectContaining({
      sourceUrl: '/Resume.pdf', downloadUrl: '', externalUrl: '',
    }));
    fireEvent.change(screen.getByLabelText(/Direct Download URL/), { target: { value: '/custom.pdf' } });
    fireEvent.change(input, { target: { value: SUPPLIED_DRIVE_URL } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Resume Settings' }));
    await screen.findByText('Resume configuration saved.');
    expect(save).toHaveBeenLastCalledWith(expect.objectContaining({ downloadUrl: '/custom.pdf' }));
  });

  it('extracts Drive file IDs and builds clean preview, download, and external URLs', () => {
    expect(extractGoogleDriveFileId(SUPPLIED_DRIVE_URL)).toBe('1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9');
    expect(
      extractGoogleDriveFileId('https://drive.google.com/open?id=1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9')
    ).toBe('1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9');

    const resolved = resolveResumeSources(SUPPLIED_DRIVE_URL);
    expect(resolved.isValid).toBe(true);
    expect(resolved.isGoogleDrive).toBe(true);
    expect(resolved.previewUrl).toBe(
      'https://drive.google.com/file/d/1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9/preview'
    );
    expect(resolved.downloadUrl).toBe(
      'https://drive.google.com/uc?export=download&id=1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9'
    );
    expect(resolved.externalUrl).toContain(
      'https://drive.google.com/file/d/1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9/view'
    );

    const invalidDrive = resolveResumeSources('https://drive.google.com/drive/folders/');
    expect(invalidDrive.isValid).toBe(false);
    expect(invalidDrive.errorReason).toMatch(/invalid/i);
  });

  it('renders embedded Google Drive preview, transitions loading to ready, and links external/back actions', () => {
    render(
      <MemoryRouter initialEntries={['/resume']}>
        <ResumePage resumeSourceUrl={SUPPLIED_DRIVE_URL} />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'My Resume', level: 1 })).toBeInTheDocument();
    expect(
      screen.getByText('Explore my professional experience, skills and projects.')
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to Portfolio/i })).toHaveAttribute('href', '/');

    const newTabLink = screen.getByRole('link', { name: /Open in New Tab/i });
    expect(newTabLink).toHaveAttribute('target', '_blank');
    expect(newTabLink).toHaveAttribute(
      'href',
      'https://drive.google.com/file/d/1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9/view?usp=sharing'
    );

    expect(screen.getByRole('status')).toHaveTextContent(/Loading resume preview/i);
    const iframe = screen.getByTitle('Vishal Jatav Resume PDF Preview');
    expect(iframe).toHaveAttribute(
      'src',
      'https://drive.google.com/file/d/1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9/preview'
    );

    fireEvent.load(iframe);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(iframe).toHaveClass('is-ready');
  });

  it('downloads the PDF blob directly when supported and shows Google Drive fallback when restricted', async () => {
    const createObjectUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-pdf');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      headers: { get: () => 'application/octet-stream' },
      blob: async () => new Blob(['%PDF-1.4'], { type: 'application/pdf' }),
    });

    render(
      <MemoryRouter initialEntries={['/resume']}>
        <ResumePage resumeSourceUrl={SUPPLIED_DRIVE_URL} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Download Resume/i }));
    await waitFor(() => {
      expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
      expect(clickSpy).toHaveBeenCalledTimes(1);
    });

    // When Google Drive restricts download (returns HTML permission page), show fallback link cleanly
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      headers: { get: () => 'text/html; charset=utf-8' },
      blob: async () => new Blob(['<html>Sign in</html>'], { type: 'text/html' }),
    });

    fireEvent.click(screen.getByRole('button', { name: /Download Resume/i }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Direct download was restricted/i);
      expect(screen.getByRole('link', { name: /Download via Google Drive/i })).toHaveAttribute(
        'href',
        'https://drive.google.com/file/d/1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9/view?usp=sharing'
      );
    });
  });

  it('shows accessible error card on invalid Drive links and offline network state', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/resume']}>
        <ResumePage resumeSourceUrl="https://drive.google.com/invalid-link" />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Unable to Load Embedded Preview/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Download Resume/i })).toBeDisabled();
    unmount();

    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    render(
      <MemoryRouter initialEntries={['/resume']}>
        <ResumePage resumeSourceUrl={SUPPLIED_DRIVE_URL} />
      </MemoryRouter>
    );
    expect(screen.getByRole('alert')).toHaveTextContent(/Network connection is offline/i);
  });
});
