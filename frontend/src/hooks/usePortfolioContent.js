import { useContext } from 'react';
import { PortfolioContentContext } from '../context/portfolioContext';

export function usePortfolioContent() {
  return useContext(PortfolioContentContext);
}
