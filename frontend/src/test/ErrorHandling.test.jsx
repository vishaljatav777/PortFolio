import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ErrorPage } from '../components/errors/ErrorPage';
import { ERROR_ANIMATIONS } from '../components/errors/animations';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { HTTP_ERROR_MAP, getSafeHttpErrorMessage } from '../utils/httpErrors';
import { AppRoutes } from '../App';

const REQUIRED_STATUS_CODES = [400, 401, 403, 404, 408, 429, 500, 502, 503, 504];

describe('HTTP Error Pages & ErrorBoundary', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('maps each required status code to a distinct independent animation component', () => {
    const seenComponents = new Set();
    const seenAnimationClasses = new Set();

    for (const code of REQUIRED_STATUS_CODES) {
      const AnimComponent = ERROR_ANIMATIONS[code];
      expect(AnimComponent).toBeTypeOf('function');
      seenComponents.add(AnimComponent);

      const { container, unmount } = render(
        <MemoryRouter>
          <ErrorPage statusCode={code} />
        </MemoryRouter>
      );

      const animNode = container.querySelector(`[data-animation="${code}"]`);
      expect(animNode).toBeInTheDocument();
      expect(animNode).toHaveClass(`err-anim-${code}`);
      seenAnimationClasses.add(`err-anim-${code}`);
      unmount();
    }

    expect(seenComponents.size).toBe(10);
    expect(seenAnimationClasses.size).toBe(10);
  });

  it('supports all required HTTP status codes (400-504) with title, description, and actions', () => {
    for (const code of REQUIRED_STATUS_CODES) {
      const info = HTTP_ERROR_MAP[code];
      const { unmount } = render(
        <MemoryRouter>
          <ErrorPage statusCode={code} onRetry={info.retryable ? vi.fn() : undefined} />
        </MemoryRouter>
      );

      expect(screen.getByLabelText(`Error code ${code}`)).toHaveTextContent(String(code));
      expect(screen.getByRole('heading', { name: info.title })).toBeInTheDocument();
      expect(screen.getByText(info.description)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Go Home' })).toHaveAttribute('href', '/');
      expect(screen.getByRole('button', { name: 'Go Back' })).toBeInTheDocument();
      if (info.retryable) {
        expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
      } else {
        expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
      }
      unmount();
    }
  });

  it('renders custom 404 page on unknown frontend route without fabricating an HTTP status', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/does-not-exist']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(container.querySelector('[data-animation="404"]')).toBeInTheDocument();
    expect(screen.getByText('Route Not Found')).toBeInTheDocument();
    expect(screen.getByLabelText('Error code 404')).toHaveTextContent('404');
    expect(screen.getByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'View Projects' })).toHaveAttribute('href', '/projects');
  });

  it('catches rendering exceptions in ErrorBoundary and recovers on Retry', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let shouldCrash = true;

    function UnstableWidget() {
      if (shouldCrash) {
        throw new Error('Render crash with internal /src/secret path');
      }
      return <p>Recovered successfully</p>;
    }

    const { container } = render(
      <MemoryRouter>
        <ErrorBoundary>
          <UnstableWidget />
        </ErrorBoundary>
      </MemoryRouter>
    );

    expect(container.querySelector('[data-animation="500"]')).toBeInTheDocument();
    expect(screen.getByText('Application Error')).toBeInTheDocument();
    expect(screen.getByLabelText('Error code 500')).toHaveTextContent('500');
    expect(screen.getByRole('heading', { name: 'Something Went Wrong' })).toBeInTheDocument();
    expect(screen.queryByText(/\/src\/secret/i)).not.toBeInTheDocument();

    shouldCrash = false;
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(screen.getByText('Recovered successfully')).toBeInTheDocument();
  });

  it('executes Retry and Go Back navigation actions', () => {
    const onRetry = vi.fn();
    render(
      <MemoryRouter initialEntries={['/', '/projects']}>
        <Routes>
          <Route path="/" element={<h1>Home View</h1>} />
          <Route path="/projects" element={<ErrorPage statusCode={503} onRetry={onRetry} />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Go Back' }));
    expect(screen.getByRole('heading', { name: 'Home View' })).toBeInTheDocument();
  });

  it('sanitizes internal server errors while mapping 401, 403, 429, 500, 502, 503, 504 safely', async () => {
    vi.resetModules();
    vi.doMock('../constants', () => ({
      API_BASE_URL: 'https://api.example.test/api',
      RESUME_URL: '/Resume.pdf',
    }));
    const { apiClient } = await import('../services/api');
    const { ApiError: FreshApiError } = await import('../utils/httpErrors');

    const statusCodes = [401, 403, 429, 500, 502, 503, 504];
    for (const status of statusCodes) {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: false,
          status,
          json: async () => ({
            message: 'MongoServerError at /opt/render/src/db.js: MONGODB_URI leak',
          }),
        })
      );

      let caught;
      try {
        await apiClient('/projects');
      } catch (err) {
        caught = err;
      }

      expect(caught).toBeInstanceOf(FreshApiError);
      expect(caught.status).toBe(status);
      expect(caught.message).toBe(HTTP_ERROR_MAP[status].description);
      expect(caught.message).not.toMatch(/Mongo|MONGODB_URI|\/opt\/render/i);
    }

    // Network error without HTTP response must not simulate a status code
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    let netErr;
    try {
      await apiClient('/projects');
    } catch (err) {
      netErr = err;
    }
    expect(netErr).toBeInstanceOf(FreshApiError);
    expect(netErr.status).toBeUndefined();

    // AbortError timeout without HTTP response must not simulate HTTP 408
    const abortErr = new Error('Aborted');
    abortErr.name = 'AbortError';
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortErr));
    let timeoutErr;
    try {
      await apiClient('/projects');
    } catch (err) {
      timeoutErr = err;
    }
    expect(timeoutErr).toBeInstanceOf(FreshApiError);
    expect(timeoutErr.status).toBeUndefined();

    // 400 clean validation feedback passes through safely while internal markers are stripped
    expect(getSafeHttpErrorMessage(400, 'Please provide a valid email address.')).toBe(
      'Please provide a valid email address.'
    );
    expect(getSafeHttpErrorMessage(400, 'SyntaxError at /src/app.js')).toBe(
      HTTP_ERROR_MAP[400].description
    );

    vi.doUnmock('../constants');
    vi.unstubAllGlobals();
  });

  it('renders cleanly outside Router and supports light/dark theme selectors', () => {
    document.documentElement.setAttribute('data-theme', 'light');
    const { container, rerender } = render(<ErrorPage statusCode={502} onRetry={vi.fn()} />);
    expect(container.querySelector('[data-animation="502"]')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('button', { name: 'Go Back' })).toBeInTheDocument();

    document.documentElement.setAttribute('data-theme', 'dark');
    rerender(<ErrorPage statusCode={504} onRetry={vi.fn()} />);
    expect(container.querySelector('[data-animation="504"]')).toBeInTheDocument();
    expect(screen.getByLabelText('Error code 504')).toHaveTextContent('504');
    document.documentElement.removeAttribute('data-theme');
  });
});
