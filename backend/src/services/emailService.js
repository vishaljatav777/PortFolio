import nodemailer from 'nodemailer';
import { config } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { escapeHtml, stripControlChars } from '../utils/sanitize.js';

let cachedTransporter = null;

export { escapeHtml };

export function sanitizeHeaderValue(value) {
  return stripControlChars(value, { replacement: ' ' }).trim();
}

export function isSmtpConfigured() {
  return Boolean(config.smtp.host && config.smtp.user && config.smtp.pass);
}

function getTransporter() {
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      pool: true,
      maxConnections: 3,
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
    });
  }
  return cachedTransporter;
}

export async function sendContactNotification({ name, email, message }) {
  if (!isSmtpConfigured()) {
    logger.info('SMTP credentials not configured. Skipping email dispatch.');
    return false;
  }

  const safeSubjectName = sanitizeHeaderValue(name);
  const safeReplyTo = sanitizeHeaderValue(email);
  const escapedName = escapeHtml(name);
  const escapedEmail = escapeHtml(email);
  const escapedMessageHtml = escapeHtml(message).replace(/\r?\n/g, '<br>');

  try {
    const transporter = getTransporter();

    const recipient = config.smtp.to || config.smtp.user;

    await transporter.sendMail({
      from: `"Portfolio Contact" <${config.smtp.user}>`,
      replyTo: safeReplyTo,
      to: recipient,
      subject: `New Portfolio Message from ${safeSubjectName}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>Name:</strong> ${escapedName}</p>
        <p><strong>Email:</strong> <a href="mailto:${escapedEmail}">${escapedEmail}</a></p>
        <p><strong>Message:</strong></p>
        <p>${escapedMessageHtml}</p>
      `,
    });

    logger.info(`Notification email dispatched to ${config.smtp.to}`);
    return true;
  } catch (error) {
    logger.error('Failed to send email notification:', error.message);
    return false;
  }
}

