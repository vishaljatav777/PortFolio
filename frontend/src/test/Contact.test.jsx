import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { Contact } from '../sections/Contact';
import * as contactService from '../services/contactService';

describe('Contact', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('shows field validation errors for invalid inputs without calling API', async () => {
    const spy = vi.spyOn(contactService, 'submitContactMessage');
    render(<Contact />);

    fireEvent.change(screen.getByLabelText('Your Name'), { target: { value: 'A' } });
    fireEvent.change(screen.getByLabelText('Your Email'), { target: { value: 'invalid' } });
    fireEvent.change(screen.getByLabelText('Your Message'), { target: { value: 'short' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Send Message' }).closest('form'));

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText(/Name must be at least 2 characters/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Your Name')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/Please provide a valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/Message must be at least 10 characters/i)).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it('submits valid message and resets form on success', async () => {
    vi.spyOn(contactService, 'submitContactMessage').mockResolvedValue({
      success: true,
      message: 'Thank you! Your message has been sent successfully.',
    });

    render(<Contact />);

    fireEvent.change(screen.getByLabelText('Your Name'), { target: { value: 'Jane Doe' } });
    fireEvent.change(screen.getByLabelText('Your Email'), { target: { value: 'jane@example.com' } });
    fireEvent.change(screen.getByLabelText('Your Message'), {
      target: { value: 'Interested in collaborating on a full-stack project.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(await screen.findByText(/Thank you! Your message has been sent successfully/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByLabelText('Your Name')).toHaveValue('');
    });
  });

  it('prevents duplicate sends and keeps edits made while the request is pending', async () => {
    let completeRequest;
    const submit = vi.spyOn(contactService, 'submitContactMessage').mockImplementation(
      () => new Promise((resolve) => { completeRequest = resolve; })
    );
    render(<Contact />);
    const message = screen.getByLabelText('Your Message');
    fireEvent.change(screen.getByLabelText('Your Name'), { target: { value: 'Jane Doe' } });
    fireEvent.change(screen.getByLabelText('Your Email'), { target: { value: 'jane@example.com' } });
    fireEvent.change(message, { target: { value: 'My first message.' } });
    fireEvent.submit(message.form);
    fireEvent.submit(message.form);
    expect(submit).toHaveBeenCalledTimes(1);
    fireEvent.change(message, { target: { value: 'A follow-up question.' } });
    completeRequest({ success: true, message: 'Received' });
    await screen.findByText('Received');
    expect(message).toHaveValue('A follow-up question.');
    fireEvent.change(message, { target: { value: 'Updated question.' } });
    expect(screen.getByRole('button', { name: 'Send Message' })).toBeEnabled();
  });

  it('shows direct mailto fallback when submission fails', async () => {
    vi.spyOn(contactService, 'submitContactMessage').mockRejectedValue(
      new Error('Contact service unavailable')
    );

    render(<Contact />);

    fireEvent.change(screen.getByLabelText('Your Name'), { target: { value: 'Jane Doe' } });
    fireEvent.change(screen.getByLabelText('Your Email'), { target: { value: 'jane@example.com' } });
    fireEvent.change(screen.getByLabelText('Your Message'), {
      target: { value: 'Interested in collaborating on a full-stack project.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send Message' }));

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText(/Contact service unavailable/i)).toBeInTheDocument();
    expect(
      within(alert).getByRole('link', { name: 'vishal.jatav.it@gmail.com' })
    ).toHaveAttribute('href', 'mailto:vishal.jatav.it@gmail.com');
  });
});
