import { apiClient } from './api';
import { projectsData } from '../data/projectsData';

const fallbackImageById = new Map(
  projectsData.filter((p) => p.image).map((p) => [p.id, p.image])
);

function withProjectImage(project) {
  return {
    ...project,
    image: project.image || fallbackImageById.get(project.id) || '',
  };
}

export async function fetchProjects() {
  const { data } = await apiClient('/projects', { timeout: 4000 });
  if (!Array.isArray(data)) throw new Error('Invalid project list.');
  return data.map(withProjectImage);
}

export async function fetchProjectById(id) {
  const cleanId = String(id || '').trim();
  if (!cleanId) return null;

  const { data } = await apiClient(`/projects/${encodeURIComponent(cleanId)}`, { timeout: 4000 });
  if (!data?.id) throw new Error('Invalid project details.');
  return withProjectImage(data);
}

