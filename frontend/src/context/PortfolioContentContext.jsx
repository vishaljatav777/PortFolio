import React, { useEffect, useState } from 'react';
import { PortfolioContentContext } from './portfolioContext';
import {
  DEFAULT_PORTFOLIO_CONTENT,
  fetchPublicPortfolio,
} from '../services/portfolioService';

const INITIAL_CONTENT = { ...DEFAULT_PORTFOLIO_CONTENT, isLoading: true };

export function PortfolioContentProvider({ children }) {
  const [content, setContent] = useState(INITIAL_CONTENT);

  useEffect(() => {
    let active = true;
    fetchPublicPortfolio().then((resolved) => {
      if (active && resolved) {
        setContent(resolved);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <PortfolioContentContext.Provider value={content}>
      {children}
    </PortfolioContentContext.Provider>
  );
}
