import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom exposes these methods but has no viewport scrolling or canvas renderer.
window.scrollTo = () => {};
if (typeof window.CanvasRenderingContext2D === 'undefined') {
  window.HTMLCanvasElement.prototype.getContext = () => null;
}

if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

if (typeof window !== 'undefined' && typeof window.ResizeObserver === 'undefined') {
  window.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

if (typeof window !== 'undefined' && typeof window.IntersectionObserver === 'undefined') {
  window.IntersectionObserver = class IntersectionObserver {
    constructor(callback) {
      this.callback = callback;
    }
    observe(target) {
      if (typeof this.callback === 'function') {
        this.callback([{ isIntersecting: true, target }]);
      }
    }
    unobserve() {}
    disconnect() {}
  };
}

afterEach(() => {
  cleanup();
});
