import React, { useState, useEffect } from 'react';
import { FaArrowUp } from 'react-icons/fa';
import './ScrollToTopButton.css';

export function ScrollToTopButton() {
  const [isVisible, setIsVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      setIsVisible(currentY > 300);

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(Math.max(currentY / maxScroll, 0), 1) : 0;
      setScrollProgress(ratio);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  if (!isVisible) return null;

  const circumference = 125.66;
  const strokeOffset = circumference * (1 - scrollProgress);

  return (
    <div className="scroll-to-top">
      <button
        type="button"
        onClick={scrollToTop}
        className="scroll-btn"
        aria-label="Scroll to top of page"
      >
        <svg className="scroll-progress-ring" viewBox="0 0 46 46" aria-hidden="true">
          <circle
            cx="23"
            cy="23"
            r="20"
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2.5"
          />
          <circle
            cx="23"
            cy="23"
            r="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeDasharray={circumference}
            strokeDashoffset={strokeOffset}
            strokeLinecap="round"
            transform="rotate(-90 23 23)"
          />
        </svg>
        <FaArrowUp className="scroll-arrow-icon" aria-hidden="true" />
      </button>
    </div>
  );
}

export default ScrollToTopButton;
