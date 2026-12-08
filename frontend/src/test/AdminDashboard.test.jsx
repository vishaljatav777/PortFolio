import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import * as adminService from '../services/adminService';

describe('Admin Dashboard Routing, Guard & Overview UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('redirects unauthenticated /admin visitors to /admin/login without rendering public Footer telemetry', async () => {
    vi.spyOn(adminService, 'fetchCurrentAdminRequest').mockRejectedValue(
      new Error('Authentication required.')
    );

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: /Portfolio Admin/i, level: 1 })).toBeInTheDocument();
    expect(screen.queryByLabelText(/Live portfolio visitor statistics/i)).not.toBeInTheDocument();
  });

  it('signs in through AdminLoginPage and renders KPI overview telemetry and shortcuts', async () => {
    vi.spyOn(adminService, 'fetchCurrentAdminRequest').mockRejectedValue(
      new Error('Authentication required.')
    );
    const loginSpy = vi.spyOn(adminService, 'loginAdminRequest').mockResolvedValue({
      admin: { id: 'adm-1', email: 'admin@example.com', role: 'admin' },
      csrfToken: 'csrf-test-token',
      expiresAt: new Date(Date.now() + 3600000).toISOString(),
    });
    vi.spyOn(adminService, 'fetchAdminOverviewRequest').mockResolvedValue({
      projects: { total: 6, published: 5, draft: 1 },
      sections: {
        skills: 18,
        publishedSkills: 18,
        education: 2,
        experience: 0,
        achievements: 3,
      },
      inbox: { unreadContacts: 2, totalContacts: 4, pendingRatings: 1, totalRatings: 3 },
      recentUpdates: [
        {
          _id: 'log-1',
          action: 'LOGIN_SUCCESS',
          entityType: 'auth',
          summary: 'Admin signed in successfully',
          createdAt: '2026-12-07T07:00:00.000Z',
        },
      ],
    });

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const emailInput = await screen.findByLabelText('Admin Email');
    fireEvent.change(emailInput, { target: { value: 'admin@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'Sovereign#Empire2026!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In to Dashboard/i }));

    await waitFor(() => {
      expect(loginSpy).toHaveBeenCalledWith({
        email: 'admin@example.com',
        password: 'Sovereign#Empire2026!',
      });
    });

    expect(
      await screen.findByRole('heading', { name: /Portfolio Command Overview/i })
    ).toBeInTheDocument();
    expect(screen.getByText('admin@example.com')).toBeInTheDocument();
    expect(await screen.findByText('Admin signed in successfully')).toBeInTheDocument();

    // Clicking a module shortcut transitions section cleanly
    vi.spyOn(adminService, 'fetchAdminProjects').mockResolvedValue([]);
    fireEvent.click(screen.getByRole('button', { name: /Projects Showcase/i }));
    expect(await screen.findByRole('heading', { name: /Projects Showcase Manager/i, level: 2 })).toBeInTheDocument();
  });

  it('signs out cleanly and returns user to /admin/login', async () => {
    vi.spyOn(adminService, 'fetchCurrentAdminRequest').mockResolvedValue({
      admin: { id: 'adm-1', email: 'admin@example.com', role: 'admin' },
      csrfToken: 'csrf-test-token',
      expiresAt: new Date(Date.now() + 3600000).toISOString(),
    });
    vi.spyOn(adminService, 'fetchAdminOverviewRequest').mockResolvedValue({
      projects: { total: 6, published: 6, draft: 0 },
      sections: { skills: 18, publishedSkills: 18, education: 2, experience: 0, achievements: 3 },
      inbox: { unreadContacts: 0, totalContacts: 0, pendingRatings: 0, totalRatings: 0 },
      recentUpdates: [],
    });
    const logoutSpy = vi.spyOn(adminService, 'logoutAdminRequest').mockResolvedValue();

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const signOutBtn = await screen.findByRole('button', { name: /Sign Out/i });
    fireEvent.click(signOutBtn);

    await waitFor(() => {
      expect(logoutSpy).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByRole('heading', { name: /Portfolio Admin/i, level: 1 })).toBeInTheDocument();
  });
});
