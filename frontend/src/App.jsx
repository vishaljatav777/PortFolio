import React from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import './App.css';

export function App() {
  return (
    <div className="portfolio-app">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Header />
      <main id="main-content">
        <ErrorBoundary>
          <HomePage />
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}

export default App;
