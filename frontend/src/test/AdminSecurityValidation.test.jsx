import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { AdminProjectsPanel } from '../components/admin/AdminProjectsPanel';
import { AdminAuthProvider } from '../context/AuthContext';
import * as adminService from '../services/adminService';

describe('Frontend Admin Login Validation & Duplicate-Submission Guard', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects malformed email/short password client-side and guards against duplicate login submits', async () => {
    vi.spyOn(adminService, 'fetchCurrentAdminRequest').mockRejectedValue(new Error('No session'));

    let resolveLogin;
    const loginSpy = vi.spyOn(adminService, 'loginAdminRequest').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve;
        })
    );

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <AdminAuthProvider>
          <AdminLoginPage />
        </AdminAuthProvider>
      </MemoryRouter>
    );

    const emailInput = await screen.findByLabelText('Admin Email');
    fireEvent.change(emailInput, { target: { value: 'bad-email' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: '123' } });

    const submitBtn = screen.getByRole('button', { name: /Sign In to Dashboard/i });
    await waitFor(() => expect(submitBtn).not.toBeDisabled());
    fireEvent.click(submitBtn);

    expect(await screen.findByRole('alert')).toHaveTextContent(/valid admin email/i);
    expect(loginSpy).not.toHaveBeenCalled();

    // Valid submit locks button immediately to prevent duplicate submit
    fireEvent.change(emailInput, { target: { value: 'admin@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'Sovereign#Empire2026!' },
    });
    fireEvent.click(submitBtn);
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(loginSpy).toHaveBeenCalledTimes(1);
    });

    resolveLogin({ admin: { email: 'admin@example.com' }, csrfToken: 't' });
  });

  it('displays server errors cleanly without leaking raw HTML when project save fails', async () => {
    vi.spyOn(adminService, 'fetchAdminProjects').mockResolvedValue([]);
    vi.spyOn(adminService, 'createAdminProject').mockRejectedValue(
      new Error('Live URL must use https://, http://, or a safe relative path.')
    );

    render(<AdminProjectsPanel />);
    fireEvent.click(await screen.findByRole('button', { name: /New Project/i }));
    fireEvent.change(screen.getByLabelText('Slug ID'), { target: { value: 'bad-url-test' } });
    fireEvent.change(screen.getByLabelText('Project Title'), { target: { value: 'XSS Probe' } });
    fireEvent.change(screen.getByLabelText('Summary Description'), {
      target: { value: 'Validating URL enforcement.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Project/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Live URL must use https:\/\/, http:\/\/, or a safe relative path/i
    );
  });
});
