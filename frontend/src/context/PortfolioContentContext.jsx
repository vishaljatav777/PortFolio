import React, { useEffect, useState } from 'react';
import { PortfolioContentContext } from './portfolioContext';
import {
  DEFAULT_PORTFOLIO_CONTENT,
  fetchPublicPortfolio,
} from '../services/portfolioService';

export function PortfolioContentProvider({ children }) {
  const [content, setContent] = useState(DEFAULT_PORTFOLIO_CONTENT);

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
