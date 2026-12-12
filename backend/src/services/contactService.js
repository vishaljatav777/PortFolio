import { config } from '../config/env.js';
import { Contact } from '../models/Contact.js';
import { isDbConnected } from '../config/db.js';
import { hashAnonymousToken } from './analyticsService.js';
import { sendContactNotification } from './emailService.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

export async function processContactMessage(validatedData, ipAddress = '') {
  if (validatedData?.isSpam) {
    logger.info('Honeypot triggered on contact submission; skipping persistence and email.');
    return {
      success: true,
      message: 'Thank you! Your message has been received successfully.',
      id: null,
    };
  }

  const { name, email, message } = validatedData;
  const cleanIp = String(ipAddress || '').trim();
  const ipHash =
    cleanIp && config.hasValidAnalyticsSalt && config.analyticsSalt
      ? hashAnonymousToken('contact-ip', cleanIp)
      : '';
  let savedContact = null;

  if (isDbConnected()) {
    try {
      savedContact = await Contact.create({
        name,
        email,
        message,
        ipHash,
      });
      logger.info(`Contact message saved to database with ID: ${savedContact._id}`);
    } catch (err) {
      logger.error('Failed to save contact to MongoDB:', err.message);
    }
  }

  // If persisted in DB, dispatch email in background and record delivery status
  if (savedContact) {
    sendContactNotification({ name, email, message })
      .then((sent) =>
        Contact.findByIdAndUpdate(savedContact._id, {
          emailSent: Boolean(sent),
          emailError: sent ? '' : 'SMTP unconfigured or delivery failed',
        })
      )
      .catch((err) => {
        logger.error('Background notification/status update error:', err.message);
      });
  } else {
    const emailDelivered = await sendContactNotification({ name, email, message });
    if (!emailDelivered) {
      throw new AppError(
        'Contact service is temporarily unavailable. Please try again later or email directly.',
        503
      );
    }
  }

  return {
    success: true,
    message: 'Thank you! Your message has been received successfully.',
    id: savedContact?._id || null,
  };
}

