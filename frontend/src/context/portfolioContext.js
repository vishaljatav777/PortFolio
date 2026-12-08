import { createContext } from 'react';
import { DEFAULT_PORTFOLIO_CONTENT } from '../services/portfolioService';

export const PortfolioContentContext = createContext(DEFAULT_PORTFOLIO_CONTENT);
