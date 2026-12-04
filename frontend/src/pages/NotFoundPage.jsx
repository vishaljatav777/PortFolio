import React from 'react';
import { ErrorPage } from '../components/errors/ErrorPage';

export function NotFoundPage() {
  return (
    <ErrorPage
      statusCode={404}
      contextLabel="Route Not Found"
      secondaryTo="/projects"
      secondaryLabel="View Projects"
    />
  );
}

export default NotFoundPage;
