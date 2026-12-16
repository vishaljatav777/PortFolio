import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { AdminProjectsPanel } from '../components/admin/AdminProjectsPanel';
import { AdminEntityManager } from '../components/admin/AdminEntityManager';
import { AdminInboxPanel } from '../components/admin/AdminInboxPanel';
import { ENTITY_PANEL_CONFIGS } from '../components/admin/entityConfigs';
import * as adminService from '../services/adminService';

describe('Admin CMS Interactive CRUD Panels', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('creates, unpublishes, and deletes a project with confirmation dialog', async () => {
    const sampleProject = {
      _id: 'p1',
      id: 'aurora-app',
      title: 'Aurora Engine',
      description: 'Real-time shader telemetry workspace.',
      tags: ['React', 'WebGL'],
      status: 'published',
      featured: true,
      order: 1,
      isVisible: true,
    };

    const fetchSpy = vi
      .spyOn(adminService, 'fetchAdminProjects')
      .mockResolvedValueOnce([sampleProject])
      .mockResolvedValueOnce([sampleProject])
      .mockResolvedValueOnce([]);
    const createSpy = vi.spyOn(adminService, 'createAdminProject').mockResolvedValue(sampleProject);
    const deleteSpy = vi.spyOn(adminService, 'deleteAdminProject').mockResolvedValue({ success: true });
    const mutationCb = vi.fn();

    render(<AdminProjectsPanel onMutation={mutationCb} />);

    expect(await screen.findByText('Aurora Engine')).toBeInTheDocument();

    // Open New Project form and create
    fireEvent.click(screen.getByRole('button', { name: /New Project/i }));
    fireEvent.change(screen.getByLabelText('Slug ID'), { target: { value: 'next-project' } });
    fireEvent.change(screen.getByLabelText('Project Title'), { target: { value: 'Next Gen Portal' } });
    fireEvent.change(screen.getByLabelText('Summary Description'), {
      target: { value: 'Engineered full-stack architecture.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Gallery Image/i }));
    fireEvent.change(screen.getByLabelText('Gallery 1 URL'), {
      target: { value: 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQr/view' },
    });
    expect(screen.getByAltText('Gallery preview 1')).toHaveAttribute(
      'src',
      'https://drive.google.com/thumbnail?id=1AbCdEfGhIjKlMnOpQr&sz=w1600'
    );
    fireEvent.click(screen.getByRole('button', { name: /Add Custom Section/i }));
    fireEvent.change(screen.getByLabelText('Custom section 1 title'), {
      target: { value: 'Security Architecture' },
    });
    fireEvent.change(screen.getByLabelText('Custom section 1 content'), {
      target: { value: '- HttpOnly SameSite=Lax cookies' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Project/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'next-project',
          title: 'Next Gen Portal',
          customSections: [
            { title: 'Security Architecture', body: '- HttpOnly SameSite=Lax cookies', order: 0 },
          ],
        })
      );
    });

    // Click Delete -> opens ConfirmDialog -> confirm deletion inside dialog
    fireEvent.click(screen.getByRole('button', { name: /Delete/i }));
    const dialog = screen.getByRole('alertdialog');
    expect(dialog).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledWith('p1');
      expect(fetchSpy).toHaveBeenCalledTimes(3);
      expect(mutationCb).toHaveBeenCalled();
    });
  });

  it('manages structured collection entries via AdminEntityManager', async () => {
    vi.spyOn(adminService, 'fetchAdminCollection').mockResolvedValue([
      { _id: 'sk1', name: 'React.js', category: 'Frameworks', order: 1, status: 'published' },
    ]);
    const createItemSpy = vi
      .spyOn(adminService, 'createAdminCollectionItem')
      .mockResolvedValue({ _id: 'sk2', name: 'TypeScript' });

    render(<AdminEntityManager config={ENTITY_PANEL_CONFIGS.skills} />);

    expect(await screen.findByText('React.js')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Add Skill/i }));
    fireEvent.change(screen.getByLabelText('Skill Name'), { target: { value: 'TypeScript' } });
    fireEvent.click(screen.getByRole('button', { name: /Create Skill/i }));

    await waitFor(() => {
      expect(createItemSpy).toHaveBeenCalledWith(
        'skills',
        expect.objectContaining({ name: 'TypeScript' })
      );
    });
  });

  it('handles inbox message status updates and rating moderation cleanly', async () => {
    vi.spyOn(adminService, 'fetchAdminContacts').mockResolvedValue([
      { _id: 'c1', name: 'Hiring Lead', email: 'lead@corp.io', message: 'Hello Vishal', status: 'new' },
    ]);
    vi.spyOn(adminService, 'fetchAdminRatings').mockResolvedValue([
      { _id: 'r1', rating: 5, feedback: 'Refined design', moderationStatus: 'pending' },
    ]);
    const contactStatusSpy = vi
      .spyOn(adminService, 'updateAdminContactStatus')
      .mockResolvedValue({ _id: 'c1', status: 'read' });
    const ratingSpy = vi
      .spyOn(adminService, 'updateAdminRatingModeration')
      .mockResolvedValue({ _id: 'r1', moderationStatus: 'approved' });

    render(<AdminInboxPanel />);

    expect(await screen.findByText('Hiring Lead')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Mark Read/i }));
    await waitFor(() => {
      expect(contactStatusSpy).toHaveBeenCalledWith('c1', 'read');
    });

    fireEvent.click(screen.getByRole('tab', { name: /Ratings \(1\)/i }));
    expect(await screen.findByText('Refined design')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Approve/i }));
    await waitFor(() => {
      expect(ratingSpy).toHaveBeenCalledWith('r1', 'approved');
    });
  });

  it('caps project custom sections at 8 and shows accessible limit feedback', async () => {
    vi.spyOn(adminService, 'fetchAdminProjects').mockResolvedValue([]);

    render(<AdminProjectsPanel />);
    await screen.findByText(/No projects found/i);

    fireEvent.click(screen.getByRole('button', { name: /New Project/i }));
    const addBtn = screen.getByRole('button', { name: /Add Custom Section/i });
    expect(screen.getByText('0 / 8 custom sections')).toBeInTheDocument();

    for (let i = 0; i < 8; i += 1) {
      fireEvent.click(addBtn);
    }

    expect(addBtn).toBeDisabled();
    expect(screen.getByText('Maximum of 8 custom sections reached.')).toBeInTheDocument();
    expect(screen.getAllByPlaceholderText(/Section title/i)).toHaveLength(8);
  });
});
