import { apiClient } from './api';
import { projectsData } from '../data/projectsData';

const fallbackImageById = new Map(
  projectsData.filter((p) => p.image).map((p) => [p.id, p.image])
);

export async function fetchProjects() {
  try {
    const response = await apiClient('/projects', { timeout: 4000 });
    if (response && Array.isArray(response.data) && response.data.length > 0) {
      return response.data.map((project) => ({
        ...project,
        image: project.image || fallbackImageById.get(project.id) || '',
      }));
    }
    return projectsData;
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('Backend /api/projects unavailable, using fallback project data:', error.message);
    }
    return projectsData;
  }
}

