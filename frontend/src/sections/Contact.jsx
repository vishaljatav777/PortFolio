import React, { useState } from 'react';
import { FaChevronDown, FaEnvelope, FaExternalLinkAlt, FaMapMarkerAlt } from 'react-icons/fa';
import { usePortfolioContent } from '../hooks/usePortfolioContent';
import { Button } from '../components/common/Button';
import { EditorialHeader } from '../components/layout/EditorialHeader';
import {
  AnimatedContent,
  ClickSpark,
  FadeContent,
  GradientText,
  Magnet,
  SpotlightCard,
} from '../components/animations';
import { submitContactMessage } from '../services/contactService';
import { WebsiteRating } from '../components/feedback/WebsiteRating';
import { CONTACT_LIMITS, validateContactForm } from '../utils/helpers';
import './Contact.css';

const INITIAL_FORM_DATA = { name: '', email: '', message: '', website: '' };

export function Contact({ headingTag = 'h2' }) {
  const { profile, faqs, resume } = usePortfolioContent();
  const displayEmail = profile.email || 'vishal.jatav.it@gmail.com';
  const displayLocation = profile.location || 'Bhopal, Madhya Pradesh, India';
  const displaySocials = profile.socialLinks || [];
  const buildFocusList = profile.whatIBuild || [];
  const faqList = Array.isArray(faqs) ? faqs : [];
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState('idle'); // 'idle' | 'sending' | 'success' | 'error'
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (status === 'success') setStatus('idle');
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;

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
      // Keep any edits made while the previous message was in flight.
      setFormData((current) => current === formData ? INITIAL_FORM_DATA : current);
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
        <EditorialHeader
          id="contact-heading"
          eyebrow="Direct Contact"
          indexLabel="06"
          title="Get In Touch"
          headingTag={headingTag}
          subtitle="Open to software engineering roles, internships, and collaborative full-stack development projects."
        />

        <div className="contact-container">
          <FadeContent className="contact-info" duration={0.55}>
            <div className="contact-concierge-intro">
              <h3 className="contact-heading">
                <GradientText>Let&apos;s Connect</GradientText>
              </h3>
              <p className="contact-subtext">
                {profile.collaborationIntro ||
                  "I am currently looking for new opportunities, and my inbox is always open. Whether you have a question, want to collaborate on a project, or just want to say hi, I'll do my best to get back to you!"}
              </p>
              <div className="contact-status-badges">
                <span className="contact-availability-pill">
                  {profile.availabilityNote || 'Open to Software Engineering Roles & Internships'}
                </span>
                {profile.responseTime && (
                  <span className="contact-response-pill">{profile.responseTime}</span>
                )}
              </div>
            </div>

            <div className="contact-channels">
              <SpotlightCard className="info-item contact-info-card">
                <span className="info-icon-wrapper" aria-hidden="true">
                  <FaEnvelope />
                </span>
                <div className="info-copy">
                  <span className="info-label">Direct Email</span>
                  <a href={`mailto:${displayEmail}`} className="info-value">
                    {displayEmail}
                  </a>
                </div>
              </SpotlightCard>

              <SpotlightCard className="info-item contact-info-card">
                <span className="info-icon-wrapper" aria-hidden="true">
                  <FaMapMarkerAlt />
                </span>
                <div className="info-copy">
                  <span className="info-label">Base Location</span>
                  <span className="info-value">{displayLocation}</span>
                </div>
              </SpotlightCard>
            </div>

            <div className="contact-social-block">
              <span className="contact-social-title">Executive Channels</span>
              <div className="contact-social-rail">
                {displaySocials.map((social) => {
                  const Icon = social.icon;
                  return (
                    <Magnet key={social.name} padding={18} magnetStrength={4}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-social-pill"
                        aria-label={social.name}
                      >
                        <Icon className="contact-social-icon" aria-hidden="true" />
                        <span>{social.name}</span>
                        <FaExternalLinkAlt className="contact-social-ext" aria-hidden="true" />
                      </a>
                    </Magnet>
                  );
                })}
              </div>
            </div>
          </FadeContent>

          <AnimatedContent className="contact-form-column" distance={22} delay={0.08}>
            <div className="contact-form-wrapper monolith-surface">
              <div className="contact-form-topbar">
                <span className="editorial-kicker">Message Dispatch</span>
                <span className="contact-availability">
                  <span className="contact-availability-dot" aria-hidden="true" />
                  Inbox Open
                </span>
              </div>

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
                      <a href={`mailto:${displayEmail}`}>{displayEmail}</a>.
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
                      variant="submit"
                      animation="magnetic-submit"
                      status={status === 'sending' ? 'loading' : status === 'success' ? 'success' : status === 'error' ? 'error' : 'idle'}
                      disabled={status === 'sending'}
                      className="submit-btn"
                      withArrow={status !== 'sending'}
                    >
                      {status === 'sending'
                        ? 'Sending Message...'
                        : status === 'success'
                          ? 'Message Dispatched'
                          : 'Send Message'}
                    </Button>
                  </Magnet>
                </ClickSpark>
              </form>
            </div>
          </AnimatedContent>
        </div>

        {/* What We Can Build & Collaboration Approach */}
        {buildFocusList.length > 0 && (
          <div className="contact-collab-section" aria-label="Collaboration scope and approach">
            <div className="contact-collab-head">
              <span className="editorial-kicker">Collaboration Scope</span>
              <h3>What We Can Build Together</h3>
            </div>
            <div className="contact-collab-grid">
              {buildFocusList.map((item, idx) => (
                <article key={item.title || idx} className="contact-collab-card monolith-surface">
                  <span className="home-pillar-code">{item.code || String(idx + 1).padStart(2, '0')}</span>
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Frequently Asked Questions */}
        {faqList.length > 0 && (
          <div className="contact-faq-section" aria-labelledby="contact-faq-heading">
            <div className="contact-collab-head">
              <span className="editorial-kicker">Quick Clarity</span>
              <h3 id="contact-faq-heading">Frequently Asked Questions</h3>
            </div>
            <div className="contact-faq-list">
              {faqList.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={faq._id || faq.question} className="contact-faq-item monolith-surface">
                    <button
                      type="button"
                      className="contact-faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    >
                      <span>{faq.question}</span>
                      <FaChevronDown
                        className={`contact-faq-chevron ${isOpen ? 'is-open' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && <p className="contact-faq-answer">{faq.answer}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Final Invitation */}
        <div className="contact-final-cta monolith-surface">
          <div>
            <span className="editorial-kicker">Next Step</span>
            <h3>Review Built Systems &amp; Credentials</h3>
            <p>
              Explore my React and Node.js projects before starting a conversation.
            </p>
          </div>
          <div className="contact-final-actions">
            <Button variant="primary" animation="magnetic-submit" to="/projects" withArrow>
              Explore Projects
            </Button>
            {resume?.isVisible !== false && (
              <Button variant="outline" animation="magnetic-submit" to="/resume">
                View Resume
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="contact-rating-band">
        <WebsiteRating />
      </div>
    </section>
  );
}

export default Contact;
