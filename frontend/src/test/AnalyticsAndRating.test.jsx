import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { Footer } from '../components/layout/Footer';
import { WebsiteRating } from '../components/feedback/WebsiteRating';
import * as analyticsService from '../services/analyticsService';
import * as ratingService from '../services/ratingService';

describe('Visitor Analytics Footer & Interactive WebsiteRating', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    analyticsService.resetSessionVisitFlagForTests();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('displays live visitor stats in Footer, polls heartbeat cleanly without duplicate visits, and falls back gracefully on failure', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    const visitSpy = vi.spyOn(analyticsService, 'registerPortfolioVisit').mockResolvedValue({
      totalVisits: 12458,
      uniqueVisitors: 8420,
      activeVisitors: 8,
      approximate: true,
    });
    const heartbeatSpy = vi.spyOn(analyticsService, 'sendAnalyticsHeartbeat').mockResolvedValue({
      totalVisits: 12458,
      uniqueVisitors: 8420,
      activeVisitors: 11,
      approximate: true,
    });

    const { unmount } = render(<Footer />);

    await waitFor(() => {
      expect(screen.getByText('12,458')).toBeInTheDocument();
      expect(screen.getByText('8,420')).toBeInTheDocument();
      expect(screen.getByText('8')).toBeInTheDocument();
    });
    expect(visitSpy).toHaveBeenCalledTimes(1);

    await act(async () => {
      vi.advanceTimersByTime(45000);
    });

    await waitFor(() => {
      expect(heartbeatSpy).toHaveBeenCalledTimes(1);
      expect(screen.getByText('11')).toBeInTheDocument();
    });

    unmount();

    // Advancing timer after unmount must not fire further heartbeats
    await act(async () => {
      vi.advanceTimersByTime(45000);
    });
    expect(heartbeatSpy).toHaveBeenCalledTimes(1);

    // Graceful unavailable state when backend rejects
    visitSpy.mockRejectedValueOnce(new Error('Network unavailable'));
    render(<Footer />);
    await waitFor(() => {
      expect(screen.getByText(/Live visitor telemetry unavailable/i)).toBeInTheDocument();
    });
  });

  it('renders WebsiteRating aggregate statistics, validates stars, submits optional feedback, and handles duplicates cleanly', async () => {
    vi.spyOn(ratingService, 'fetchPortfolioRatings').mockResolvedValue({
      averageRating: 4.8,
      totalRatings: 120,
      distribution: { 1: 2, 2: 3, 3: 5, 4: 20, 5: 90 },
    });

    const submitSpy = vi.spyOn(ratingService, 'submitPortfolioRating').mockResolvedValue({
      success: true,
      message: 'Thank you! Your rating has been recorded.',
      data: {
        averageRating: 4.8,
        totalRatings: 121,
        distribution: { 1: 2, 2: 3, 3: 5, 4: 20, 5: 91 },
      },
    });

    render(<WebsiteRating />);

    await waitFor(() => {
      expect(screen.getByText('How would you rate my portfolio?')).toBeInTheDocument();
      expect(screen.getByText('4.8')).toBeInTheDocument();
      expect(screen.getByText(/Based on 120 ratings\./i)).toBeInTheDocument();
    });

    // Submitting without choosing stars triggers accessible validation message
    fireEvent.click(screen.getByRole('button', { name: /Submit Rating/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Please select a star rating between 1 and 5/i);
    expect(submitSpy).not.toHaveBeenCalled();

    // Select 5 stars + feedback
    const fiveStarBtn = screen.getByRole('radio', { name: /5 stars — Excellent\./i });
    fireEvent.click(fiveStarBtn);
    expect(fiveStarBtn).toHaveAttribute('aria-checked', 'true');

    fireEvent.change(screen.getByLabelText(/Optional Feedback/i), {
      target: { value: 'Impressive attention to performance and theme polish!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Submit Rating/i }));

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledWith({
        rating: 5,
        feedback: 'Impressive attention to performance and theme polish!',
        website: '',
      });
      expect(screen.getByText(/Based on 121 ratings\./i)).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent(/Thank you! Your rating has been recorded/i);
      expect(screen.getByRole('button', { name: /Rating Submitted/i })).toBeDisabled();
    });
  });

  it('displays safe unavailable rating fallback when backend fails', async () => {
    vi.spyOn(ratingService, 'fetchPortfolioRatings').mockRejectedValue(new Error('503 Unavailable'));
    render(<WebsiteRating />);

    await waitFor(() => {
      expect(screen.getByText(/Live rating statistics are currently unavailable/i)).toBeInTheDocument();
    });
  });

  it('renders clean two-column Footer bottom without Sitemap or 3D credit and supports Back to top', async () => {
    vi.spyOn(analyticsService, 'registerPortfolioVisit').mockRejectedValue(new Error('offline'));
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const currentYear = new Date().getFullYear();

    render(<Footer />);

    expect(screen.getByText(`© ${currentYear} Vishal Jatav`)).toBeInTheDocument();
    expect(screen.getByText('All rights reserved.')).toBeInTheDocument();
    expect(screen.getByText('Full-Stack Developer')).toBeInTheDocument();
    expect(screen.getByText('Building digital experiences.')).toBeInTheDocument();

    expect(screen.queryByRole('link', { name: /Sitemap/i })).toBeNull();
    expect(screen.queryByRole('link', { name: /Privacy/i })).toBeNull();
    expect(screen.queryByRole('link', { name: /CC BY 4.0/i })).toBeNull();
    expect(screen.queryByText(/3D Showcase:/i)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Back to top' }));
    expect(scrollSpy).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
  });
});
