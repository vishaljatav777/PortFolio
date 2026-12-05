import React, { useState } from 'react';
import { FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';
import { contactInfo } from '../data/socialLinks';
import { Button } from '../components/common/Button';
import {
  AnimatedContent,
  ClickSpark,
  ElectricBorder,
  FadeContent,
  GradientText,
  Magnet,
  ScrollReveal,
  SpotlightCard,
} from '../components/animations';
import { submitContactMessage } from '../services/contactService';
import { WebsiteRating } from '../components/feedback/WebsiteRating';
import { CONTACT_LIMITS, validateContactForm } from '../utils/helpers';
import './Contact.css';

const INITIAL_FORM_DATA = { name: '', email: '', message: '', website: '' };

export function Contact({ headingTag = 'h2' }) {
  const Heading = headingTag;
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState('idle'); // 'idle' | 'sending' | 'success' | 'error'
  const [feedbackMessage, setFeedbackMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = validateContactForm(formData);
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      setStatus('error');
      setFeedbackMessage(validation.firstError);
      return;
    }

    setFieldErrors({});
    setStatus('sending');
    setFeedbackMessage('');

    try {
      const result = await submitContactMessage({
        name: formData.name.trim(),
        email: formData.email.trim(),
        message: formData.message.trim(),
        website: formData.website,
      });
      setStatus('success');
      setFeedbackMessage(result.message);
      setFormData(INITIAL_FORM_DATA);
    } catch (err) {
      if (import.meta.env.DEV) {
        console.error('Contact form submission error:', err);
      }
      setStatus('error');
      setFeedbackMessage(
        err.message || 'Oops! There was a problem submitting your message. Please try again.'
      );
    }
  };

  return (
    <section id="contact" className="contact-section">
      <div className="container">
        <ScrollReveal yOffset={16}>
          <Heading className="section-title">Get In Touch</Heading>
        </ScrollReveal>

        <div className="contact-container">
          <FadeContent className="contact-info" duration={0.55}>
            <h3 className="contact-heading">
              <GradientText>Let&apos;s Connect</GradientText>
            </h3>
            <p className="contact-subtext">
              I am currently looking for new opportunities, and my inbox is always open.
              Whether you have a question, want to collaborate on a project, or just want to say hi,
              I&apos;ll do my best to get back to you!
            </p>

            <SpotlightCard className="info-item contact-info-card">
              <span className="info-icon-wrapper" aria-hidden="true">
                <FaEnvelope />
              </span>
              <div>
                <span className="info-label">Email</span>
                <a href={`mailto:${contactInfo.email}`} className="info-value">
                  {contactInfo.email}
                </a>
              </div>
            </SpotlightCard>

            <SpotlightCard className="info-item contact-info-card">
              <span className="info-icon-wrapper" aria-hidden="true">
                <FaMapMarkerAlt />
              </span>
              <div>
                <span className="info-label">Location</span>
                <span className="info-value">{contactInfo.location}</span>
              </div>
            </SpotlightCard>
          </FadeContent>

          <AnimatedContent className="contact-form-column" distance={22} delay={0.08}>
            <ElectricBorder borderRadius={12} speed={6}>
              <div className="contact-form-wrapper">
                <form onSubmit={handleSubmit} className="contact-form" noValidate>
                  {status === 'success' && (
                    <div className="alert alert-success" role="alert">
                      {feedbackMessage}
                    </div>
                  )}

                  {status === 'error' && (
                    <div className="alert alert-danger" role="alert">
                      <p>{feedbackMessage}</p>
                      <p className="alert-fallback">
                        You can also email me directly at{' '}
                        <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>.
                      </p>
                    </div>
                  )}

                  <div className="honeypot-field" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      type="text"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="contact-name" className="form-label">Your Name</label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      placeholder="e.g. Jane Doe"
                      value={formData.name}
                      onChange={handleChange}
                      minLength={CONTACT_LIMITS.NAME_MIN}
                      maxLength={CONTACT_LIMITS.NAME_MAX}
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                      required
                      className="form-input"
                    />
                    {fieldErrors.name && (
                      <span id="contact-name-error" className="field-error">
                        {fieldErrors.name}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="contact-email" className="form-label">Your Email</label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      placeholder="e.g. jane@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      maxLength={CONTACT_LIMITS.EMAIL_MAX}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                      required
                      className="form-input"
                    />
                    {fieldErrors.email && (
                      <span id="contact-email-error" className="field-error">
                        {fieldErrors.email}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="contact-message" className="form-label">Your Message</label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows="5"
                      placeholder="Write your message here..."
                      value={formData.message}
                      onChange={handleChange}
                      minLength={CONTACT_LIMITS.MESSAGE_MIN}
                      maxLength={CONTACT_LIMITS.MESSAGE_MAX}
                      aria-invalid={Boolean(fieldErrors.message)}
                      aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                      required
                      className="form-input form-textarea"
                    ></textarea>
                    {fieldErrors.message && (
                      <span id="contact-message-error" className="field-error">
                        {fieldErrors.message}
                      </span>
                    )}
                  </div>

                  <ClickSpark sparkColor="var(--accent-primary)" sparkCount={8}>
                    <Magnet padding={32} magnetStrength={6} wrapperClassName="contact-submit-magnet">
                      <Button
                        type="submit"
                        variant="primary"
                        disabled={status === 'sending'}
                        className="submit-btn"
                        withArrow={status !== 'sending'}
                      >
                        {status === 'sending' ? 'Sending Message...' : 'Send Message'}
                      </Button>
                    </Magnet>
                  </ClickSpark>
                </form>
              </div>
            </ElectricBorder>
          </AnimatedContent>
        </div>
      </div>

      <WebsiteRating />
    </section>
  );
}

export default Contact;
