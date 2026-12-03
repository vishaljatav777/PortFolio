import React from 'react';
import { Projects } from '../sections/Projects';

export function ProjectsPage() {
  return (
    <div className="standalone-page">
      <Projects headingTag="h1" title="All Projects" showFilters />
    </div>
  );
}

export default ProjectsPage;
