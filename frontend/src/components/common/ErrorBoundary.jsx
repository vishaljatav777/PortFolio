import React from 'react';
import { Button } from './Button';
import './ErrorBoundary.css';

/**
 * Top-level error boundary to prevent unhandled React rendering errors
 * from crashing the entire application into a blank page.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env.DEV) {
      console.error('Unhandled UI error caught by ErrorBoundary:', error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <section className="error-boundary" role="alert">
          <div className="error-boundary-card">
            <h2>Something went wrong</h2>
            <p>
              An unexpected error occurred while rendering this section. Please reload the page to try again.
            </p>
            <Button variant="primary" onClick={this.handleReset}>
              Reload Page
            </Button>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
