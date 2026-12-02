import mongoose from 'mongoose';
import { Project } from '../models/Project.js';
import { isDbConnected } from '../config/db.js';
import { INITIAL_PROJECTS } from '../constants/projects.js';
import { logger } from '../utils/logger.js';

export async function getAllProjects() {
  if (isDbConnected()) {
    try {
      const dbProjects = await Project.find()
        .sort({ order: 1, createdAt: -1 })
        .lean();
      if (dbProjects && dbProjects.length > 0) {
        return dbProjects;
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
      const query = mongoose.Types.ObjectId.isValid(id)
        ? { $or: [{ _id: id }, { id }] }
        : { id };
      const project = await Project.findOne(query).lean();
      if (project) return project;
    } catch (err) {
      logger.warn(`Error fetching project "${id}" from MongoDB, using fallback:`, err.message);
    }
  }

  const found = INITIAL_PROJECTS.find((p) => p.id === id);
  return found || null;
}
