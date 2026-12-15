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
  } catch {
    return projectsData;
  }
}

export async function fetchProjectById(id) {
  const cleanId = String(id || '').trim();
  if (!cleanId) return null;

  const localFallback =
    projectsData.find((p) => p.id === cleanId || p._id === cleanId) || null;

  try {
    const response = await apiClient(`/projects/${encodeURIComponent(cleanId)}`, { timeout: 4000 });
    if (response?.data) {
      return {
        ...response.data,
        image: response.data.image || fallbackImageById.get(response.data.id) || '',
      };
    }
    return localFallback;
  } catch (err) {
    if (Number(err?.status) === 404 && !localFallback) {
      throw err;
    }
    return localFallback;
  }
}

