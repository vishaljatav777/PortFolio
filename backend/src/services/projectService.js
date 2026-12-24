import { Project } from '../models/Project.js';
import { isDbConnected } from '../config/db.js';
import { INITIAL_PROJECTS } from '../constants/projects.js';
import { isStrictObjectId } from '../utils/objectId.js';
import { logger } from '../utils/logger.js';

export const PUBLIC_PROJECT_FILTER = {
  status: { $ne: 'draft' },
  isVisible: { $ne: false },
};

export async function getAllProjects() {
  if (isDbConnected()) {
    try {
      const hasAnyProjects = await Project.exists({});
      if (hasAnyProjects) {
        return await Project.find(PUBLIC_PROJECT_FILTER)
          .sort({ order: 1, createdAt: -1 })
          .lean();
      }
    } catch (err) {
      logger.warn('Error fetching projects from MongoDB, using fallback:', err.message);
    }
  }

  return INITIAL_PROJECTS;
}

export async function getProjectById(id) {
  if (isDbConnected()) {
    try {
      const idFilter = isStrictObjectId(id)
        ? { $or: [{ _id: id }, { id }] }
        : { id };
      const project = await Project.findOne({
        $and: [idFilter, PUBLIC_PROJECT_FILTER],
      }).lean();
      if (project) return project;

      // Match getAllProjects: defaults only apply to an unseeded collection.
      if (await Project.exists({})) return null;
    } catch (err) {
      logger.warn(`Error fetching project "${id}" from MongoDB, using fallback:`, err.message);
    }
  }

  const found = INITIAL_PROJECTS.find((p) => p.id === id);
  return found || null;
}
