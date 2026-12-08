import React, { useState } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  CURATED_PROJECT_ASSETS,
  isSafeMediaUrl,
  resolveVideoSource,
} from '../utils/mediaHelpers';
import { AdminMediaField } from '../components/admin/AdminMediaField';

describe('Phase 5 Media Validation & AdminMediaField', () => {
  it('validates safe media URLs and blocks javascript/data/protocol-relative schemes', () => {
    expect(isSafeMediaUrl('/projects/portfolio.webp')).toBe(true);
    expect(isSafeMediaUrl('https://cdn.example.com/shot.webp')).toBe(true);
    expect(isSafeMediaUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeMediaUrl('data:text/html,<svg onload=alert(1)>')).toBe(false);
    expect(isSafeMediaUrl('//evil.example.com/payload.png')).toBe(false);
  });

  it('resolves YouTube, Vimeo, and direct MP4 streams safely', () => {
    expect(resolveVideoSource('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toEqual({
      kind: 'iframe',
      src: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
      label: 'YouTube Embed',
    });

    expect(resolveVideoSource('https://youtu.be/dQw4w9WgXcQ').src).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'
    );

    expect(resolveVideoSource('https://vimeo.com/123456789')).toEqual({
      kind: 'iframe',
      src: 'https://player.vimeo.com/video/123456789',
      label: 'Vimeo Embed',
    });

    expect(resolveVideoSource('https://cdn.example.com/demo.mp4')).toEqual({
      kind: 'video',
      src: 'https://cdn.example.com/demo.mp4',
      label: 'Direct Video Stream',
    });
  });

  it('fills built-in assets, warns on unsafe URLs, and handles image preview errors cleanly', () => {
    function Harness() {
      const [val, setVal] = useState('');
      return (
        <AdminMediaField
          id="media-test"
          label="Primary Thumbnail URL"
          value={val}
          onChange={setVal}
          curatedAssets={CURATED_PROJECT_ASSETS}
        />
      );
    }

    render(<Harness />);

    fireEvent.click(screen.getByRole('button', { name: 'Calculator WebP' }));
    const input = screen.getByLabelText('Primary Thumbnail URL');
    expect(input).toHaveValue('/projects/calculator.webp');
    const previewImg = screen.getByAltText('Primary Thumbnail URL preview');
    expect(previewImg).toHaveAttribute('src', '/projects/calculator.webp');

    fireEvent.error(previewImg);
    expect(screen.getByText('Preview unavailable')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'javascript:alert(1)' } });
    expect(screen.getByRole('status')).toHaveTextContent(/URL must start with/i);
  });
});
