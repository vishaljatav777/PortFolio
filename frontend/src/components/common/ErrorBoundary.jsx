import React from 'react';
import { ErrorPage } from '../errors/ErrorPage';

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
    if (typeof this.props.onReset === 'function') {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorPage
          statusCode={500}
          contextLabel="Application Error"
          title="Something Went Wrong"
          description="An unexpected rendering error occurred. Please retry or return to the home page."
          onRetry={this.handleReset}
        />
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
