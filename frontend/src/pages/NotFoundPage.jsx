import React from 'react';
import { Button } from '../components/common/Button';
import './NotFoundPage.css';

export function NotFoundPage() {
  return (
    <section className="not-found-section">
      <div className="container not-found-container">
        <span className="not-found-code" aria-hidden="true">404</span>
        <h1 className="not-found-title">Page Not Found</h1>
        <p className="not-found-description">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="not-found-actions">
          <Button variant="primary" to="/">
            Back to Home
          </Button>
          <Button variant="secondary" to="/projects">
            View Projects
          </Button>
        </div>
      </div>
    </section>
  );
}

export default NotFoundPage;
