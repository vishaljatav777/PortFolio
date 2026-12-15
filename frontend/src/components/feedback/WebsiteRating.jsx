import React, { useEffect, useState } from 'react';
import { FaCheckCircle, FaStar } from 'react-icons/fa';
import { Button } from '../common/Button';
import { ScrollReveal } from '../animations';
import {
  FEEDBACK_MAX_LENGTH,
  RATING_DESCRIPTIONS,
  fetchPortfolioRatings,
  getSavedRatingSelection,
  submitPortfolioRating,
} from '../../services/ratingService';
import './WebsiteRating.css';

const STAR_VALUES = [1, 2, 3, 4, 5];

export function WebsiteRating() {
  const [aggregate, setAggregate] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);

  const [selectedStar, setSelectedStar] = useState(() => getSavedRatingSelection() || 0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [alreadySubmitted, setAlreadySubmitted] = useState(() => Boolean(getSavedRatingSelection()));
  const [submitState, setSubmitState] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    let active = true;

    fetchPortfolioRatings()
      .then((data) => {
        if (!active) return;
        setAggregate(data);
        setLoadFailed(false);
      })
      .catch(() => {
        if (!active) return;
        setLoadFailed(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const displayedStar = hoveredStar || selectedStar;
  const activeDescription = RATING_DESCRIPTIONS[displayedStar] || 'Select 1 to 5 stars.';

  const totalRatings = aggregate?.totalRatings || 0;
  const averageRating = aggregate?.averageRating || 0;
  const distribution = aggregate?.distribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (selectedStar < 1 || selectedStar > 5) {
      setSubmitState('error');
      setStatusMessage('Please select a star rating between 1 and 5.');
      return;
    }

    if (feedback.trim().length > FEEDBACK_MAX_LENGTH) {
      setSubmitState('error');
      setStatusMessage(`Optional comment cannot exceed ${FEEDBACK_MAX_LENGTH} characters.`);
      return;
    }

    setSubmitState('submitting');
    setStatusMessage('');

    try {
      const response = await submitPortfolioRating({
        rating: selectedStar,
        feedback,
        website: honeypot,
      });

      if (response?.data) {
        setAggregate(response.data);
        setLoadFailed(false);
      }
      setAlreadySubmitted(true);
      setSubmitState('success');
      setStatusMessage(response?.message || 'Thank you! Your rating has been recorded.');
      setFeedback('');
    } catch (error) {
      if (error?.status === 409) {
        setAlreadySubmitted(true);
      }
      setSubmitState('error');
      setStatusMessage(error?.message || 'Unable to submit rating right now. Please try again later.');
    }
  };

  return (
    <section className="rating-section" aria-labelledby="website-rating-heading">
      <div className="container rating-wrapper">
        <ScrollReveal className="rating-card" yOffset={16}>
          <div className="rating-summary-column">
            <span className="rating-eyebrow">Visitor Appreciation</span>
            <h2 id="website-rating-heading" className="rating-heading">
              How would you rate my portfolio?
            </h2>

            {loadFailed && !aggregate ? (
              <p className="rating-unavailable">
                Live rating statistics are currently unavailable.
              </p>
            ) : (
              <div className="rating-overview">
                <div className="rating-score-block">
                  <span className="rating-score-number">
                    {totalRatings > 0 ? averageRating.toFixed(1) : '—'}
                  </span>
                  <span className="rating-score-denom">/ 5</span>
                </div>

                <div className="rating-stars-summary" aria-hidden="true">
                  {STAR_VALUES.map((star) => (
                    <FaStar
                      key={star}
                      className={`summary-star ${
                        averageRating >= star - 0.35 ? 'is-filled' : ''
                      }`}
                    />
                  ))}
                </div>

                <p className="rating-total-text">
                  {totalRatings === 1
                    ? 'Based on 1 rating.'
                    : `Based on ${totalRatings.toLocaleString()} ratings.`}
                </p>

                <div className="rating-distribution" aria-label="Rating distribution">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = distribution[star] || 0;
                    const pct = totalRatings > 0 ? Math.round((count / totalRatings) * 100) : 0;
                    return (
                      <div key={star} className="distribution-row">
                        <span className="distribution-label">{star}&#9733;</span>
                        <div className="distribution-track" aria-hidden="true">
                          <div className="distribution-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="distribution-count">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="rating-form-column" noValidate>
            <div className="rating-stars-input-group">
              <div
                className="rating-star-buttons"
                role="radiogroup"
                aria-label="Rate this portfolio from 1 to 5 stars"
                onMouseLeave={() => setHoveredStar(0)}
              >
                {STAR_VALUES.map((star) => {
                  const isFilled = displayedStar >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={selectedStar === star}
                      aria-label={`${star} ${star === 1 ? 'star' : 'stars'} — ${RATING_DESCRIPTIONS[star]}`}
                      className={`rating-star-btn ${isFilled ? 'is-active' : ''}`}
                      onMouseEnter={() => setHoveredStar(star)}
                      onClick={() => {
                        setSelectedStar(star);
                        if (submitState === 'error') {
                          setSubmitState('idle');
                          setStatusMessage('');
                        }
                      }}
                    >
                      <FaStar aria-hidden="true" />
                    </button>
                  );
                })}
              </div>

              <p className="rating-description-label" aria-live="polite">
                {displayedStar > 0 ? `${displayedStar} Star${displayedStar > 1 ? 's' : ''} — ` : ''}
                {activeDescription}
              </p>
            </div>

            <div className="honeypot-field" aria-hidden="true">
              <label htmlFor="rating-website">Website</label>
              <input
                id="rating-website"
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <div className="rating-feedback-group">
              <label htmlFor="rating-feedback-input" className="rating-feedback-label">
                Optional Feedback <span className="rating-optional-tag">(Private moderation)</span>
              </label>
              <textarea
                id="rating-feedback-input"
                rows="3"
                maxLength={FEEDBACK_MAX_LENGTH}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Share brief thoughts on design, performance, or projects (optional)..."
                className="rating-feedback-textarea"
                disabled={alreadySubmitted && submitState === 'success'}
              />
              <span className="rating-char-counter">
                {feedback.length}/{FEEDBACK_MAX_LENGTH}
              </span>
            </div>

            {statusMessage && (
              <div
                className={`rating-alert ${
                  submitState === 'success' ? 'rating-alert-success' : 'rating-alert-danger'
                }`}
                role="alert"
              >
                {submitState === 'success' && <FaCheckCircle aria-hidden="true" />}
                <span>{statusMessage}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="submit"
              animation="magnetic-submit"
              status={submitState === 'submitting' ? 'loading' : submitState === 'success' ? 'success' : submitState === 'error' ? 'error' : 'idle'}
              className="rating-submit-btn"
              disabled={submitState === 'submitting' || alreadySubmitted}
            >
              {submitState === 'submitting'
                ? 'Submitting Rating...'
                : alreadySubmitted
                  ? 'Rating Submitted'
                  : 'Submit Rating'}
            </Button>
          </form>
        </ScrollReveal>
      </div>
    </section>
  );
}

export default WebsiteRating;
